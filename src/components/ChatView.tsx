import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  Plus,
  Mic,
  Star,
  Film,
  Music as MusicIcon,
  X,
  ArrowUp,
  Loader2,
  MessageSquareText,
  Wand2,
  Sparkles,
  Download,
} from "lucide-react";
import { toast } from "sonner";
import {
  chatStore,
  mvStore,
  tracksStore,
  useConversation,
  type Message,
  type MessageAttachment,
} from "@/lib/chat-store";
import { useAuth } from "@/lib/auth-context";
import { generateMockMusic, generateMockMV, isMVRequest } from "@/lib/music-mock";
import { isMusicPrompt, generateChatReply } from "@/lib/chat-reply";
import { TrackCard } from "@/components/TrackCard";
import { MVCard } from "@/components/MVCard";
import { NumberedCard } from "@/components/NumberedCard";

const STARTERS: { number: number; tag: string; label: string; bpm: number; prompt: string }[] = [
  {
    number: 1,
    tag: "Lo-fi",
    label: "Late-night Study",
    bpm: 72,
    prompt: "Lo-fi hip hop, vinyl crackle, soft piano, rain on window, 72 BPM, late-night study",
  },
  {
    number: 2,
    tag: "Ambient",
    label: "Afternoon Café",
    bpm: 80,
    prompt:
      "Chill lo-fi beats, jazzy upright bass, warm tape, brushed drums, 80 BPM, café ambience",
  },
  {
    number: 3,
    tag: "Synthwave",
    label: "Neon Highway",
    bpm: 110,
    prompt: "Retro synthwave, analog Juno pads, neon arpeggios, 110 BPM, 1980s night drive",
  },
  {
    number: 4,
    tag: "Hip Hop",
    label: "Lo-fi Rain",
    bpm: 90,
    prompt: "Boom bap hip hop with rain ambience, dusty drum breaks, mellow Rhodes, 90 BPM",
  },
  {
    number: 5,
    tag: "Jazz",
    label: "Café Jazz Quartet",
    bpm: 100,
    prompt: "Smooth café jazz quartet, warm Rhodes, brushed drums, walking bass, 100 BPM",
  },
];

const CHIPS = ["Lo-fi hip hop", "rain", "synthwave", "ambient", "cinematic"];

interface ChatViewProps {
  conversationId?: string;
  emptyKicker?: string;
  emptyTitle?: React.ReactNode;
  emptySubtitle?: string;
  hideStarters?: boolean;
  emptyTopOffset?: string;
}

