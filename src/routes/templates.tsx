// Music prompt templates: searchable library of curated prompts across genres.
// Click a card to copy the prompt and start a new chat with it pre-filled.

import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { Copy, Check, Play } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { chatStore } from "@/lib/chat-store";
import { PageHeader } from "@/components/PageHeader";
import { Toolbar } from "@/components/Toolbar";
import { SearchInput } from "@/components/SearchInput";
import { EmptyState } from "@/components/EmptyState";
import { EmptyIllustration } from "@/components/EmptyIllustration";
import { GradientCover } from "@/components/GradientCover";

export const Route = createFileRoute("/templates")({
  component: TemplatesPage,
  head: () => ({
    meta: [
      { title: "Templates — Vibe Studio" },
      { name: "description", content: "Curated music prompts across genres. Click to copy or start a new chat." },
      { property: "og:title", content: "Templates — Vibe Studio" },
      { property: "og:description", content: "Curated music prompts across genres. Click to copy or start a new chat." },
    ],
  }),
});

type Template = {
  id: string;
  title: string;
  genre: string;
  mood: string;
  bpm: number;
  prompt: string;
};

const TEMPLATES: Template[] = [
  { id: "lofi-1", title: "Late-night Study", genre: "Lo-fi", mood: "Calm", bpm: 72, prompt: "Lo-fi hip hop, vinyl crackle, soft piano keys, mellow Rhodes, rain on window, 72 BPM, late-night study vibes" },
  { id: "lofi-2", title: "Afternoon Café", genre: "Lo-fi", mood: "Lazy", bpm: 80, prompt: "Chill lo-fi beats, jazzy upright bass, warm tape saturation, brushed drums, 80 BPM, café ambience" },
  { id: "syn-1", title: "Neon Highway", genre: "Synthwave", mood: "Nostalgic", bpm: 110, prompt: "Retro synthwave, gated reverb drums, analog Juno pads, neon arpeggios, 110 BPM, 1980s night drive" },
  { id: "syn-2", title: "Cyber Dawn", genre: "Synthwave", mood: "Epic", bpm: 100, prompt: "Cinematic outrun synthwave, soaring lead, sidechain compression, deep sub bass, 100 BPM, Blade Runner inspired" },
  { id: "amb-1", title: "Polar Ice", genre: "Ambient", mood: "Ethereal", bpm: 60, prompt: "Glacial ambient, frozen pads, distant choirs, granular textures, no drums, 60 BPM, vast and weightless" },
  { id: "amb-2", title: "Forest Awake", genre: "Ambient", mood: "Healing", bpm: 55, prompt: "Organic ambient, soft field recordings of birds, warm felt piano, slow swells, 55 BPM, dawn forest" },
  { id: "cin-1", title: "Hero's Journey", genre: "Cinematic", mood: "Grand", bpm: 120, prompt: "Epic orchestral cinematic, taiko drums, brass swells, soaring strings, choir crescendo, 120 BPM, hero's journey" },
  { id: "cin-2", title: "Tense Chase", genre: "Cinematic", mood: "Tense", bpm: 140, prompt: "Tense cinematic score, pulsing ostinato strings, percussive hits, low brass stabs, 140 BPM, chase scene" },
  { id: "ind-1", title: "Summer Ride", genre: "Indie Pop", mood: "Bright", bpm: 118, prompt: "Sunny indie pop, jangly guitars, hand claps, airy male vocals, warm analog synths, 118 BPM, summer road trip" },
  { id: "ind-2", title: "Seaside Farewell", genre: "Indie Pop", mood: "Bittersweet", bpm: 92, prompt: "Dreamy indie pop, reverb guitars, soft female vocals, gentle drums, 92 BPM, bittersweet seaside farewell" },
  { id: "fb-1", title: "Neon Party", genre: "Future Bass", mood: "Hyped", bpm: 150, prompt: "Energetic future bass, supersaw chords, vocal chops, heavy drop, snappy snares, 150 BPM, festival main stage" },
  { id: "fb-2", title: "Cloud Groove", genre: "Future Bass", mood: "Dreamy", bpm: 145, prompt: "Melodic future bass, ethereal vocal pads, plucky synths, sidechained chords, 145 BPM, sunset chillout" },
  { id: "jz-1", title: "Midnight Jazz", genre: "Jazz", mood: "Elegant", bpm: 95, prompt: "Smooth jazz quartet, walking upright bass, brushed drums, smoky tenor sax, warm Rhodes, 95 BPM, midnight lounge" },
  { id: "jz-2", title: "Bossa Nova", genre: "Jazz", mood: "Warm", bpm: 105, prompt: "Bossa nova, nylon guitar comping, soft shaker, hushed Portuguese vocals, 105 BPM, Rio de Janeiro beach" },
  { id: "hh-1", title: "Boom Bap", genre: "Hip Hop", mood: "Gritty", bpm: 90, prompt: "Boom bap hip hop, dusty drum breaks, soulful vinyl sample, deep 808 sub, 90 BPM, 90s New York vibe" },
  { id: "hh-2", title: "Trap Night", genre: "Hip Hop", mood: "Dark", bpm: 140, prompt: "Dark trap beat, rolling hi-hats, booming 808s, eerie piano melody, 140 BPM, late-night driving" },
  { id: "el-1", title: "Late-night Club", genre: "Electronic", mood: "Groovy", bpm: 124, prompt: "Deep house, four-on-the-floor kick, warm analog bassline, atmospheric pads, vocal chops, 124 BPM, after-hours club" },
  { id: "el-2", title: "Minimal Pulse", genre: "Electronic", mood: "Hypnotic", bpm: 128, prompt: "Minimal techno, hypnotic loop, crisp hi-hats, deep modular bass, subtle FX risers, 128 BPM, Berlin warehouse" },
];

