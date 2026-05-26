// Command-style search dialog for searching across conversations.
// Searches conversation titles and message contents.

import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Search, Plus, Clock, FolderOpen, MessageSquare, X } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { chatStore, useConversations } from "@/lib/chat-store";

interface SearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function formatRelative(ts: number): string {
  const diff = Date.now() - ts;
  const h = Math.floor(diff / 3_600_000);
  if (h < 1) return "just now";
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

export function SearchDialog({ open, onOpenChange }: SearchDialogProps) {
  const [query, setQuery] = useState("");
  const conversations = useConversations();
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return conversations.slice(0, 20).map((c) => ({ conv: c, snippet: "" }));
    return conversations
      .map((c) => {
        const titleHit = c.title.toLowerCase().includes(q);
        const msgHit = c.messages.find((m) => m.content.toLowerCase().includes(q));
        if (!titleHit && !msgHit) return null;
        return { conv: c, snippet: msgHit?.content ?? "" };
      })
      .filter((x): x is { conv: (typeof conversations)[number]; snippet: string } => x !== null)
      .slice(0, 30);
  }, [query, conversations]);

  const handleNewChat = () => {
    const conv = chatStore.create();
    onOpenChange(false);
    navigate({ to: "/c/$chatId", params: { chatId: conv.id } });
  };

  const go = (to: string) => {
    onOpenChange(false);
    navigate({ to });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="p-0 gap-0 overflow-hidden max-w-xl top-[20%] translate-y-0 rounded-xl border border-[var(--border-soft)] shadow-2xl [&>button.absolute]:hidden"
      >
        {/* Search input */}
        <div className="flex items-center gap-2 px-4 h-12 border-b border-[var(--border-soft)]">
          <Search className="size-4 text-muted-foreground shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search all sessions…"
            className="flex-1 bg-transparent outline-none text-sm placeholder:text-muted-foreground"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="size-6 grid place-items-center rounded hover:bg-[var(--chip-bg)]"
            >
              <X className="size-3.5 text-muted-foreground" />
            </button>
          )}
        </div>

        <div className="max-h-[60vh] overflow-y-auto py-2">
          {/* Quick actions — only when no query */}
          {!query && (
            <div className="px-2">
              <button
                onClick={handleNewChat}
                className="w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-[var(--chip-bg)] text-left"
              >
                <Plus className="size-4 text-muted-foreground" />
                <span>New session</span>
              </button>
              <button
                onClick={() => go("/")}
                className="w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-[var(--chip-bg)] text-left"
              >
                <Clock className="size-4 text-muted-foreground" />
                <span>All recent sessions</span>
              </button>
              <button
                onClick={() => go("/projects")}
                className="w-full flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-[var(--chip-bg)] text-left"
              >
                <FolderOpen className="size-4 text-muted-foreground" />
                <span>Spaces</span>
              </button>
            </div>
          )}

          {/* Conversation results */}
          <div className="px-2 mt-2">
            <div className="px-3 py-1.5 text-xs font-medium text-muted-foreground">
              {query ? `Results · ${results.length}` : "Recent sessions"}
            </div>
            {results.length === 0 ? (
              <div className="px-3 py-6 text-center text-sm text-muted-foreground">
                No matching sessions
              </div>
            ) : (
              results.map(({ conv, snippet }) => (
                <Link
                  key={conv.id}
                  to="/c/$chatId"
                  params={{ chatId: conv.id }}
                  onClick={() => onOpenChange(false)}
                  className="flex items-start gap-3 rounded-lg px-3 py-2 text-sm hover:bg-[var(--chip-bg)]"
                >
                  <MessageSquare className="size-4 text-muted-foreground shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate flex-1">
                        {highlight(conv.title, query)}
                      </span>
                      <span className="text-xs text-muted-foreground shrink-0">
                        {formatRelative(conv.updatedAt)}
                      </span>
                    </div>
                    {snippet && (
                      <div className="text-xs text-muted-foreground truncate mt-0.5">
                        {highlight(snippet, query)}
                      </div>
                    )}
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Footer hint */}
        <div className="border-t border-[var(--border-soft)] px-4 py-2 text-xs text-muted-foreground flex items-center justify-between">
          <span>Search across titles and message content</span>
          <span className="flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-[var(--chip-bg)] font-mono text-[10px]">
              Esc
            </kbd>
            Close
          </span>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function highlight(text: string, query: string) {
  const q = query.trim();
  if (!q) return text;
  const idx = text.toLowerCase().indexOf(q.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-[var(--chip-bg)] text-foreground font-medium rounded px-0.5">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}
