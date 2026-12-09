
import redis from "../../../shared/redis/redis.js";
import { getMessages } from "../utils/getMessages.js";

export const getMemory = async (conversationId) => {
    const key = `messages-${conversationId}`;

    const cached = await redis.get(key);

    if (cached) {
        const parsed = JSON.parse(cached);
        return Array.isArray(parsed) ? parsed : [];
    }

    const messages = await getMessages(conversationId);

    // console.log("MongoDB messages:", messages);
    // console.log("Is array:", Array.isArray(messages));
    
    const history = Array.isArray(messages)
        ? messages.slice(-20)
        : [];

    await redis.set(key, JSON.stringify(history), "EX", 86400);

    return history;
};

export const addMessage = async (conversationId, role, content) => {
    const key = `messages-${conversationId}`;

    const rawMessages = await redis.get(key);
    let messages = [];

    if (rawMessages) {
        const parsed = JSON.parse(rawMessages);
        messages = Array.isArray(parsed) ? parsed : [];
    }

    messages.push({ role, content });

    if (messages.length > 20) {
        messages = messages.slice(-20);
    }

    await redis.set(key, JSON.stringify(messages), "EX", 86400);
};
