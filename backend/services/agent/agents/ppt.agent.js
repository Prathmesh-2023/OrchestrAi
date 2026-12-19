import { getModel } from "../config/llmModels.js";
import { uploadToS3 } from "../utils/uploadToS3.js";
import { getFromS3 } from "../utils/getFromS3.js";
import { generatePpt } from "../utils/generatePpt.js";
import { deductCredits } from "../utils/deductCredits.js"
import { checkLimit } from "../config/agentLimit.js";

export const pptAgent = async (state) => {
    try {
        await checkLimit(state.userId, "ppt")

        const llm = await getModel("ppt");
        const prompt = `
        You are an expert presentation designer and visual storyteller.

        Create a professional, visually engaging presentation for the given topic.

        Return ONLY valid JSON in this format:

        {
            "title": "",
            "subtitle": "",
            "theme": {
                "name": "",
                "style": "",
                "mode": "custom",
                "colors": {
                    "primary": "",
                    "secondary": "",
                    "accent": "",
                    "highlight": "",
                    "background": "",
                    "surface": "",
                    "darkBackground": "",
                    "text": "",
                    "muted": "",
                    "border": ""
                }
            },
            "slides": [
                {
                    "title": "",
                    "points": ["", "", "", ""]
                }
            ]
        }

        THEME RULES:
        - Choose a unique visual direction that best suits the topic.
        - Explore sophisticated palettes: pastel, vibrant, earthy,
        warm, cool, monochromatic, editorial and cinematic.
        - Select background and surface colours that complement
        the topic and overall visual identity.
        - Use darkBackground as a complementary dark colour.
        - Prefer sophisticated dark themes when they suit the topic.
        - Explore rich backgrounds such as midnight blue, charcoal,
        deep burgundy, forest green and dark plum.
        - Use vibrant, elegant accents such as gold, cyan,
        emerald, violet and coral.
        - Choose contrasting text and accent colours.
        - Maintain excellent readability and visual harmony.
        - Avoid repetitive generic blue or purple palettes.
        - All colours must be valid 6-digit hex codes without #.

        PRESENTATION RULES:
        - Generate exactly 6 slides.
        - Include 4-6 concise points per slide.
        - Maintain logical storytelling and meaningful insights.
        - Use professional, presentation-ready language.
        - Avoid repetition and unnecessary text.
        - Return no markdown or explanations.

        Topic: ${state.prompt}
        `;

        // Generate presentation content
        const res = await llm.invoke(prompt);
        // Clean JSON response
        const content = String(res.content)
            .trim()
            .replace(/^```(?:json)?\s*/i, "")
            .replace(/\s*```$/, "");
        const data = JSON.parse(content);

        await deductCredits(state.userId, "ppt")

        // Basic validation
        if (
            !data.title ||
            !data.theme?.name ||
            !data.theme?.colors ||
            !Array.isArray(data.slides) ||
            data.slides.length !== 6
        ) {
            throw new Error("Invalid presentation JSON structure");
        }

        console.log("Generated PPT Theme:", data.theme);

        // Generate PowerPoint
        const ppt = await generatePpt(data);

        const buffer = await ppt.write({
            outputType: "nodebuffer"
        });

        // Upload to S3
        const filename = `ppt-${Date.now()}.pptx`;

        await uploadToS3(
            filename,
            buffer,
            "application/vnd.openxmlformats-officedocument.presentationml.presentation"
        );

        // Generate download URL (10 minutes)
        const downloadUrl = await getFromS3(filename, 10 * 60);

        return {
            ...state,
            aiResponse: `
# Presentation Generated

**${data.title}**

🎨 Theme: ${data.theme.name}

🗃️ [Download PPT](${downloadUrl})

_Link expires in 10 minutes._
`
        };

    } catch (error) {
        console.error("PPT Agent Error:", error);

        return {
            ...state,
            aiResponse: error?.data?.message || "Failed to generate PPT. Please try again."
        };
    }
};