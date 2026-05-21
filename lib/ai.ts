import Anthropic from "@anthropic-ai/sdk";

export const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export const MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-4-5";

export async function complete(systemPrompt: string, userPrompt: string, maxTokens = 2000): Promise<string> {
  const res = await anthropic.messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    system: systemPrompt,
    messages: [{ role: "user", content: userPrompt }],
  });
  const out = res.content
    .filter((b): b is { type: "text"; text: string } => b.type === "text")
    .map(b => b.text).join("\n");
  return out.trim();
}
