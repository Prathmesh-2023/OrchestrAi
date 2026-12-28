import api from "../../utils/axios.js";

const STARTING_STATUSES = new Set([502, 503, 504]);

export const checkBackendHealth = async () => {
    try {
        const response = await api.get("/api/health", {
            timeout: 6000,
            headers: { "Cache-Control": "no-cache" }
        });

        return response.status >= 200 && response.status < 300
            ? "healthy"
            : "starting";
    } catch (error) {
        if (STARTING_STATUSES.has(error.response?.status)) {
            return "starting";
        }

        return "offline";
    }
};

