import { ChatGroq } from "@langchain/groq"
import { configDotenv } from "dotenv"
import { ChatOpenRouter } from "@langchain/openrouter";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

configDotenv();

const apiKey = process.env.GROQ_API_KEY;

if (!apiKey) {
    throw new Error("GROQ_API_KEY is missing from environment variables");
}

const gemini = new ChatGoogleGenerativeAI({
    model: "gemini-3.5-flash-lite",
    apiKey: process.env.GEMINI_API_KEY,
    temperature: 0.4,
    maxOutputTokens: 4096
});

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

// PPT models: capped output, reasoning effort tuned to the job.
const pptWriter = new ChatGroq({
    model: "openai/gpt-oss-20b",
    apiKey,
    temperature: 0.4,
    maxTokens: 6000,
    reasoningEffort: "low"
})

const pptPlanner = new ChatGroq({
    model: "openai/gpt-oss-120b",
    apiKey,
    temperature: 0.4,
    maxTokens: 2000,
    reasoningEffort: "medium"
})

export const getModel=async (agent)=> {
    switch (agent) {
        case "pptWrite":
            return pptWriter;
        case "pptPlan":
            return pptPlanner;
        case "chat":
            return groqLow;
        case "search":
            return groqHigh;
        case "coding":
            return openrouter;
        case "imageAnalyzer":
            return gemini
        default:
            return groqHigh;
    }
}