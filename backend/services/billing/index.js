import express from "express"
import dotenv from "dotenv"
import connectDb from "./config/db.js"
import router from "./routes/billing.route.js"

dotenv.config()

const port = process.env.PORT 

console.log("========== BILLING CONTAINER STARTED ==========");
console.log("SERVICE: BILLING");
console.log("PROCESS:", process.pid);
console.log("REDIS ENV:", process.env.REDIS_HOST || "NOT CONFIGURED");

const app = express()
app.use(express.json())
app.use("/", router)
app.get("/",(req, res)=>{
    res.json({message:"Hello from billing"})
})

app.listen(port, ()=> {
    console.log(`billing started at ${port}`)
    connectDb()
})