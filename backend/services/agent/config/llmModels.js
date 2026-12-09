import { ChatGroq } from "@langchain/groq"
import { configDotenv } from "dotenv"
import { ChatOpenRouter } from "@langchain/openrouter";

// load environment variables
configDotenv();

const apiKey = process.env.GROQ_API_KEY;

if (!apiKey) {
    throw new Error("GROQ_API_KEY is missing from environment variables");
}

const openrouter = new ChatOpenRouter({
    model:"deepseek/deepseek-chat",
    temperature: 0,
    maxTokens: 2500
})

const groqLow = new ChatGroq({
    model: "openai/gpt-oss-20b",
    apiKey
})

const groqHigh = new ChatGroq({
    model: "openai/gpt-oss-120b",
    apiKey
})

export const getModel=async (agent)=> {
    switch (agent) {
        case "chat":
            return groqLow;
        case "search":
            return groqHigh;
        case "coding":
            return openrouter;
        default:
            return groqHigh;
    }
}