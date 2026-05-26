import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Upload,
  Sparkles,
  Pencil,
  Check,
  X,
  Loader2,
  Trash2,
  PanelRightClose,
  PanelRightOpen,
} from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { ChatView } from "@/components/ChatView";
import {
  chatStore,
  projectsStore,
  useConversation,
  type Project,
} from "@/lib/chat-store";

export const Route = createFileRoute("/p/$projectId")({
  component: ProjectDetailPage,
  head: ({ params }) => ({
    meta: [{ title: `Project — ${params.projectId.slice(0, 6)}` }],
  }),
});

function ProjectDetailPage() {
  const { projectId } = Route.useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | undefined>(() =>
    projectsStore.get(projectId),
  );
  const [panelOpen, setPanelOpen] = useState(true);

  useEffect(() => {
    const refresh = () => setProject(projectsStore.get(projectId));
    refresh();
    window.addEventListener("chat-store-change", refresh);
    return () => window.removeEventListener("chat-store-change", refresh);
  }, [projectId]);

  useEffect(() => {
    if (!project) return;
    if (!project.conversationId || !chatStore.get(project.conversationId)) {
      const conv = chatStore.create(project.title || "Project session");
      projectsStore.update(project.id, { conversationId: conv.id });
    }
  }, [project?.id, project?.conversationId]);

  const conv = useConversation(project?.conversationId);

  if (!project) {
    return (
      <AppLayout>
        <div className="px-10 py-16 max-w-3xl">
          <div className="rounded-xl border border-dashed border-[var(--border-soft)] p-10 text-center">
            <div className="font-medium mb-2">Space not found</div>
            <div className="text-sm text-muted-foreground mb-5">
              It may have been deleted. Try heading back to your spaces.
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-2 rounded-md bg-[var(--accent-orange)] text-white px-4 h-10 text-sm font-medium hover:opacity-90"
            >
              <ArrowLeft className="size-4" /> Back to Spaces
            </Link>
          </div>
        </div>
      </AppLayout>
    );
  }

  const messageCount = conv?.messages.length ?? 0;

  return (
    <AppLayout showPlayer={false}>
      <div className="flex h-[100dvh] min-h-0">
        <section
          className="relative flex-1 min-w-0 overflow-hidden"
          style={panelOpen ? ({ "--app-right-offset": "320px" } as React.CSSProperties) : undefined}
        >
          <div className="absolute top-3 left-3 z-20 flex items-center gap-2">
            <button
              onClick={() => navigate({ to: "/projects" })}
              className="size-8 grid place-items-center rounded-md bg-background/70 backdrop-blur border border-[var(--border-soft)] hover:bg-[var(--chip-bg)] text-muted-foreground hover:text-foreground transition-colors"
              title="All spaces"
              aria-label="Back to spaces"
            >
              <ArrowLeft className="size-4" />
            </button>
            {!panelOpen && (
              <button
                onClick={() => setPanelOpen(true)}
                className="size-8 grid place-items-center rounded-md bg-background/70 backdrop-blur border border-[var(--border-soft)] hover:bg-[var(--chip-bg)] text-muted-foreground hover:text-foreground transition-colors md:inline-grid hidden"
                title="Show details"
                aria-label="Show details"
              >
                <PanelRightOpen className="size-4" />
              </button>
            )}
          </div>

          {project.conversationId ? (
            <ChatView
              key={project.conversationId}
              conversationId={project.conversationId}
              hideStarters
              emptyTopOffset="14vh"
              emptyKicker={`${project.genre} · ${project.mood}`}
              emptyTitle={
                <>
                  {project.title.split(" ").slice(0, -1).join(" ") || project.title}{" "}
                  {project.title.split(" ").length > 1 && (
                    <span className="text-[var(--accent-orange)]">
                      {project.title.split(" ").slice(-1)[0]}
                    </span>
                  )}
                </>
              }
              emptySubtitle={
                project.description ||
                `A ${project.mood.toLowerCase()} ${project.genre.toLowerCase()} space. Start the first prompt to shape its sound.`
              }
            />
          ) : (
            <div className="h-full grid place-items-center text-sm text-muted-foreground">
              Preparing space session…
            </div>
          )}
        </section>

        {panelOpen && (
          <aside className="hidden md:flex w-[320px] flex-shrink-0 border-l border-[var(--border-soft)] bg-background/60 flex-col overflow-y-auto">
            <div className="flex items-center justify-between px-5 pt-4 pb-2">
              <div className="flex items-center gap-2 min-w-0">
                <ProjectAvatar project={project} size={24} />
                <span className="text-xs font-medium truncate">{project.title}</span>
              </div>
              <button
                onClick={() => setPanelOpen(false)}
                className="size-7 grid place-items-center rounded-md hover:bg-[var(--chip-bg)] text-muted-foreground hover:text-foreground"
                title="Hide details"
                aria-label="Hide details"
              >
                <PanelRightClose className="size-4" />
              </button>
            </div>
            <SpaceInfoPanel project={project} messageCount={messageCount} />
          </aside>
        )}
      </div>
    </AppLayout>
  );
}

