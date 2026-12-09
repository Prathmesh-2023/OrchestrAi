import { TavilySearch } from "@langchain/tavily";

export const searchTool = new TavilySearch({
    maxResults: 4,
    topic: "general",
    includeImages: true,
    includeAnswer: "basic"
});