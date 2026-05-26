import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/generate-cover")({
  // @ts-expect-error - server handler block
  server: {
    handlers: {
      POST: async ({ request }: { request: Request }) => {
        try {
          const { prompt } = (await request.json()) as { prompt?: string };
          if (!prompt || !prompt.trim()) {
            return Response.json({ error: "Prompt is required" }, { status: 400 });
          }
          const apiKey = process.env.LOVABLE_API_KEY;
          if (!apiKey) {
            return Response.json({ error: "AI gateway not configured" }, { status: 500 });
          }

          const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${apiKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: "google/gemini-2.5-flash-image",
              messages: [
                {
                  role: "user",
                  content: `Square album cover art. Style: minimal, modern, Apple-like, high contrast, beautiful. Subject: ${prompt}. No text, no typography, no watermarks.`,
                },
              ],
              modalities: ["image", "text"],
            }),
          });

          if (!res.ok) {
            const text = await res.text();
            return Response.json({ error: `AI gateway error: ${text}` }, { status: res.status });
          }

          const data = (await res.json()) as {
            choices?: Array<{ message?: { images?: Array<{ image_url?: { url?: string } }> } }>;
          };
          const url = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;
          if (!url) {
            return Response.json({ error: "No image returned" }, { status: 502 });
          }
          return Response.json({ url });
        } catch (e) {
          return Response.json(
            { error: e instanceof Error ? e.message : "Unknown error" },
            { status: 500 },
          );
        }
      },
    },
  },
});
