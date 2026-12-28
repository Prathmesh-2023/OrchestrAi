import express from "express";
import dotenv from "dotenv";
import proxy from "express-http-proxy";
import cors from "cors";
import cookieParser from "cookie-parser";
import protect from "./middleware/auth.middleware.js";
import getCurrentUser from "./controllers/user.controller.js"
import { proxyWithHeader } from "./utils/proxyWithHeader.js";
import morgan from "morgan";

dotenv.config();

const app = express();
const port = process.env.PORT || 8000;

app.use(cors({
    origin: process.env.FRONTEND_URI || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(morgan("dev"))
app.use(cookieParser());
// Only the browser-facing auth routes are public. Everything else on the auth
// service (update-plan, deduct-credits, future routes) is internal.
const PUBLIC_AUTH_ROUTES = new Set(["POST /login", "GET /logout"]);
const publicAuthOnly = (req, res, next) =>
    PUBLIC_AUTH_ROUTES.has(`${req.method} ${req.path}`)
        ? next()
        : res.status(404).json({ message: "Not found" });

app.use("/api/auth", publicAuthOnly, proxy(process.env.AUTH_SERVICE));
app.use("/api/chat", protect, proxyWithHeader(process.env.CHAT_SERVICE))
app.use("/api/agent", protect, proxyWithHeader(process.env.AGENT_SERVICE))
app.use("/api/billing", protect, proxyWithHeader(process.env.BILLING_SERVICE))
app.get("/api/me", protect, getCurrentUser)
app.get("/api/health", (req, res) => {
    res.set("Cache-Control", "no-store")
    res.status(200).json({
        status: "healthy",
        service: "gateway",
        timestamp: new Date().toISOString()
    })
})
app.get("/", (req, res) => {
    res.json({ message: "Hello! Gateway is running" });
});

// Forward auth requests to the auth service
app.listen(port, () => {
    console.log(`Gateway running on port ${port}`);
    console.log(`Auth service: ${process.env.AUTH_SERVICE}`);
});