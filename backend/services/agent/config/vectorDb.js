import weaviate from "weaviate-client";
import { WeaviateStore } from "@langchain/weaviate";
import { embeddings } from "./embeddings.js"
import { configDotenv } from "dotenv";

configDotenv();

export const vectorStore = async (docs, collectionName) => {
    const weviateClient = await weaviate.connectToWeaviateCloud(
        process.env.WEAVIATE_URL,
        {
            authCredentials: new weaviate.ApiKey(
                process.env.WEAVIATE_API_KEY
            ),
        }
    );

    const vectorStore = new WeaviateStore(
        embeddings,
        {
            client: weviateClient,
            indexName: collectionName,
        }
    );
        
        await vectorStore.addDocuments(docs)

        return vectorStore;

}