function ProjectAvatar({ project, size = 28 }: { project: Project; size?: number }) {
  const bg = `linear-gradient(135deg, oklch(0.78 0.16 ${project.coverHueA}), oklch(0.62 0.18 ${project.coverHueB}))`;
  const initial = (project.title.trim().charAt(0) || "♪").toUpperCase();
  return (
    <div
      className="rounded-md overflow-hidden flex-shrink-0 ring-1 ring-black/5 grid place-items-center text-white font-semibold"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.45,
        background: project.coverImage ? undefined : bg,
      }}
    >
      {project.coverImage ? (
        <img src={project.coverImage} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
      ) : (
        initial
      )}
    </div>
  );
}

function SpaceInfoPanel({
  project,
  messageCount,
}: {
  project: Project;
  messageCount: number;
}) {
  return (
    <div className="p-5 space-y-5">
      <div>
        <div className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground mb-2">
          Space
        </div>
        <CoverEditor project={project} />
      </div>

      <div className="space-y-2">
        <div className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
          Title
        </div>
        <TitleEditor project={project} />
      </div>

      <div className="space-y-2">
        <div className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
          Description
        </div>
        <DescriptionEditor project={project} />
      </div>

      <div className="space-y-2">
        <div className="text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
          Tags
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Tag>{project.genre}</Tag>
          <Tag>{project.mood}</Tag>
        </div>
      </div>

      <div className="pt-4 border-t border-[var(--border-soft)] space-y-1.5 text-[11px] text-muted-foreground">
        <div className="flex justify-between">
          <span>Messages</span>
          <span className="text-foreground/80">{messageCount}</span>
        </div>
        <div className="flex justify-between">
          <span>Created</span>
          <span className="text-foreground/80">
            {new Date(project.createdAt).toLocaleDateString()}
          </span>
        </div>
        <div className="flex justify-between">
          <span>Updated</span>
          <span className="text-foreground/80">
            {new Date(project.updatedAt).toLocaleDateString()}
          </span>
        </div>
      </div>
    </div>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="text-[11px] px-2 h-5 inline-flex items-center rounded-full bg-[var(--chip-bg)] text-foreground/80">
      {children}
    </span>
  );
}

