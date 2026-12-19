import { getModel } from "../config/llmModels.js";
import { getMemory } from "../config/memory.js";
import {
    SystemMessage,
    HumanMessage,
    AIMessage
} from "@langchain/core/messages";
import { deductCredits } from "../utils/deductCredits.js";
import { checkLimit } from "../config/agentLimit.js";

export const chatAgent = async (state) => {

    try {    

        await checkLimit(state.userId, "chat")

        const llm = await getModel("chat");
        const history = await getMemory(state.conversationId);
        const tavilyData = state.searchResults;
        const searchResults = tavilyData?.results || [];
        const hasSearchResults = searchResults.length > 0;
        const searchContext = hasSearchResults
            ? `
                Tavily Summary:
                ${tavilyData.answer || ""}

                Retrieved Sources:
                ${searchResults.map((item, index) => `
                    Source ${index + 1}
                    Title: ${item.title || ""}
                    Content: ${item.content || ""}
                    URL: ${item.url || ""}
                `).join("\n")}
            `
            : "";

        const CHAT_SYSTEM_PROMPT = `
            You are a helpful AI assistant.

            GENERAL INSTRUCTIONS:
            - Answer questions accurately and clearly.
            - Never fabricate facts or information.
            - Adapt your response to the user's intent.
            - Use conversation history when relevant.

            WEB SEARCH INSTRUCTIONS:

            ${hasSearchResults
                ? `
                    Web search results have been provided.

                    - Use these results to answer the user's question.
                    - Prioritize the retrieved information.
                    - Do not claim that you cannot access real-time data.
                    - Do not invent information missing from the results.
                    - Include relevant source URLs in your answer.
                    - If the results are insufficient, clearly mention it.
                `
                : `
                    No web search results are available.
                    Answer using your existing knowledge.
                    Do not pretend to have performed a web search.
                `
            }

            RESPONSE FORMATTING:
            - Simple questions: Direct answers.
            - Technical questions: Structured explanations.
            - Coding requests: Working code.
            - Debugging: Identify errors and provide fixes.
            - Comparisons: Markdown tables where useful.
            - Use clean Markdown and concise paragraphs.
        `;

        const messages = [
            new SystemMessage(CHAT_SYSTEM_PROMPT)
        ];

        if (history?.length) {
            history.forEach(msg => {
                if (msg.role === "user") {
                    messages.push(new HumanMessage(msg.content));
                } else if (msg.role === "assistant") {
                    messages.push(new AIMessage(msg.content));
                }
            });
        }

        // Append actual Tavily context
        const userMessage = hasSearchResults
            ? `
                User Question:
                ${state.prompt}

                WEB SEARCH RESULTS:
                ${searchContext}

                Answer the question using the retrieved sources.
                Include relevant source URLs.
            `
            : state.prompt;

        messages.push(new HumanMessage(userMessage));

        // Debug the final message content
        console.log(
            "FINAL USER MESSAGE:",
            messages[messages.length - 1].content
        );

        // 1. Generate AI response
        let response;

        try {
            response = await llm.invoke(messages);
        } catch (error) {
            console.error("========== ACTUAL LLM ERROR ==========");
            console.error("Status:", error.status || error.response?.status);
            console.error("Message:", error.message);
            console.error("======================================");

            return {
                ...state,
                aiResponse: "AI provider failed to generate a response."
            };
        }

        // 2. Extract response
        const content = typeof response?.content === "string"
            ? response.content
            : "";

        if (!content.trim()) {
            return {
                ...state,
                aiResponse: "AI returned an empty response."
            };
        }

        // 3. Deduct credits
        try {
            await deductCredits(state.userId, "chat");
        } catch (error) {
            console.error("========== CREDIT ERROR ==========");
            console.error("Status:", error.response?.status);
            console.error("Details:", error.response?.data);
            console.error("==================================");

            return {
                ...state,
                aiResponse: "Not enough credits. Please upgrade your plan."
            };
        }

        // 4. Return response
        return {
            ...state,
            aiResponse: content
        };

    } catch (error) {
        console.error("========== CHAT AGENT ERROR ==========");
        console.error("Status:", error.response?.status);
        console.error(
            "Provider response:",
            JSON.stringify(error.response?.data, null, 2)
        );
        console.error("Message:", error.message);
        console.error("===============================");        

        return {
            ...state,
            aiResponse: error?.data?.message || "I'm having trouble generating a response right now. Please try again."
        };
    }
};