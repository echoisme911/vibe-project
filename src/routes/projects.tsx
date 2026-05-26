import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import {
  Search,
  Plus,
  MoreHorizontal,
  Music2,
  Sparkles,
  Trash2,
  Pencil,
  X,
  Shuffle,
  Upload,
  Loader2,
} from "lucide-react";
import { projectsStore, useProjects, type Project } from "@/lib/chat-store";
import { PageHeader } from "@/components/PageHeader";
import { Toolbar } from "@/components/Toolbar";
import { SegmentedControl } from "@/components/SegmentedControl";
import { SearchInput } from "@/components/SearchInput";
import { ActionButton } from "@/components/ActionButton";
import { EmptyState } from "@/components/EmptyState";
import { EmptyIllustration } from "@/components/EmptyIllustration";
import { LayoutGrid } from "lucide-react";
import { confirmAction } from "@/lib/confirm";
import { toast } from "sonner";
import { formatRelative } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";

export const Route = createFileRoute("/projects")({
  component: ProjectsPage,
  head: () => ({
    meta: [
      { title: "Spaces — Vibe Studio" },
      { name: "description", content: "Project workspaces for collecting album covers, prompts and ideas." },
      { property: "og:title", content: "Spaces — Vibe Studio" },
      { property: "og:description", content: "Project workspaces for collecting album covers, prompts and ideas." },
    ],
  }),
});

const GENRES = [
  "Lo-fi",
  "Synthwave",
  "Ambient",
  "Cinematic",
  "Pop",
  "Hip-hop",
  "Rock",
  "Jazz",
  "Classical",
  "EDM",
];
const MOODS = ["Chill", "Energetic", "Melancholy", "Uplifting", "Dreamy", "Dark", "Romantic", "Epic"];




function ProjectsPage() {
  const projects = useProjects();
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);


  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.genre.toLowerCase().includes(q) ||
        p.mood.toLowerCase().includes(q)
    );
  }, [projects, query]);

  return (
    <AppLayout>
      <div className="px-6 md:px-10 py-10 max-w-[1180px] mx-auto">
        <PageHeader
          icon={LayoutGrid}
          kicker="Workspace"
          title="Spaces"
          count={projects.length}
          countLabel={projects.length === 1 ? "space" : "spaces"}
          actions={
            <ActionButton variant="primary" trailingIcon={<Plus className="size-3.5" strokeWidth={2.25} />} onClick={() => setCreating(true)}>
              New space
            </ActionButton>
          }
          toolbar={
            <Toolbar
              segments={
                <SegmentedControl
                  value="mine"
                  onChange={() => {}}
                  items={[
                    { value: "mine", label: "My spaces" },
                  ]}
                />
              }
              search={
                <SearchInput
                  value={query}
                  onChange={setQuery}
                  placeholder="Search spaces…"
                />
              }
            />
          }
        />

        {filtered.length === 0 ? (
          <EmptyState
            illustration={<EmptyIllustration variant="cube" size={140} />}
            title={query ? "No matching spaces" : "No spaces yet"}
            description={
              query
                ? "Try a different keyword, or start a new space."
                : "Create your first space to collect album covers, prompts, and ideas."
            }
            action={
              <ActionButton variant="secondary" leadingIcon={<Plus className="size-4" />} onClick={() => setCreating(true)}>
                New space
              </ActionButton>
            }
          />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {filtered.map((p) => (
              <ProjectCard
                key={p.id}
                project={p}
                onEdit={() => setEditing(p)}
                onDelete={async () => {
                  const ok = await confirmAction({
                    title: `Delete "${p.title}"?`,
                    description: "This space and its settings will be removed.",
                    destructive: true,
                  });
                  if (ok) {
                    projectsStore.remove(p.id);
                    toast.success("Space deleted");
                  }
                }}
              />
            ))}
          </div>
        )}
      </div>

      {(creating || editing) && (
        <ProjectDialog
          initial={editing ?? undefined}
          onClose={() => {
            setCreating(false);
            setEditing(null);
          }}
        />
      )}
    </AppLayout>
  );
}