function CoverEditor({ project }: { project: Project }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const gradientBg = useMemo(
    () =>
      `linear-gradient(135deg, oklch(0.78 0.16 ${project.coverHueA}), oklch(0.62 0.18 ${project.coverHueB}))`,
    [project.coverHueA, project.coverHueB],
  );
  const initial = (project.title.trim().charAt(0) || "♪").toUpperCase();

  function pickFile() {
    fileRef.current?.click();
  }

  async function handleFile(file: File) {
    setError(null);
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError("Image is too large (>4MB).");
      return;
    }
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result));
      r.onerror = () => reject(r.error);
      r.readAsDataURL(file);
    });
    projectsStore.update(project.id, { coverImage: dataUrl });
  }

  async function generate() {
    setError(null);
    setGenerating(true);
    try {
      const promptParts = [
        project.title,
        project.description,
        project.genre,
        project.mood,
      ]
        .filter(Boolean)
        .join(", ");
      const res = await fetch("/api/generate-cover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: promptParts || "abstract music album cover",
        }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error || "Generation failed");
      projectsStore.update(project.id, { coverImage: data.url });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Generation failed");
    } finally {
      setGenerating(false);
    }
  }

  function clearImage() {
    projectsStore.update(project.id, { coverImage: undefined });
  }

  return (
    <div className="flex gap-3">
      <div
        className="size-20 rounded-xl relative overflow-hidden ring-1 ring-black/5 flex-shrink-0"
        style={project.coverImage ? undefined : { background: gradientBg }}
      >
        {project.coverImage ? (
          <img
            src={project.coverImage}
            alt=""
            className="absolute inset-0 size-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-3xl font-semibold text-white/90">
            {initial}
          </div>
        )}
        {generating && (
          <div className="absolute inset-0 grid place-items-center bg-black/40 text-white">
            <Loader2 className="size-4 animate-spin" />
          </div>
        )}
      </div>

      <div className="flex-1 flex flex-col gap-1.5 min-w-0">
        <button
          onClick={pickFile}
          disabled={generating}
          className="flex items-center justify-center gap-1.5 h-8 rounded-md border border-[var(--border-soft)] text-xs hover:bg-[var(--chip-bg)] disabled:opacity-50"
        >
          <Upload className="size-3.5" /> Upload cover
        </button>
        <button
          onClick={generate}
          disabled={generating}
          className="flex items-center justify-center gap-1.5 h-8 rounded-md bg-foreground text-background text-xs hover:opacity-90 disabled:opacity-50"
        >
          <Sparkles className="size-3.5" /> Generate
        </button>
        {project.coverImage && (
          <button
            onClick={clearImage}
            className="inline-flex items-center justify-center gap-1 text-[11px] text-muted-foreground hover:text-destructive h-6"
          >
            <Trash2 className="size-3" /> Remove
          </button>
        )}
        {error && (
          <div className="text-[11px] text-destructive">{error}</div>
        )}
      </div>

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
  );
}

function TitleEditor({ project }: { project: Project }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(project.title);

  useEffect(() => {
    setValue(project.title);
  }, [project.title]);

  function save() {
    const v = value.trim();
    if (!v) {
      setValue(project.title);
      setEditing(false);
      return;
    }
    if (v !== project.title) {
      projectsStore.update(project.id, { title: v });
      if (project.conversationId) chatStore.rename(project.conversationId, v);
    }
    setEditing(false);
  }

  if (editing) {
    return (
      <div className="flex items-center gap-1.5">
        <input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") save();
            if (e.key === "Escape") {
              setValue(project.title);
              setEditing(false);
            }
          }}
          className="flex-1 rounded-md border border-[var(--border-soft)] bg-background px-2 h-8 text-sm font-medium outline-none focus:ring-2 focus:ring-foreground/10"
        />
        <button
          onClick={save}
          className="size-7 grid place-items-center rounded-md hover:bg-[var(--chip-bg)]"
        >
          <Check className="size-4" />
        </button>
        <button
          onClick={() => {
            setValue(project.title);
            setEditing(false);
          }}
          className="size-7 grid place-items-center rounded-md hover:bg-[var(--chip-bg)]"
        >
          <X className="size-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 group">
      <h2 className="text-sm font-semibold tracking-tight truncate flex-1">
        {project.title}
      </h2>
      <button
        onClick={() => setEditing(true)}
        className="size-6 grid place-items-center rounded-md hover:bg-[var(--chip-bg)] opacity-60 hover:opacity-100"
      >
        <Pencil className="size-3 text-muted-foreground" />
      </button>
    </div>
  );
}

function DescriptionEditor({ project }: { project: Project }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(project.description);

  useEffect(() => {
    setValue(project.description);
  }, [project.description]);

  function save() {
    if (value !== project.description) {
      projectsStore.update(project.id, { description: value });
    }
    setEditing(false);
  }

  if (editing) {
    return (
      <div className="flex flex-col gap-2">
        <textarea
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          rows={3}
          placeholder="Describe the inspiration, style, or story…"
          className="w-full rounded-md border border-[var(--border-soft)] bg-background px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-foreground/10 resize-none"
        />
        <div className="flex items-center gap-2 self-end">
          <button
            onClick={() => {
              setValue(project.description);
              setEditing(false);
            }}
            className="rounded-md px-2.5 h-7 text-xs hover:bg-[var(--chip-bg)]"
          >
            Cancel
          </button>
          <button
            onClick={save}
            className="rounded-md bg-foreground text-background px-2.5 h-7 text-xs hover:opacity-90"
          >
            Save
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={() => setEditing(true)}
      className="text-left text-xs text-muted-foreground hover:text-foreground rounded-md w-full"
    >
      {project.description || (
        <span className="opacity-70">Add a description…</span>
      )}
    </button>
  );
}
