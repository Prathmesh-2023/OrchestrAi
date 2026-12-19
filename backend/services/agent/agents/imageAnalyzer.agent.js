import { HumanMessage, SystemMessage } from "@langchain/core/messages"
import { getModel } from "../config/llmModels.js"
import fs from "fs/promises"
import { deductCredits } from "../utils/deductCredits.js"
import { checkLimit } from "../config/agentLimit.js"

export const imageAnalyzer = async (state)=>{
    try {
        await checkLimit(state.userId, "image")

        const llm = await getModel("imageAnalyzer")
        const imageBuffer = await fs.readFile(state.file.path)
        const base64Image = imageBuffer.toString("base64")

        const messages = [
            new SystemMessage(
                `You are OrchestrAi image analyzer agent.

                Rules:
                - Analyze only the uploaded image.
                - Answer the user's question accurately.
                - If text exists in the image, extract it.
                - If charts or tables exist, explain them.
                - If something is unclear, say so.
                - Use Markdown when helpful.
                - Do not hallucinate.
                `
            ),
            new HumanMessage({
                content: [{
                    type: "text",
                    text: state.prompt || "analyze the image"
                },
                {
                    type: "image_url",
                    image_url: `data:${state.file.mimetype};base64,${base64Image}`
                }]
            })
        ]

        const response = await llm.invoke(messages)
        await deductCredits(state.userId, "image")
        
        return {
            ...state,
            aiResponse: response.content
        }
    } 
    catch (error) {
        return {
            ...state,
            aiResponse: error?.data?.message || "Failed to analyze the file"
        };
    }
    finally {
        await fs.unlink(state.file.path)
    }
}