const GENRES = ["All", "Lo-fi", "Synthwave", "Ambient", "Cinematic", "Indie Pop", "Future Bass", "Jazz", "Hip Hop", "Electronic"];

function TemplatesPage() {
  const [query, setQuery] = useState("");
  const [activeGenre, setActiveGenre] = useState("All");
  const navigate = useNavigate();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TEMPLATES.filter((t) => {
      if (activeGenre !== "All" && t.genre !== activeGenre) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.genre.toLowerCase().includes(q) ||
        t.mood.toLowerCase().includes(q) ||
        t.prompt.toLowerCase().includes(q)
      );
    });
  }, [query, activeGenre]);

  const handleUse = (prompt: string) => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("v0music.draft", prompt);
    }
    const conv = chatStore.create();
    navigate({ to: "/c/$chatId", params: { chatId: conv.id } });
  };

  return (
    <AppLayout>
      <div className="px-6 md:px-10 py-10 max-w-[1180px] mx-auto">
        <PageHeader
          title="Templates"
          count={TEMPLATES.length}
          countLabel={TEMPLATES.length === 1 ? "template" : "templates"}
          subtitle={`${GENRES.length - 1} genres`}
          toolbar={
            <Toolbar
              search={
                <SearchInput
                  value={query}
                  onChange={setQuery}
                  placeholder="Search by genre, mood or keyword…"
                />
              }
            />
          }
        />


        {/* Genre filter chips — horizontal scroll on narrow screens */}
        <div className="scroll-x-clean -mt-2 mb-8 -mx-6 md:-mx-10 px-6 md:px-10">
          <div className="flex gap-2 w-max">
            {GENRES.map((g) => {
              const active = activeGenre === g;
              return (
                <button
                  key={g}
                  onClick={() => setActiveGenre(g)}
                  className={`shrink-0 px-3 h-8 rounded-md text-[12px] font-medium transition-colors duration-150 ${
                    active
                      ? "bg-foreground text-background"
                      : "bg-[var(--chip-bg)] text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {g}
                </button>
              );
            })}
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            illustration={<EmptyIllustration variant="spark" size={140} />}
            title="No matching templates"
            description="Try a different keyword, or pick another genre."
          />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {filtered.map((t) => (
              <TemplateCard key={t.id} template={t} onUse={handleUse} />
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}

function TemplateCard({ template, onUse }: { template: Template; onUse: (prompt: string) => void }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await navigator.clipboard.writeText(template.prompt);
    setCopied(true);
    toast.success("Prompt copied");
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div
      onClick={() => onUse(template.prompt)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onUse(template.prompt);
        }
      }}
      role="button"
      tabIndex={0}
      className="block text-left rounded-xl cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground/20 group"
      aria-label={`Use template ${template.title}`}
    >
      <GradientCover seed={template.id} radiusClass="rounded-xl" aspectClass="aspect-[5/4]">
        {/* Genre chip top-left */}
        <div className="absolute top-3 left-3 text-[10px] font-medium text-black/85 px-2 py-0.5 rounded-md bg-white/90 backdrop-blur">
          {template.genre}
        </div>

        {/* Copy chip top-right (hover) */}
        <button
          onClick={handleCopy}
          className="absolute top-3 right-3 size-7 grid place-items-center rounded-md bg-white/85 text-black/80 opacity-0 group-hover:opacity-100 hover:bg-white transition-opacity"
          aria-label={copied ? "Copied" : "Copy prompt"}
        >
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
        </button>

        {/* Bottom row: play + title + BPM */}
        <div className="absolute left-3 right-3 bottom-3 flex items-end gap-3">
          <span className="size-9 grid place-items-center rounded-full bg-white text-black shrink-0 shadow-md">
            <Play className="size-4 fill-current ml-0.5" strokeWidth={0} />
          </span>

          <div className="min-w-0 flex-1 text-white drop-shadow">
            <div className="text-[14px] font-semibold truncate tracking-[-0.01em]">
              {template.title}
            </div>
            <div className="text-[11px] text-white/85 tabular-nums truncate">
              {template.bpm} BPM · {template.mood}
            </div>
          </div>
        </div>
      </GradientCover>
    </div>
  );
}
