// Mock music / MV generation: builds a structured prompt + fake track metadata.
//
// TODO — BACKEND INTEGRATION:
// Replace `generateMockMusic` and `generateMockMV` with calls to the real
// generation API. Suggested server function shape:
//   POST /api/generate/music  body: { prompt: string, attachmentId?: string }
//                              -> { reply: string, track: MusicTrack }
//   POST /api/generate/mv     body: { prompt: string, attachmentId?: string }
//                              -> { reply: string, mv: MusicVideo }
// Generation may take 10–60s in production — switch the caller in
// `ChatView.send()` to stream progress events (SSE) and surface them in the
// existing `PendingSkeleton` UI.
import type { MessageAttachment, MusicTrack, MusicVideo } from "./chat-store";


const GENRES = ["Lo-fi Hip Hop", "Synthwave", "Ambient", "Cinematic", "Indie Pop", "Future Bass", "Jazz Fusion"];
const KEYS = ["C minor", "A minor", "D major", "F# minor", "G major", "Eb major"];
const MV_STYLES = ["Cyberpunk", "Vintage film", "Anime", "B&W documentary", "Dreamcore", "Minimal avant-garde", "Ink wash"];
const MV_SCENES = ["Neon city night", "Sunset by the sea", "Rainy street", "Misty forest dawn", "Inside a spacecraft", "Retro bedroom", "Mountaintop above clouds"];

function pick<T>(arr: T[], seed: number): T {
  return arr[seed % arr.length];
}

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

const MV_TRIGGERS = ["mv", "MV", "music video", "video"];

export function isMVRequest(prompt: string): boolean {
  const lower = prompt.toLowerCase();
  return MV_TRIGGERS.some((t) => lower.includes(t.toLowerCase()));
}

export function generateMockMusic(
  userPrompt: string,
  attachment?: MessageAttachment,
): { reply: string; track: MusicTrack } {
  const seed = hash(userPrompt + (attachment?.name ?? ""));
  const genre = pick(GENRES, seed);
  const key = pick(KEYS, seed >> 3);
  const bpm = 70 + (seed % 80);
  const duration = 30 + (seed % 90);

  const fallbackTitle = attachment ? attachment.name.replace(/\.[^.]+$/, "") : "Untitled track";
  const title = (userPrompt.slice(0, 28).trim() || fallbackTitle).slice(0, 40);
  const refClause = attachment
    ? `referencing uploaded ${attachment.kind} "${attachment.name}"${attachment.durationSec ? ` (${Math.round(attachment.durationSec)}s)` : ""}, matching tempo/mood/timbre`
    : "lush textures, evolving melody";
  const inspiration = userPrompt.trim() || (attachment ? `the uploaded ${attachment.kind}` : "the prompt");
  const prompt = `${genre}, ${key}, ${bpm} BPM, ${duration}s, ${refClause} — inspired by: "${inspiration}"`;

  const refLine = attachment
    ? `\n- **Reference**: ${attachment.kind === "audio" ? "🎵" : "🎬"} ${attachment.name}`
    : "";

  const reply = `Here's a **${genre}** track${attachment ? ` based on the ${attachment.kind} you shared` : ""} 🎵
${refLine}
- **Key**: ${key}
- **Tempo**: ${bpm} BPM
- **Duration**: ${duration}s

Below is the matching prompt — feel free to copy it into other music models.`;

  return {
    reply,
    track: {
      id: crypto.randomUUID(),
      title,
      prompt,
      durationSec: duration,
      bpm,
      key,
      genre,
      createdAt: Date.now(),
    },
  };
}

export function generateMockMV(userPrompt: string): { reply: string; mv: MusicVideo } {
  const seed = hash(userPrompt);
  const style = pick(MV_STYLES, seed);
  const scene = pick(MV_SCENES, seed >> 3);
  const duration = 20 + (seed % 60);
  const hue = seed % 360;

  const title = userPrompt.slice(0, 28).trim() || "Untitled MV";
  const prompt = `${style} style music video, scene: ${scene}, duration ${duration}s, slow-motion and rhythmic cuts, unified palette, inspired by: "${userPrompt}"`;

  const reply = `Here's a **${style}** music video 🎬

- **Scene**: ${scene}
- **Duration**: ${duration}s
- **Style**: ${style}

Below is the preview and matching prompt.`;

  return {
    reply,
    mv: {
      id: crypto.randomUUID(),
      title,
      prompt,
      durationSec: duration,
      style,
      scene,
      hue,
      createdAt: Date.now(),
    },
  };
}
