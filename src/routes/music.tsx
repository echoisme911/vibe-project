import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import {
  Plus,
  MoreHorizontal,
  Pause,
  Play,
  Heart,
  Trash2,
  Copy,
} from "lucide-react";
import { tracksStore, useTracks, type MusicTrack } from "@/lib/chat-store";
import { player, usePlayer } from "@/lib/player-store";
import { chatStore } from "@/lib/chat-store";
import { PageHeader } from "@/components/PageHeader";
import { Toolbar } from "@/components/Toolbar";
import { SegmentedControl } from "@/components/SegmentedControl";
import { SearchInput } from "@/components/SearchInput";
import { ActionButton } from "@/components/ActionButton";
import { EmptyState } from "@/components/EmptyState";
import { EmptyIllustration } from "@/components/EmptyIllustration";
import { GradientCover } from "@/components/GradientCover";
import { confirmAction } from "@/lib/confirm";
import { toast } from "sonner";
import { formatDuration } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

export const Route = createFileRoute("/music")({
  component: MusicPage,
  head: () => ({
    meta: [
      { title: "Songs — Vibe Studio" },
      { name: "description", content: "Your AI-generated tracks. Play, favorite, and refine in chat." },
      { property: "og:title", content: "Songs — Vibe Studio" },
      { property: "og:description", content: "Your AI-generated tracks. Play, favorite, and refine in chat." },
    ],
  }),
});


function MusicPage() {
  const navigate = useNavigate();
  const tracks = useTracks();
  const [tab, setTab] = useState<"all" | "liked">("all");
  const [query, setQuery] = useState("");
  

  const liked = tracks.filter((t) => t.liked).length;
  const filtered = useMemo(() => {
    const list = tab === "liked" ? tracks.filter((t) => t.liked) : tracks;
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.genre.toLowerCase().includes(q) ||
        t.prompt.toLowerCase().includes(q)
    );
  }, [tracks, tab, query]);

  const handleNewSession = () => {
    const conv = chatStore.create();
    navigate({ to: "/c/$chatId", params: { chatId: conv.id } });
  };

  return (
    <AppLayout>
      <div className="px-6 md:px-10 py-10 max-w-[1180px] mx-auto">
        <PageHeader
          title="Songs"
          count={tracks.length}
          countLabel={tracks.length === 1 ? "track" : "tracks"}
          subtitle={liked > 0 ? `${liked} liked` : undefined}

          toolbar={
            <Toolbar
              primary={
                <ActionButton
                  variant="primary"
                  onClick={handleNewSession}
                  trailingIcon={<Plus className="size-3.5" strokeWidth={2.25} />}
                >
                  New song
                </ActionButton>
              }
              segments={
                <SegmentedControl
                  value={tab}
                  onChange={setTab}
                  items={[
                    { value: "all", label: "Library", count: tracks.length },
                    { value: "liked", label: "Favorites", count: liked },
                  ]}
                />
              }
              search={
                <SearchInput
                  value={query}
                  onChange={setQuery}
                  placeholder="Search songs…"
                />
              }
            />
          }
        />

        {filtered.length === 0 ? (
          <EmptyState
            illustration={
              <EmptyIllustration
                variant={tab === "liked" ? "heart" : "disc"}
                size={140}
              />
            }
            title={
              query
                ? "No matching songs"
                : tab === "liked"
                  ? "No favorites yet"
                  : "No songs yet"
            }
            description={
              query
                ? "Try a different keyword, or start a new song."
                : tab === "liked"
                  ? "Tap the heart on any track to save it here."
                  : "Describe the vibe you want and Vibe Studio will compose it."
            }
            action={
              !query && tab === "all" ? (
                <ActionButton
                  variant="secondary"
                  onClick={handleNewSession}
                  leadingIcon={<Plus className="size-3.5" strokeWidth={2.25} />}
                >
                  New song
                </ActionButton>
              ) : undefined
            }
          />
        ) : (
          <div className="flex flex-col divide-y divide-[var(--border-soft)]">
            {filtered.map((t) => (
              <SongRow key={t.id} track={t} />
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}


function SongRow({ track }: { track: MusicTrack }) {
  const { track: current, playing: globalPlaying } = usePlayer();
  const isCurrent = current?.id === track.id;
  const playing = isCurrent && globalPlaying;

  const handleDelete = async () => {
    const ok = await confirmAction({
      title: `Delete "${track.title}"?`,
      description: "This song will be removed from your library.",
      destructive: true,
    });
    if (ok) {
      if (isCurrent) player.stop();
      tracksStore.remove(track.id);
      toast.success("Song deleted");
    }
  };

  return (
    <div className="group flex items-center gap-4 py-3 pr-2">
      <button
        onClick={() => player.toggle(track)}
        aria-label={playing ? "Pause" : "Play"}
        className="relative shrink-0 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground/20"
      >
        <GradientCover seed={track.id} radiusClass="rounded-lg" className="size-14">
          <div
            className={`absolute inset-0 grid place-items-center bg-black/35 transition-opacity duration-150 ${
              playing ? "opacity-100" : "opacity-0 group-hover:opacity-100"
            }`}
          >
            {playing ? (
              <Pause className="size-4 text-white fill-current" />
            ) : (
              <Play className="size-4 text-white fill-current ml-0.5" />
            )}
          </div>
        </GradientCover>
      </button>

      <div className="flex-1 min-w-0">
        <div className="text-[15px] font-medium truncate tracking-[-0.005em]">
          {track.title}
        </div>
        <div className="text-[13px] text-muted-foreground truncate mt-0.5">
          {track.prompt}
        </div>
      </div>

      <div className="text-[12px] text-muted-foreground tabular-nums shrink-0 hidden sm:block">
        {track.genre}
      </div>

      <div className="text-[13px] text-muted-foreground tabular-nums shrink-0 w-12 text-right">
        {formatDuration(track.durationSec)}
      </div>

      <button
        onClick={() => tracksStore.toggleLike(track.id)}
        className="size-8 grid place-items-center rounded-md hover:bg-[var(--chip-bg)] shrink-0 transition-colors"
        aria-label={track.liked ? "Unlike" : "Like"}
      >
        <Heart
          className={`size-4 ${
            track.liked
              ? "fill-[var(--accent-orange)] text-[var(--accent-orange)]"
              : "text-muted-foreground"
          }`}
          strokeWidth={1.75}
        />
      </button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            className="size-8 grid place-items-center rounded-md hover:bg-[var(--chip-bg)] shrink-0 transition-colors"
            aria-label="More"
          >
            <MoreHorizontal className="size-4 text-muted-foreground" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem
            onClick={() => {
              navigator.clipboard.writeText(track.prompt);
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
  );
}


