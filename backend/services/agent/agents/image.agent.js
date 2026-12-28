import axios from "axios"
import dotenv from "dotenv"
import { getModel } from "../config/llmModels.js"
import { uploadToS3 } from "../utils/uploadToS3.js"
import { getFromS3 } from "../utils/getFromS3.js"
import { deductCredits } from "../utils/deductCredits.js"
import { checkLimit } from "../config/agentLimit.js"

dotenv.config()

export const imageAgent = async (state) => {
    try {

        await checkLimit(state.userId, "image")
        
        // 1. Enhance user's image prompt using LLM
        const llm = await getModel("image")

        const res = await llm.invoke(`
            You are an elite AI image prompt engineer.
            Convert the user's request into a highly detailed image generation prompt.

            Requirements:
            - Cinematic lighting
            - Professional composition
            - Ultra realistic
            - High detail
            - Beautiful color palette
            - Sharp focus
            - 8K quality
            - Photorealistic
            - Depth of field
            - Professional photography
            - Stunning visuals

            Return only the image prompt.

            User Request:
            ${state.prompt}
        `)

        const prompt = res.content.trim()

        // 2. Generate image using Cloudflare FLUX.1 schnell
        const imageUrl = `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/run/@cf/black-forest-labs/flux-1-schnell`

        const imageRes = await axios.post(
            imageUrl,
            {
                prompt,
                steps: 4
            },
            {
                timeout: 120000,
                headers: {
                    Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`,
                    "Content-Type": "application/json"
                }
            }
        )
        await deductCredits(state.userId, "image")

        // 3. Extract Base64 image from Cloudflare JSON response
        const base64Image = imageRes.data?.result?.image

        if (!base64Image) {
            throw new Error("Cloudflare did not return image data")
        }

        // 4. Convert Base64 into image Buffer
        const buffer = Buffer.from(base64Image, "base64")

        if (!buffer.length) {
            throw new Error("Generated image buffer is empty")
        }

        console.log("Image buffer size:", buffer.length)

        // 5. Upload image to AWS S3
        const filename = `image-${Date.now()}.jpg`

        await uploadToS3(filename, buffer, "image/jpeg")

        console.log("Image uploaded successfully:", filename)

        // 6. Generate a 10-minute presigned URL
        const downloadUrl = await getFromS3(filename, 10 * 60)

        // 7. Return image to frontend
        return {
            ...state,
            aiResponse: `
🖼️ Image Generated Successfully
![Generated Image](${downloadUrl})
🗃️ [Download Image](${downloadUrl})
⏳ Link expires in 10 minutes.
            `,
        }

    } catch (error) {
        console.error(
            "Image generation failed:",
            error.response?.data
                ? Buffer.isBuffer(error.response.data)
                    ? error.response.data.toString()
                    : JSON.stringify(error.response.data)
                : error.message
        )

        return {
            ...state,
            aiResponse: error?.data?.message || "Failed to generate image. Please try again."
        };
    }
}