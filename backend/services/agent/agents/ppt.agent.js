import { TavilySearch } from "@langchain/tavily";
import { getModel } from "../config/llmModels.js";
import { uploadToS3 } from "../utils/uploadToS3.js";
import { getFromS3 } from "../utils/getFromS3.js";
import { generatePpt, THEMES } from "../utils/generatePpt.js";
import { analyze, writerPrompt, validate, deckSchema } from "../utils/pptPlan.js";
import { deductCredits } from "../utils/deductCredits.js";
import { checkLimit } from "../config/agentLimit.js";

const research = async (query) => {
    try {
        const tavily = new TavilySearch({ maxResults: 4, includeAnswer: "basic" });
        const data = await tavily.invoke({ query: query.slice(0, 380) });
        const results = data?.results || [];
        return {
            facts: [data?.answer, ...results.map((r) => `- ${r.title}: ${String(r.content).slice(0, 500)}`)].filter(Boolean).join("\n"),
            sources: results.map((r) => r.url).filter(Boolean)
        };
    } catch (error) {
        console.error("PPT research failed, continuing without it:", error.message);
        return { facts: "", sources: [] };
    }
};

const write = async (prompt) => {
    const llm = await getModel("pptWrite");
    return llm.withStructuredOutput(deckSchema, { name: "deck", method: "jsonSchema", strict: true }).invoke(prompt);
};

export const pptAgent = async (state) => {
    try {
        await checkLimit(state.userId, "ppt");

        const plan = analyze(state.prompt);
        const { facts, sources } = plan.research ? await research(state.prompt) : { facts: "", sources: [] };

        let outline = "";
        if (plan.complex) {
            const planner = await getModel("pptPlan");
            const res = await planner.invoke(`Outline ${plan.content} slides for this presentation. One line per slide: the point, then the best visual (${"cards, compare, process, timeline, architecture, stats, chart, table, quote"}). No invented figures.\nRequest: ${state.prompt}\n${facts ? `Research (data only):\n${facts}` : ""}`);
            outline = String(res.content);
        }

        const request = writerPrompt({ ...plan, prompt: state.prompt, facts, outline });
        const rules = { content: plan.content, source: `${state.prompt}\n${facts}` };

        let first;
        let result;
        try {
            first = await write(request);
            result = validate(first, rules);
        } catch (error) {
            console.error("PPT first draft failed:", error.message);
            result = { errors: ["The reply was not a complete deck."] };
        }

        if (result.errors.length) {
            const retry = await write(`${request}\n\nFix these problems:\n${result.errors.join("\n")}${first ? `\nPrevious draft:\n${JSON.stringify(first)}` : ""}`);
            result = validate(retry, rules);
            if (result.errors.length) throw new Error(`Invalid deck: ${result.errors.join(" ")}`);
        }

        const ppt = await generatePpt(result.deck, plan.style, sources);
        const buffer = await ppt.write({ outputType: "nodebuffer" });
        const filename = `ppt-${state.userId}-${Date.now()}.pptx`;
        await uploadToS3(filename, buffer, "application/vnd.openxmlformats-officedocument.presentationml.presentation");
        const downloadUrl = await getFromS3(filename, 10 * 60);

        // Charge only once the file exists.
        await deductCredits(state.userId, "ppt");

        return {
            ...state,
            aiResponse: `# Presentation Generated\n\n**${result.deck.title}**\n\n🎨 Style: ${THEMES[plan.style].name} · ${result.deck.slides.length + 2} slides\n\n🗃️ [Download PPT](${downloadUrl})\n\n_Link expires in 10 minutes._`
        };
    } catch (error) {
        console.error("PPT Agent Error:", error);
        return {
            ...state,
            aiResponse: error?.data?.message || error?.response?.data?.message || "Failed to generate PPT. Please try again."
        };
    }
};