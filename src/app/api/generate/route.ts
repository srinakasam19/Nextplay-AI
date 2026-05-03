import { NextRequest } from "next/server";
import { AGENT_CONFIGS, AGENT_ORDER } from "@/lib/agents";
import { callAI } from "@/lib/providers";

export const maxDuration = 120;

export async function POST(req: NextRequest) {
  try {
    const { prompt, existingCode } = await req.json();
    if (!prompt || typeof prompt !== "string") {
      return new Response(JSON.stringify({ error: "Prompt is required" }), {
        status: 400, headers: { "Content-Type": "application/json" },
      });
    }

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        function sendEvent(data: Record<string, unknown>) {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
        }
        const delay = (ms: number) => new Promise(r => setTimeout(r, ms));

        try {
          let conceptOutput = "";
          let visualOutput = "";
          let codeOutput = "";

          for (const agentName of AGENT_ORDER) {
            const config = AGENT_CONFIGS[agentName as keyof typeof AGENT_CONFIGS];
            sendEvent({ agent: agentName, status: "thinking", content: "" });

            let userMessage = "";
            switch (agentName) {
              case "concept-architect":
                userMessage = existingCode
                  ? `REMIX: "${prompt}"\n\nExisting code excerpt:\n${existingCode.substring(0, 500)}\n\nDesign updated game concept briefly.`
                  : `Design a game based on this idea: "${prompt}"`;
                break;
              case "pixel-weaver":
                userMessage = `Game design:\n\n${conceptOutput.substring(0, 700)}\n\nCreate a brief visual spec.`;
                break;
              case "code-conjurer":
                userMessage = existingCode
                  ? `Design:\n${conceptOutput.substring(0, 500)}\n\nVisuals:\n${visualOutput.substring(0, 500)}\n\nRemix: "${prompt}"\n\nWrite complete updated HTML game.`
                  : `Design:\n${conceptOutput.substring(0, 500)}\n\nVisuals:\n${visualOutput.substring(0, 500)}\n\nWrite the complete HTML game code.`;
                break;
            }

            const messages = [
              { role: "system" as const, content: config.systemPrompt },
              { role: "user" as const, content: userMessage },
            ];
            const result = await callAI(messages, {
              temperature: config.temperature, maxTokens: config.maxTokens,
            });

            switch (agentName) {
              case "concept-architect": conceptOutput = result; break;
              case "pixel-weaver": visualOutput = result; break;
              case "code-conjurer": codeOutput = extractHTML(result); break;
            }

            sendEvent({
              agent: agentName, status: "complete",
              content: agentName === "code-conjurer" ? codeOutput : result.substring(0, 500),
            });

            // Delay between agents to let rate limit window reset
            await delay(25000);
          }

          // Also mark bug-slayer as complete (skipped on free tier)
          sendEvent({ agent: "bug-slayer", status: "complete", content: "Skipped (free tier)" });
          sendEvent({ agent: "done", status: "complete", content: codeOutput });
        } catch (error) {
          sendEvent({
            agent: "error", status: "error",
            content: error instanceof Error ? error.message : "An unexpected error occurred",
          });
        } finally { controller.close(); }
      },
    });

    return new Response(stream, {
      headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" },
    });
  } catch {
    return new Response(JSON.stringify({ error: "Failed to process request" }), {
      status: 500, headers: { "Content-Type": "application/json" },
    });
  }
}

function extractHTML(text: string): string {
  const htmlMatch = text.match(/```(?:html)?\s*\n?(<!DOCTYPE[\s\S]*?<\/html>)\s*\n?```/i);
  if (htmlMatch) return htmlMatch[1];
  const rawMatch = text.match(/(<!DOCTYPE[\s\S]*<\/html>)/i);
  if (rawMatch) return rawMatch[1];
  const trimmed = text.trim();
  if (trimmed.startsWith("<")) return trimmed;
  return trimmed;
}
