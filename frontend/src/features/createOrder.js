
import api from "../../utils/axios.js";

export const createOrder = async (plan) => {
    try {
        console.log("Sending plan:", plan);

        const { data } = await api.post("/api/billing/create", {
            plan
        });

        console.log("Order response:", data);

        return data;

    } catch (error) {
        console.error("Create Order Error:", error.message);
        console.error("Status:", error.response?.status);
        console.error("Response:", error.response?.data);
        console.error("Request URL:", error.config?.url);

        throw error;
    }
};
