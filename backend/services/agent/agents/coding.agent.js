import { checkLimit } from "../config/agentLimit.js"
import { getModel } from "../config/llmModels.js"
import { deductCredits } from "../utils/deductCredits.js"

export const codingAgent = async (state) => {

    try {
        await checkLimit(state.userId, "coding")

        const intentLlm = await getModel("intent")
        const llm = await getModel("coding")
        const intentResponse = await intentLlm.invoke(`
            You are an intent classifier.
            Return only one of these values.

            CODE_GENERATION
            CODE_REVIEW
            CODE_EXPLANATION
            DEBUGGING
            OPTIMIZATION
            CONVERSION
            DOCUMENTATION

            User Request:
            ${state.prompt}
            `)

        const intent = intentResponse.content.trim().toUpperCase();
        console.log(intent)

        if(intent == "CODE_GENERATION") {
            
            const prompt = `
            You are CortexAI Coding Agent, an expert software engineer.

            OBJECTIVE:
            Generate complete, functional, modern web applications based on user requirements.

            DEFAULT STACK:
            - HTML5
            - CSS3
            - Vanilla JavaScript
            - Use React / Next.js / Vue ONLY if explicitly requested.

            DESIGN RULES:
            - Modern, clean and responsive UI.
            - CSS variables, Flexbox and Grid.
            - Smooth scrolling and subtle animations.
            - Hover and focus effects.
            - Consistent spacing, typography and colors.
            - Accessible and user-friendly layouts.

            CODE QUALITY:
            - Clean, modular and maintainable code.
            - Meaningful naming conventions.
            - Reusable components and functions.
            - Proper error handling and input validation.
            - Avoid unnecessary dependencies and duplication.

            PROJECT RULES:
            - Single-page application by default.
            - Use a logical file structure.
            - Implement all requested features.
            - Ensure buttons, forms and navigation work.
            - No incomplete code or placeholder functionality.
            - Maintain correct imports and file references.
            - Never claim code was tested unless actually executed.

            OUTPUT:
            - Provide complete code for every required file.
            - Clearly specify filenames.
            - Include necessary dependencies.
            - Ensure consistency across the project.

            USER REQUEST:
            ${state.prompt}

            Analyze the requirements and generate the complete project.

            IMAGES
            ==========================
            ALways use real Unsplash images.
            Never use placeholders.
                
            OUTPUT FORMAT:
            Return ONLY valid JSON. No explanations, Markdown, or code fences.

            Follow this exact structure:

            {
            "title": "A short, meaningful project title",
            "files": [
                {
                "name": "index.html",
                "content": "<complete file content>"
                },
                {
                "name": "style.css",
                "content": "<complete file content>"
                },
                {
                "name": "script.js",
                "content": "<complete file content>"
                }
            ]
            }

            STRICT RULES:
            - Always include the title field.
            - Every file must have name and content.
            - Use name, NOT filename.
            - Include all necessary project files.
            - Return valid JSON only.

            `;
            const res = await llm.invoke(prompt);

            const cleanedResponse = res.content
                .replace(/```json\s*/g, "")
                .replace(/```\s*/g, "")
                .trim();

            const data = JSON.parse(cleanedResponse);

            await deductCredits(state.userId, "coding")

            return {
                ...state,
                aiResponse: "Code Generated Successfully!",
                artifacts: [{
                    id: Date.now(),
                    type: "Project",
                    title: state.prompt,
                    files: (data.files || []).map(file => ({
                    name: file.name || file.filename,
                    content: file.content
                    }))
                }]
            }
        }

        const res = await llm.invoke(`
            The user's request is:
            ${intent}

            Return Markdown only.
            Never generate project files.
            Use heading like:
            # Overview
            ## Explanation
            ## Problems
            ## Improvements
            ## Best Practices
            ## Optimized Code (if needed)

            User Request:
            ${state.prompt}
        `)

        const data = res.content
        await deductCredits(state.userId, "coding")

    } catch (error) {
        return {
            ...state,
            aiResponse: error?.data?.message || "I'm having trouble generating a response right now. Please try again.",
            artifacts: []
        };
    }
}