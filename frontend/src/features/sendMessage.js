import api from "../../utils/axios";

async function sendMessage(payload) {
    try {
        const { data } = await api.post("/api/agent/chat", payload);
        return data;
    } catch (error) {
        console.error("Chat API Error:", {
            status: error.response?.status,
            response: error.response?.data,
            message: error.message
        });

        throw error;
    }
}
export default sendMessage;