function ProjectCard({
  project,
  onEdit,
  onDelete,
}: {
  project: Project;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const navigate = useNavigate();
  const open = () => navigate({ to: "/p/$projectId", params: { projectId: project.id } });
  return (
    <div className="flex flex-col gap-3 group">
      <button
        onClick={open}
        className="block text-left rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/20"
      >
        <Cover
          hueA={project.coverHueA}
          hueB={project.coverHueB}
          title={project.title}
          image={project.coverImage}
        />
      </button>
      <div className="flex items-start gap-2">
        <button onClick={open} className="flex-1 min-w-0 text-left">
          <div className="text-sm font-semibold truncate hover:underline">{project.title}</div>
          <div className="text-xs text-muted-foreground truncate">
            {project.genre} · {project.mood} · {formatRelative(project.updatedAt)}
          </div>
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              onClick={(e) => e.stopPropagation()}
              className="size-7 grid place-items-center rounded-md hover:bg-[var(--chip-bg)] opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity"
              aria-label="More"
            >
              <MoreHorizontal className="size-4 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-36">
            <DropdownMenuItem onClick={onEdit}>
              <Pencil className="size-3.5 mr-2" /> Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onDelete} className="text-destructive focus:text-destructive">
              <Trash2 className="size-3.5 mr-2" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {project.description && (
        <div className="text-xs text-muted-foreground line-clamp-2 -mt-1">{project.description}</div>
      )}
    </div>
  );
}

function Cover({
  hueA,
  hueB,
  title,
  image,
}: {
  hueA: number;
  hueB: number;
  title: string;
  image?: string;
}) {
  const bg = `linear-gradient(135deg, oklch(0.78 0.16 ${hueA}), oklch(0.62 0.18 ${hueB}))`;
  return (
    <div
      className="aspect-square rounded-xl relative overflow-hidden ring-1 ring-black/5 shadow-sm"
      style={image ? undefined : { background: bg }}
    >
      {image ? (
        <img src={image} alt={`${title} cover`} loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
      ) : (
        <>
          <div
            className="absolute inset-0 opacity-40 mix-blend-overlay"
            style={{
              background:
                "radial-gradient(circle at 30% 20%, rgba(255,255,255,0.6), transparent 50%), radial-gradient(circle at 75% 80%, rgba(0,0,0,0.3), transparent 55%)",
            }}
          />
          <div
            aria-hidden
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage:
                "radial-gradient(rgba(255,255,255,0.6) 1px, transparent 1px)",
              backgroundSize: "12px 12px",
            }}
          />
          <div className="absolute bottom-2 right-2 size-6 rounded-full bg-white/25 backdrop-blur grid place-items-center">
            <Music2 className="size-3 text-white" />
          </div>
        </>
      )}
    </div>
  );
}

