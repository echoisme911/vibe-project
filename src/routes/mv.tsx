import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import {
  Plus,
  MoreHorizontal,
  Play,
  Heart,
  Trash2,
  Copy,
} from "lucide-react";
import { mvStore, useMVs, type MusicVideo } from "@/lib/chat-store";
import { chatStore } from "@/lib/chat-store";
import { GradientCover } from "@/components/GradientCover";
import { PageHeader } from "@/components/PageHeader";
import { Toolbar } from "@/components/Toolbar";
import { SegmentedControl } from "@/components/SegmentedControl";
import { SearchInput } from "@/components/SearchInput";
import { ActionButton } from "@/components/ActionButton";
import { EmptyState } from "@/components/EmptyState";
import { EmptyIllustration } from "@/components/EmptyIllustration";
import { MVPlayerModal } from "@/components/MVPlayerModal";
import { confirmAction } from "@/lib/confirm";
import { toast } from "sonner";
import { formatRelative } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

export const Route = createFileRoute("/mv")({
  component: MVPage,
  head: () => ({
    meta: [
      { title: "Music Videos — Vibe Studio" },
      { name: "description", content: "Render music videos for any track. Cinematic visuals, generated in seconds." },
      { property: "og:title", content: "Music Videos — Vibe Studio" },
      { property: "og:description", content: "Render music videos for any track. Cinematic visuals, generated in seconds." },
    ],
  }),
});


function MVPage() {
  const navigate = useNavigate();
  const mvs = useMVs();
  const [tab, setTab] = useState<"all" | "liked">("all");
  const [query, setQuery] = useState("");
  
  const [playingId, setPlayingId] = useState<string | null>(null);
  const playingMV = useMemo(() => mvs.find((m) => m.id === playingId) ?? null, [mvs, playingId]);

  const liked = mvs.filter((m) => m.liked).length;
  const filtered = useMemo(() => {
    const list = tab === "liked" ? mvs.filter((m) => m.liked) : mvs;
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (m) =>
        m.title.toLowerCase().includes(q) ||
        m.style.toLowerCase().includes(q) ||
        m.scene.toLowerCase().includes(q) ||
        m.prompt.toLowerCase().includes(q)
    );
  }, [mvs, tab, query]);

  const startMV = () => {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("v0music.draft", "Generate a music video: ");
    }
    const conv = chatStore.create();
    navigate({ to: "/c/$chatId", params: { chatId: conv.id } });
  };

  return (
    <AppLayout>
      <div className="px-6 md:px-10 py-10 max-w-[1180px] mx-auto">
        <PageHeader
          title="Music Videos"
          count={mvs.length}
          countLabel={mvs.length === 1 ? "clip" : "clips"}
          subtitle={liked > 0 ? `${liked} liked` : undefined}

          toolbar={
            <Toolbar
              primary={
                <ActionButton
                  variant="primary"
                  onClick={startMV}
                  trailingIcon={<Plus className="size-3.5" strokeWidth={2.25} />}
                >
                  New MV
                </ActionButton>
              }
              segments={
                <SegmentedControl
                  value={tab}
                  onChange={setTab}
                  items={[
                    { value: "all", label: "Library", count: mvs.length },
                    { value: "liked", label: "Favorites", count: liked },
                  ]}
                />
              }
              search={
                <SearchInput
                  value={query}
                  onChange={setQuery}
                  placeholder="Search videos…"
                />
              }
            />
          }
        />

        {filtered.length === 0 ? (
          <EmptyState
            illustration={
              <EmptyIllustration
                variant={tab === "liked" ? "heart" : "film"}
                size={140}
              />
            }
            title={
              query
                ? "No matching videos"
                : tab === "liked"
                  ? "No favorites yet"
                  : "No videos yet"
            }
            description={
              query
                ? "Try a different keyword, or start a new video."
                : tab === "liked"
                  ? "Tap the heart on any video to save it here."
                  : 'In a new chat, mention "MV" or "video" to render one.'
            }
            action={
              !query && tab === "all" ? (
                <ActionButton
                  variant="secondary"
                  onClick={startMV}
                  leadingIcon={<Plus className="size-3.5" strokeWidth={2.25} />}
                >
                  New MV
                </ActionButton>
              ) : undefined
            }
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((m) => (
              <MVGridCard
                key={m.id}
                mv={m}
                onPlay={() => setPlayingId(m.id)}
              />
            ))}
          </div>
        )}
      </div>


      {playingMV && (
        <MVPlayerModal mv={playingMV} onClose={() => setPlayingId(null)} />
      )}
    </AppLayout>
  );
}

function MVGridCard({
  mv,
  onPlay,
}: {
  mv: MusicVideo;
  onPlay: () => void;
}) {
  const handleDelete = async () => {
    const ok = await confirmAction({
      title: `Delete "${mv.title}"?`,
      description: "This music video will be removed from your library.",
      destructive: true,
    });
    if (ok) {
      mvStore.remove(mv.id);
      toast.success("Music video deleted");
    }
  };

  return (
    <div className="flex flex-col gap-3 group">
      <button
        onClick={onPlay}
        aria-label={`Play ${mv.title}`}
        className="block text-left rounded-xl focus:outline-none focus:ring-2 focus:ring-foreground/20"
      >
        <div className="aspect-video rounded-xl relative overflow-hidden ring-1 ring-black/5 shadow-sm">
          <GradientCover
            seed={mv.id}
            aspectClass="aspect-video"
            radiusClass="rounded-none"
            className="absolute inset-0"
          />

          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-200" />

          <div className="absolute inset-0 grid place-items-center">
            <div className="size-12 rounded-full bg-[var(--accent-orange)] text-white grid place-items-center shadow-lg group-hover:scale-110 transition-transform duration-200">
              <Play className="size-4 fill-current ml-0.5" />
            </div>
          </div>

          <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded-md bg-black/55 backdrop-blur text-[10px] text-white font-medium tabular-nums">
            {Math.floor(mv.durationSec / 60)}:{(mv.durationSec % 60).toString().padStart(2, "0")}
          </div>
        </div>
      </button>


      <div className="flex items-start gap-2">
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold truncate">{mv.title}</div>
          <div className="text-xs text-muted-foreground truncate">
            {mv.style} · {mv.scene} · {formatRelative(mv.createdAt)}
          </div>
        </div>
        <button
          onClick={() => mvStore.toggleLike(mv.id)}
          className="size-7 grid place-items-center rounded-md hover:bg-[var(--chip-bg)] shrink-0 transition-colors duration-150"
          aria-label={mv.liked ? "Unlike" : "Like"}
        >
          <Heart
            className={`size-3.5 ${
              mv.liked
                ? "fill-[var(--accent-orange)] text-[var(--accent-orange)]"
                : "text-muted-foreground"
            }`}
            strokeWidth={1.75}
          />
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="size-7 grid place-items-center rounded-md hover:bg-[var(--chip-bg)] shrink-0 transition-colors duration-150"
              aria-label="More"
            >
              <MoreHorizontal className="size-4 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem
              onClick={() => {
                navigator.clipboard.writeText(mv.prompt);
                toast.success("Prompt copied");
              }}
            >
              <Copy className="size-3.5 mr-2" /> Copy prompt
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleDelete} className="text-destructive focus:text-destructive">
              <Trash2 className="size-3.5 mr-2" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

