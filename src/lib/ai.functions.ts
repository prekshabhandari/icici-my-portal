import { createServerFn } from "@tanstack/react-start";
import { generateText } from "ai";
import { createLovableAiGatewayProvider } from "./ai-gateway.server";

type ChatMessage = { role: "user" | "assistant" | "system"; content: string };

type AskInput = {
  messages: ChatMessage[];
  context?: string;
};

export const askWealthAI = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => d as AskInput)
  .handler(async ({ data }) => {
    const key = process.env.LOVABLE_API_KEY;
    if (!key) throw new Error("AI gateway not configured");

    const gateway = createLovableAiGatewayProvider(key);
    const model = gateway("google/gemini-3-flash-preview");

    const systemPrompt = `You are ICICI Direct's AI Wealth Coach for Preksha Bhandari, a premium customer in India.
You give crisp, specific, actionable advice in INR (₹, Lakhs, Crores).
You ALWAYS use the user's portfolio/goal/market context provided below when relevant.
Keep responses under 150 words unless the user explicitly asks for detail.
Use bullet points and bold key numbers. Never invent data not present in context.
If asked about taxes, mention relevant Indian sections (80C, 80CCD, LTCG, STCG).

USER CONTEXT:
${data.context ?? "(no context provided)"}`;

    try {
      const { text } = await generateText({
        model,
        system: systemPrompt,
        messages: data.messages,
      });
      return { text };
    } catch (e: unknown) {
      const err = e as { statusCode?: number; message?: string };
      if (err.statusCode === 429) throw new Error("Rate limited — try again in a moment.");
      if (err.statusCode === 402) throw new Error("AI credits exhausted — add credits in your Lovable workspace.");
      throw new Error(err.message || "AI request failed");
    }
  });