function ProjectDialog({ initial, onClose }: { initial?: Project; onClose: () => void }) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [genre, setGenre] = useState(initial?.genre ?? GENRES[0]);
  const [mood, setMood] = useState(initial?.mood ?? MOODS[0]);
  const [hueA, setHueA] = useState(initial?.coverHueA ?? Math.floor(Math.random() * 360));
  const [hueB, setHueB] = useState(initial?.coverHueB ?? Math.floor(Math.random() * 360));
  const [coverImage, setCoverImage] = useState<string | undefined>(initial?.coverImage);
  const [generating, setGenerating] = useState(false);
  const [coverError, setCoverError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const canSave = title.trim().length > 0;

  function shuffle() {
    setHueA(Math.floor(Math.random() * 360));
    setHueB(Math.floor(Math.random() * 360));
    setCoverImage(undefined);
  }

  async function handleFile(file: File) {
    setCoverError(null);
    if (!file.type.startsWith("image/")) {
      setCoverError("Please upload an image file.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setCoverError("Image is too large (>4MB).");
      return;
    }
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.onerror = () => reject(r.error);
      r.readAsDataURL(file);
    });
    setCoverImage(dataUrl);
  }

  // Fake "AI" generation: paint a stylized gradient cover on a canvas.
  async function fakeGenerate() {
    setCoverError(null);
    setGenerating(true);
    try {
      await new Promise((r) => setTimeout(r, 900)); // simulate latency
      const size = 512;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas not supported");

      const a = Math.floor(Math.random() * 360);
      const b = Math.floor(Math.random() * 360);
      setHueA(a);
      setHueB(b);

      const grad = ctx.createLinearGradient(0, 0, size, size);
      grad.addColorStop(0, `hsl(${a}, 70%, 65%)`);
      grad.addColorStop(1, `hsl(${b}, 70%, 45%)`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);

      // Soft light blobs
      for (let i = 0; i < 6; i++) {
        const x = Math.random() * size;
        const y = Math.random() * size;
        const r = 80 + Math.random() * 160;
        const radial = ctx.createRadialGradient(x, y, 0, x, y, r);
        radial.addColorStop(0, `hsla(${Math.random() * 360}, 80%, 75%, 0.45)`);
        radial.addColorStop(1, "hsla(0, 0%, 0%, 0)");
        ctx.fillStyle = radial;
        ctx.fillRect(0, 0, size, size);
      }

      // Grain
      ctx.globalAlpha = 0.06;
      for (let i = 0; i < 1200; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? "#fff" : "#000";
        ctx.fillRect(Math.random() * size, Math.random() * size, 1, 1);
      }
      ctx.globalAlpha = 1;

      // Title overlay
      const initial = (title.trim().charAt(0) || "♪").toUpperCase();
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.font = "600 220px ui-sans-serif, system-ui, -apple-system";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(initial, size / 2, size / 2 - 10);

      const tag = `${genre} · ${mood}`;
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.font = "500 22px ui-sans-serif, system-ui, -apple-system";
      ctx.fillText(tag, size / 2, size - 32);

      setCoverImage(canvas.toDataURL("image/png"));
    } catch (e) {
      setCoverError(e instanceof Error ? e.message : "Generation failed");
    } finally {
      setGenerating(false);
    }
  }

  function clearImage() {
    setCoverImage(undefined);
  }

  function save() {
    if (!canSave) return;
    if (initial) {
      projectsStore.update(initial.id, {
        title: title.trim(),
        description: description.trim(),
        genre,
        mood,
        coverHueA: hueA,
        coverHueB: hueB,
        coverImage,
      });
    } else {
      projectsStore.create({
        title: title.trim(),
        description: description.trim(),
        genre,
        mood,
        coverHueA: hueA,
        coverHueB: hueB,
        coverImage,
      });
    }
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4 bg-black/40 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-xl bg-background border border-[var(--border-soft)] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--border-soft)]">
          <div>
            <div className="text-base font-semibold">{initial ? "Edit space" : "New space"}</div>
            <div className="text-xs text-muted-foreground">Give your music idea a home.</div>
          </div>
          <button onClick={onClose} className="size-8 grid place-items-center rounded-md hover:bg-[var(--chip-bg)]">
            <X className="size-4" />
          </button>
        </div>

        <div className="grid grid-cols-[200px_1fr] gap-6 p-6">
          <div className="flex flex-col gap-3">
            <div className="relative">
              <Cover hueA={hueA} hueB={hueB} title={title || "♪"} image={coverImage} />
              {generating && (
                <div className="absolute inset-0 rounded-xl grid place-items-center bg-black/40 backdrop-blur-sm text-white text-xs gap-2">
                  <Loader2 className="size-5 animate-spin" />
                  Generating…
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={generating}
                className="flex items-center justify-center gap-1.5 h-9 rounded-lg border border-[var(--border-soft)] text-xs hover:bg-[var(--chip-bg)] disabled:opacity-50"
              >
                <Upload className="size-3.5" /> Upload
              </button>
              <button
                type="button"
                onClick={fakeGenerate}
                disabled={generating}
                className="flex items-center justify-center gap-1.5 h-9 rounded-lg bg-foreground text-background text-xs hover:opacity-90 disabled:opacity-50"
              >
                <Sparkles className="size-3.5" /> Generate
              </button>
            </div>

            <div className="flex items-center justify-between text-[11px]">
              <button
                onClick={shuffle}
                className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
              >
                <Shuffle className="size-3" /> Shuffle
              </button>
              {coverImage && (
                <button
                  onClick={clearImage}
                  className="flex items-center gap-1 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-3" /> Remove
                </button>
              )}
            </div>

            {coverError && (
              <div className="text-[11px] text-destructive">{coverError}</div>
            )}

            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
                e.target.value = "";
              }}
            />
          </div>

          <div className="flex flex-col gap-4">
            <Field label="Title">
              <input
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Midnight Drive"
                className="w-full rounded-lg border border-[var(--border-soft)] bg-background px-3 h-10 text-sm outline-none focus:ring-2 focus:ring-foreground/10"
              />
            </Field>

            <Field label="Description">
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="A moody synthwave EP about late-night highways..."
                className="w-full rounded-lg border border-[var(--border-soft)] bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-foreground/10 resize-none"
              />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Genre">
                <Select value={genre} onChange={setGenre} options={GENRES} />
              </Field>
              <Field label="Mood">
                <Select value={mood} onChange={setMood} options={MOODS} />
              </Field>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-[var(--border-soft)] bg-[var(--chip-bg)]/40">
          <button
            onClick={onClose}
            className="rounded-lg px-4 h-9 text-sm hover:bg-[var(--chip-bg)]"
          >
            Cancel
          </button>
          <button
            onClick={save}
            disabled={!canSave}
            className="flex items-center gap-2 rounded-lg bg-foreground text-background px-4 h-9 text-sm font-medium disabled:opacity-40 hover:opacity-90"
          >
            <Sparkles className="size-3.5" />
            {initial ? "Save changes" : "Create space"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-lg border border-[var(--border-soft)] bg-background px-3 h-10 text-sm outline-none focus:ring-2 focus:ring-foreground/10"
    >
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}