export function ChatView({
  conversationId,
  emptyKicker,
  emptyTitle,
  emptySubtitle,
  hideStarters,
  emptyTopOffset,
}: ChatViewProps) {
  const navigate = useNavigate();
  const conv = useConversation(conversationId);
  const { requireAuth } = useAuth();

  const [input, setInput] = useState("");
  const [attachment, setAttachment] = useState<MessageAttachment | null>(null);
  const [pending, setPending] = useState<false | "chat" | "generate">(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Pick up a pre-filled prompt left in sessionStorage by other pages (e.g. templates).
  useEffect(() => {
    if (typeof window === "undefined") return;
    const draft = sessionStorage.getItem("v0music.draft");
    if (draft) {
      setInput(draft);
      sessionStorage.removeItem("v0music.draft");
    }
  }, [conversationId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [conv?.messages.length, pending]);

  const send = async () => {
    const text = input.trim();
    // Allow sending if either text or attachment is present.
    if ((!text && !attachment) || pending) return;
    if (!requireAuth("login")) return;
    const sentAttachment = attachment;
    setInput("");
    setAttachment(null);

    let convId = conversationId;
    if (!convId) {
      const fresh = chatStore.create();
      convId = fresh.id;
      navigate({ to: "/c/$chatId", params: { chatId: convId } });
    }

    const userText =
      text ||
      (sentAttachment
        ? `Generate music based on this ${sentAttachment.kind === "audio" ? "audio" : "video"}`
        : "");

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: userText,
      createdAt: Date.now(),
      attachment: sentAttachment ?? undefined,
    };
    chatStore.appendMessage(convId, userMsg);

    // Decide intent first so we can show the right pending state.
    const wantsMV = sentAttachment?.kind === "video" || (!sentAttachment && isMVRequest(text));
    const wantsMusic = !!sentAttachment || wantsMV || (text.length > 0 && isMusicPrompt(text));

    setPending(wantsMusic ? "generate" : "chat");

    await new Promise((r) => setTimeout(r, wantsMusic ? 700 : 350));

    if (!wantsMusic) {
      chatStore.appendMessage(convId, {
        id: crypto.randomUUID(),
        role: "assistant",
        content: generateChatReply(text),
        createdAt: Date.now(),
      });
    } else if (wantsMV) {
      const { reply, mv } = generateMockMV(userText);
      mvStore.add(mv);
      chatStore.appendMessage(convId, {
        id: crypto.randomUUID(),
        role: "assistant",
        content: reply,
        createdAt: Date.now(),
        mv,
      });
    } else {
      const { reply, track } = generateMockMusic(userText, sentAttachment ?? undefined);
      tracksStore.add(track);
      chatStore.appendMessage(convId, {
        id: crypto.randomUUID(),
        role: "assistant",
        content: reply,
        createdAt: Date.now(),
        track,
      });
    }
    setPending(false);
  };

  const isEmpty = !conv || conv.messages.length === 0;

  return (
    <div
      className="flex flex-col"
      style={
        isEmpty && !conv
          ? undefined
          : { height: "calc(100dvh - 3.5rem - var(--app-bottom-offset, 0px))" }
      }
      data-conv-id={conversationId}
    >
      {/* Messages */}
      <div ref={scrollRef} className={isEmpty && !conv ? "" : "flex-1 overflow-y-auto relative"}>
        {/* Rich ambient background for conversation */}
        {!isEmpty && (
          <>
            <div
              aria-hidden
              className="pointer-events-none fixed inset-0 -z-0"
              style={{
                backgroundImage:
                  "radial-gradient(900px circle at 12% -10%, color-mix(in oklab, var(--accent-orange) 18%, transparent), transparent 55%), radial-gradient(800px circle at 95% 8%, color-mix(in oklab, #6366f1 14%, transparent), transparent 60%), radial-gradient(700px circle at 50% 110%, color-mix(in oklab, var(--accent-orange) 14%, transparent), transparent 60%), radial-gradient(600px circle at 0% 70%, color-mix(in oklab, #14b8a6 10%, transparent), transparent 65%)",
              }}
            />
            <div
              aria-hidden
              className="pointer-events-none fixed inset-0 -z-0 opacity-[0.35]"
              style={{
                backgroundImage: "radial-gradient(var(--dot-color) 1px, transparent 1px)",
                backgroundSize: "22px 22px",
                maskImage:
                  "radial-gradient(ellipse 100% 80% at 50% 40%, black 30%, transparent 90%)",
                WebkitMaskImage:
                  "radial-gradient(ellipse 100% 80% at 50% 40%, black 30%, transparent 90%)",
              }}
            />
            <div
              aria-hidden
              className="pointer-events-none fixed left-[7%] top-[18%] hidden lg:block size-2 rounded-full bg-[var(--accent-orange)] opacity-70 -z-0"
            />
            <div
              aria-hidden
              className="pointer-events-none fixed right-[10%] top-[24%] hidden lg:block size-3 rounded-full border border-[var(--accent-orange)] -z-0"
            />
            <div
              aria-hidden
              className="pointer-events-none fixed left-[12%] bottom-[28%] hidden lg:block size-1.5 rounded-full bg-foreground/40 -z-0"
            />
            <div
              aria-hidden
              className="pointer-events-none fixed right-[6%] bottom-[34%] hidden lg:block size-2 rounded-full bg-[#6366f1]/60 -z-0"
            />
          </>
        )}
        {isEmpty ? (
          <div
            className={`relative px-6 md:px-10 pb-20 overflow-hidden ${emptyTopOffset ? "" : "pt-14 md:pt-20"}`}
            style={emptyTopOffset ? { paddingTop: emptyTopOffset } : undefined}
          >
            {/* Background decoration — warm radial + secondary blob + dot grid */}
            <div
              aria-hidden
              className="absolute inset-0 pointer-events-none"
              style={{
                backgroundImage:
                  "radial-gradient(1100px circle at 50% -10%, color-mix(in oklab, var(--accent-orange) 22%, transparent), transparent 60%), radial-gradient(700px circle at 12% 38%, color-mix(in oklab, #6366f1 14%, transparent), transparent 65%), radial-gradient(620px circle at 92% 58%, color-mix(in oklab, var(--accent-orange) 12%, transparent), transparent 65%)",
              }}
            />
            <div
              aria-hidden
              className="absolute inset-0 pointer-events-none opacity-[0.35]"
              style={{
                backgroundImage: "radial-gradient(var(--dot-color) 1px, transparent 1px)",
                backgroundSize: "22px 22px",
                maskImage:
                  "radial-gradient(ellipse 80% 60% at 50% 30%, black 40%, transparent 90%)",
                WebkitMaskImage:
                  "radial-gradient(ellipse 80% 60% at 50% 30%, black 40%, transparent 90%)",
              }}
            />
            {/* Decorative floating shapes */}
            <div
              aria-hidden
              className="absolute left-[6%] top-[22%] hidden lg:block size-2 rounded-full bg-[var(--accent-orange)] opacity-70"
            />
            <div
              aria-hidden
              className="absolute right-[8%] top-[16%] hidden lg:block size-3 rounded-full border border-[var(--accent-orange)]"
            />
            <div
              aria-hidden
              className="absolute right-[14%] top-[44%] hidden lg:block size-1.5 rounded-full bg-foreground/40"
            />

            <div className="relative max-w-[980px] mx-auto w-full flex flex-col items-center text-center">
              {emptyKicker && (
                <span className="inline-flex items-center gap-1.5 mb-5 rounded-full bg-foreground text-background px-3 h-7 text-[11px] font-medium tracking-[0.08em] uppercase">
                  <span className="size-1.5 rounded-full bg-[var(--accent-orange)]" />
                  {emptyKicker}
                </span>
              )}
              <h1 className="display-hero">
                {emptyTitle ?? (
                  <>
                    Create the <span className="text-[var(--accent-orange)]">sound</span>
                    <br />
                    you imagine.
                  </>
                )}
              </h1>
              <p className="text-[14px] md:text-[15px] text-muted-foreground mt-5 mb-9 max-w-lg leading-relaxed">
                {emptySubtitle ??
                  "Describe a sound, a mood, or attach a reference. Vibe Studio composes the rest."}
              </p>

              <div className="w-full max-w-3xl mx-auto [&>div]:max-w-none">
                <Composer
                  input={input}
                  setInput={setInput}
                  attachment={attachment}
                  setAttachment={setAttachment}
                  send={send}
                  pending={!!pending}
                />
              </div>
              <div className="mt-5 flex items-center justify-center gap-2.5 flex-wrap text-[12px] text-muted-foreground">
                {CHIPS.map((t) => (
                  <button
                    key={t}
                    onClick={() => setInput(input ? `${input}, ${t}` : t)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border/80 bg-card/80 px-3 shadow-[0_1px_2px_rgb(0_0_0/0.02)] transition-[border-color,color,background-color,transform] hover:-translate-y-0.5 hover:border-foreground/20 hover:bg-background hover:text-foreground"
                  >
                    <span className="size-1.5 rounded-full bg-[var(--accent-orange)]/80" />
                    {t}
                  </button>
                ))}
              </div>

              {!hideStarters && (
                <div className="mt-18 md:mt-20 w-full text-left">
                  <div className="mb-5 flex flex-col gap-1.5 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <h2 className="font-display text-[18px] font-medium tracking-[-0.015em]">
                        Starters
                      </h2>
                      <p className="mt-1 text-[12px] text-muted-foreground">
                        Curated prompts with ready-made rhythm and mood.
                      </p>
                    </div>
                    <span className="tech-label">tap to fill the prompt</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
                    {STARTERS.map((s) => (
                      <NumberedCard
                        key={s.number}
                        number={s.number}
                        tag={s.tag}
                        label={s.label}
                        bpm={s.bpm}
                        seed={s.label}
                        onClick={() => setInput(s.prompt)}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="relative max-w-[760px] mx-auto px-6 pt-10 pb-44 flex flex-col gap-6">
            {conv!.messages.map((m) => (
              <MessageBubble key={m.id} message={m} />
            ))}
            {pending === "generate" && <PendingSkeleton />}
          </div>
        )}
      </div>

      {!isEmpty && (
        <div
          className="fixed left-0 right-0 z-30 px-4 md:px-6 pt-8 md:left-[var(--sidebar-width,220px)] pointer-events-none transition-[left,right] duration-200"
          style={{
            bottom: "var(--app-bottom-offset, 0px)",
            right: "var(--app-right-offset, 0px)",
            paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))",
          }}
        >
          {/* Soft fade so messages don't bleed into the composer */}
          <div
            aria-hidden
            className="absolute inset-x-0 -top-2 bottom-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(to top, var(--background) 55%, color-mix(in oklab, var(--background) 75%, transparent) 80%, transparent)",
            }}
          />
          <div className="relative max-w-[760px] mx-auto pointer-events-auto">
            <Composer
              input={input}
              setInput={setInput}
              attachment={attachment}
              setAttachment={setAttachment}
              send={send}
              pending={!!pending}
            />
            <div className="mt-2 text-center text-[11px] text-muted-foreground/70">
              Enter to send · Shift + Enter for a new line
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Composer({
  input,
  setInput,
  attachment,
  setAttachment,
  send,
  pending,
}: {
  input: string;
  setInput: (v: string) => void;
  attachment: MessageAttachment | null;
  setAttachment: (a: MessageAttachment | null) => void;
  send: () => void;
  pending: boolean;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-grow textarea up to max-h-40 (160px), then scroll inside.
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [input]);

  const handlePick = () => fileInputRef.current?.click();

  const handleFile = async (file: File) => {
    // Validate type
    const isAudio = file.type.startsWith("audio/");
    const isVideo = file.type.startsWith("video/");
    if (!isAudio && !isVideo) {
      toast.error("Unsupported file", { description: "Please upload an audio or video file." });
      return;
    }
    // 50MB limit (mock generation; tweak when wired to backend)
    if (file.size > 50 * 1024 * 1024) {
      toast.error("File too large", { description: "Please choose a file under 50 MB." });
      return;
    }
    const url = URL.createObjectURL(file);
    // Probe duration
    const durationSec = await new Promise<number | undefined>((resolve) => {
      const el = document.createElement(isVideo ? "video" : "audio");
      el.preload = "metadata";
      el.onloadedmetadata = () => resolve(isFinite(el.duration) ? el.duration : undefined);
      el.onerror = () => resolve(undefined);
      el.src = url;
    });
    setAttachment({
      name: file.name,
      kind: isAudio ? "audio" : "video",
      mimeType: file.type,
      sizeBytes: file.size,
      durationSec,
      url,
    });
  };

  const canSend = !pending && (!!input.trim() || !!attachment);

  return (
    <div className="w-full max-w-3xl rounded-xl border border-border bg-card shadow-[var(--shadow-card)] p-4">
      {/* Attachment chip */}
      {attachment && (
        <div className="mb-3 flex items-center gap-3 rounded-xl border border-border bg-[var(--chip-bg)] p-2.5">
          <div className="size-10 shrink-0 rounded-xl bg-foreground text-background grid place-items-center">
            {attachment.kind === "audio" ? (
              <MusicIcon className="size-4" strokeWidth={1.75} />
            ) : (
              <Film className="size-4" strokeWidth={1.75} />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[13px] font-medium truncate">{attachment.name}</div>
            <div className="text-[11px] text-muted-foreground">
              {attachment.kind === "audio" ? "Audio" : "Video"}
              {attachment.durationSec ? ` · ${Math.round(attachment.durationSec)}s` : ""}
              {" · "}
              {(attachment.sizeBytes / (1024 * 1024)).toFixed(1)} MB
            </div>
          </div>
          <button
            onClick={() => {
              if (attachment.url) URL.revokeObjectURL(attachment.url);
              setAttachment(null);
            }}
            className="size-8 grid place-items-center rounded-md hover:bg-background transition-colors"
            title="Remove"
          >
            <X className="size-3.5" strokeWidth={1.75} />
          </button>
        </div>
      )}

      <textarea
        ref={textareaRef}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            send();
          }
        }}
        rows={1}
        aria-label="Describe the music you want to generate"
        placeholder={
          attachment
            ? "Add direction for the style…"
            : "Describe a vibe, e.g. \u201Clo-fi hip hop with rain\u201D"
        }
        className="w-full bg-transparent outline-none font-sans text-[15px] placeholder:text-muted-foreground py-2 px-2 resize-none min-h-[40px] max-h-40 overflow-y-auto"
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*,video/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
          e.target.value = "";
        }}
      />

      <div className="flex items-center justify-between mt-2 pt-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handlePick}
            aria-label="Attach audio or video"
            title="Attach audio or video"
            className="hidden size-9 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-[var(--chip-bg)] hover:text-foreground"
          >
            <Plus className="size-4" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            aria-label="Voice input (coming soon)"
            title="Voice input (coming soon)"
            disabled
            className="size-9 grid place-items-center rounded-md text-muted-foreground/40 cursor-not-allowed"
          >
            <Mic className="size-4" strokeWidth={1.75} />
          </button>
        </div>
        <button
          onClick={send}
          disabled={!canSend}
          aria-label={pending ? "Generating" : "Send"}
          className="size-10 grid place-items-center rounded-full bg-[var(--accent-orange)] text-white hover:opacity-90 transition-opacity disabled:opacity-40"
        >
          {pending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <ArrowUp className="size-4" strokeWidth={2.25} />
          )}
        </button>
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: Message }) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[88%] rounded-2xl rounded-tr-md bg-[var(--accent-orange)] text-white px-4 py-3 shadow-[var(--shadow-soft)]">
          {message.attachment && (
            <div className="mb-2">
              <AttachmentPreview attachment={message.attachment} />
            </div>
          )}
          {message.content && (
            <div className="text-[14.5px] whitespace-pre-wrap leading-relaxed">
              {message.content}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-3 items-start">
      <span className="mt-0.5 size-7 shrink-0 rounded-full border border-[var(--accent-orange)] text-[var(--accent-orange)] grid place-items-center font-display text-[11px] font-semibold leading-none bg-background">
        v
      </span>
      <div className="flex-1 min-w-0 rounded-2xl rounded-tl-md border border-border bg-card p-4 shadow-[var(--shadow-soft)] flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <span className="text-[12px] font-medium">Vibe Studio</span>
        </div>
        <div className="text-[14.5px] whitespace-pre-wrap leading-relaxed text-foreground/90">
          {renderMarkdownLite(message.content)}
        </div>
        {message.track && <TrackCard track={message.track} />}
        {message.mv && <MVCard mv={message.mv} />}
      </div>
    </div>
  );
}

function AttachmentPreview({ attachment }: { attachment: MessageAttachment }) {
  const isAudio = attachment.kind === "audio";
  return (
    <div className="border border-border bg-background overflow-hidden max-w-sm w-full">
      <div className="flex items-center gap-3 p-3">
        <div className="size-10 shrink-0 bg-foreground text-background grid place-items-center">
          {isAudio ? (
            <MusicIcon className="size-4" strokeWidth={1.5} />
          ) : (
            <Film className="size-4" strokeWidth={1.5} />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[13px] font-medium truncate font-display tracking-tight">
            {attachment.name}
          </div>
          <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            {isAudio ? "Audio" : "Video"}
            {attachment.durationSec ? ` · ${Math.round(attachment.durationSec)}s` : ""}
            {" · "}
            {(attachment.sizeBytes / (1024 * 1024)).toFixed(1)} MB
          </div>
        </div>
      </div>
      {attachment.url && (
        <div className="border-t border-border bg-[var(--chip-bg)]">
          {isAudio ? (
            <audio src={attachment.url} controls className="w-full h-10" />
          ) : (
            <video src={attachment.url} controls className="w-full max-h-64 bg-foreground" />
          )}
        </div>
      )}
    </div>
  );
}

function PendingSkeleton() {
  const BARS = 64;
  return (
    <div className="flex flex-col gap-3">
      {/* Status line — refined, lowercase, single accent dot */}
      <div className="flex items-center gap-2.5 text-[11px] tracking-[0.14em] uppercase text-muted-foreground/80">
        <span className="relative flex size-1.5">
          <span className="absolute inset-0 rounded-full bg-[var(--accent-orange)] animate-ping opacity-50" />
          <span className="relative inline-flex size-1.5 rounded-full bg-[var(--accent-orange)]" />
        </span>
        <span className="font-medium text-foreground/70">Composing</span>
        <span className="text-muted-foreground/50 tracking-normal normal-case">
          rendering your track
        </span>
      </div>

      {/* Card — paper, hairline, no dot noise */}
      <div className="relative rounded-[14px] border border-border/80 bg-card p-5 flex gap-5 items-stretch overflow-hidden shadow-[0_1px_2px_rgb(0_0_0/0.02),0_8px_28px_rgb(0_0_0/0.04)]">
        {/* Cover — soft warm gradient, slow breathing shimmer */}
        <div
          className="relative size-24 rounded-[10px] shrink-0 overflow-hidden ring-1 ring-black/[0.06]"
          style={{
            background:
              "linear-gradient(140deg, oklch(0.86 0.09 65), oklch(0.7 0.14 45) 55%, oklch(0.55 0.16 30))",
          }}
        >
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 28% 22%, rgba(255,255,255,0.5), transparent 60%)",
            }}
          />
          <div
            className="absolute inset-0 -translate-x-full animate-[shimmer_2.6s_ease-in-out_infinite]"
            style={{
              background:
                "linear-gradient(110deg, transparent 35%, rgba(255,255,255,0.28) 50%, transparent 65%)",
            }}
          />
          {/* Concentric vinyl rings */}
          <div className="absolute inset-0 grid place-items-center">
            <div className="size-12 rounded-full border border-white/25" />
          </div>
          <div className="absolute inset-0 grid place-items-center">
            <div className="size-8 rounded-full border border-white/20" />
          </div>
          <div className="absolute inset-0 grid place-items-center">
            <div className="size-1.5 rounded-full bg-white/80" />
          </div>
        </div>

        <div className="flex-1 flex flex-col justify-between min-w-0 py-0.5">
          {/* Title/meta lines */}
          <div className="flex flex-col gap-2">
            <div className="h-3 w-2/5 rounded-full bg-foreground/[0.07] overflow-hidden relative">
              <div
                className="absolute inset-0 -translate-x-full animate-[shimmer_2.2s_ease-in-out_infinite]"
                style={{
                  background: "linear-gradient(90deg, transparent, rgba(0,0,0,0.06), transparent)",
                }}
              />
            </div>
            <div className="flex items-center gap-2">
              <div className="h-2 w-16 rounded-full bg-foreground/[0.05]" />
              <span className="size-1 rounded-full bg-foreground/15" />
              <div className="h-2 w-10 rounded-full bg-foreground/[0.05]" />
            </div>
          </div>

          {/* Waveform — monochrome ink, mirrored, single accent bar at progress head */}
          <div className="mt-4 relative h-9">
            <div className="absolute inset-x-0 top-1/2 h-px bg-foreground/5" />
            <div className="absolute inset-0 flex items-center gap-[2px]">
              {Array.from({ length: BARS }).map((_, i) => {
                const env = Math.sin((i / (BARS - 1)) * Math.PI);
                const detail = 0.55 + 0.45 * Math.sin(i * 0.9) * Math.sin(i * 0.31);
                const h = 10 + env * 78 * Math.abs(detail);
                return (
                  <span
                    key={i}
                    className="flex-1 rounded-full bg-foreground/25"
                    style={{
                      height: `${Math.max(8, Math.min(100, h))}%`,
                      animation: `wave 1.4s ease-in-out ${i * 28}ms infinite alternate`,
                      opacity: 0.4 + env * 0.5,
                    }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Tiny markdown: **bold** and bullet "- "
function renderMarkdownLite(text: string) {
  return text.split("\n").map((line, i) => {
    const bullet = line.startsWith("- ");
    const content = (bullet ? line.slice(2) : line)
      .split(/(\*\*[^*]+\*\*)/g)
      .map((part, j) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <strong key={j}>{part.slice(2, -2)}</strong>
        ) : (
          <span key={j}>{part}</span>
        ),
      );
    return (
      <div
        key={i}
        className={bullet ? "pl-4 relative before:content-['•'] before:absolute before:left-1" : ""}
      >
        {content || <br />}
      </div>
    );
  });
}

const HOW_IT_WORKS = [
  { Icon: MessageSquareText, title: "Describe", body: "Tell us the vibe, mood, or reference." },
  { Icon: Wand2, title: "Refine", body: "Chat with AI to shape the sound." },
  { Icon: Sparkles, title: "Compose", body: "We generate your track in seconds." },
  { Icon: Download, title: "Export", body: "Download or share anywhere." },
] as const;

function HowItWorks() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {HOW_IT_WORKS.map(({ Icon, title, body }) => (
        <div
          key={title}
          className="rounded-xl border border-border bg-card p-4 hover:border-foreground/30 transition-colors"
        >
          <span className="size-9 rounded-lg bg-[var(--chip-bg)] grid place-items-center mb-4">
            <Icon className="size-4" strokeWidth={1.75} />
          </span>
          <div className="font-display text-[15px] font-medium tracking-[-0.01em]">{title}</div>
          <p className="text-[12.5px] text-muted-foreground leading-relaxed mt-1">{body}</p>
        </div>
      ))}
    </div>
  );
}

// TrackCard and MVCard are imported from shared component files so the chat,
// /music, and /mv pages all share the same player UI.
