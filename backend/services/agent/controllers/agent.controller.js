
import axios from "axios";
import { graph } from "../graph/graph.js";
import { addMessage } from "../config/memory.js";

export const agent = async (req, res) => {
    let stage = "initialization";

    try {
        const { prompt, conversationId, agent } = req.body;
        const file = req.file
        const userId = req.headers["x-user-id"]

        if (typeof prompt !== "string" || !prompt.trim() || !conversationId) {
            return res.status(400).json({
                message: "Prompt and conversationId are required"
            });
        }

        // STEP 1: Save user message to database
        stage = "saving user message";

        await axios.post(`${process.env.CHAT_SERVICE}/save-message`, {
            conversationId,
            role: "user",
            content: prompt
        });

        // STEP 2: Invoke LangGraph
        stage = "invoking graph";

        const result = await graph.invoke({
            prompt,
            conversationId,
            agent,
            userId,
            file
        });

        const response = result?.aiResponse;

        // STEP 3: Handle empty response
        const aiResponse =
            typeof response === "string" && response.trim()
                ? response
                : "Sorry, I didn't quite get that. Could you try again?";

        // STEP 4: Save messages to Redis memory
        stage = "saving Redis memory";

        await addMessage(conversationId, "user", prompt);
        await addMessage(conversationId, "assistant", aiResponse);

        // STEP 5: Save assistant response to database
        stage = "saving assistant response";

        await axios.post(`${process.env.CHAT_SERVICE}/save-message`, {
            conversationId,
            role: "assistant",
            content: aiResponse,
            images: result?.images,
            artifacts: result?.artifacts
        });

        // STEP 6: Return response to frontend
        return res.status(200).json({
            answer: result?.aiResponse,
            images: result?.images,
            artifacts: result?.artifacts
        });

    } catch (error) {
        console.error(`AGENT ERROR AT: ${stage}`);
        console.error("ERROR MESSAGE:", error.message);

        return res.status(200).json({
            aiResponse: "Sorry, I couldn't process that. Please try again."
        });
    }
};