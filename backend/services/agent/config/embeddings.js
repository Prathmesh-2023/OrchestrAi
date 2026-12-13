import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai"
import { configDotenv } from "dotenv"

configDotenv()

const apiKey = process.env.GEMINI_API_KEY

export const embeddings = new GoogleGenerativeAIEmbeddings({
    apiKey: apiKey,
    model: "gemini-embedding-001"
})