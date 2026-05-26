import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  Search,
  Home,
  LayoutGrid,
  LayoutTemplate,
  PanelLeft,
  ChevronDown,
  ChevronRight,
  Plus,
  Trash2,
  Pencil,
  Mail,
  Palette,
  Settings,
  LogOut,
  LogIn,
  Music,
  Film,
  MoreHorizontal,
  UserPlus,
} from "lucide-react";
import { chatStore, useConversations } from "@/lib/chat-store";
import { useAuth } from "@/lib/auth-context";
import { SearchDialog } from "@/components/SearchDialog";
import { confirmAction } from "@/lib/confirm";
import { toast } from "sonner";
import { useEffect, useRef, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu";
import { useTheme, type Theme } from "@/hooks/use-theme";
import { Sun, Moon, Monitor } from "lucide-react";
import { VibeLogo } from "@/components/VibeLogo";
import { useSidebarCollapsed } from "@/hooks/use-sidebar-collapsed";

const navItems = [
  { to: "/", label: "Home", icon: Home },
  { to: "/projects", label: "Spaces", icon: LayoutGrid },
  { to: "/music", label: "Songs", icon: Music },
  { to: "/mv", label: "Music Videos", icon: Film },
  { to: "/templates", label: "Templates", icon: LayoutTemplate },
] as const;

export function AppSidebar({ inSheet = false }: { inSheet?: boolean }) {
  const location = useLocation();
  const navigate = useNavigate();
  const conversations = useConversations();
  const { user, loading: authLoading, openAuthDialog, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const [showRecent, setShowRecent] = useState(true);
  const [collapsed, setCollapsed] = useSidebarCollapsed();
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((s) => !s);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const accountEmail = user?.email ?? "Sign in to save your work";
  const accountName = user?.email?.split("@")[0] ?? "Guest";
  const accountInitial = accountName.charAt(0).toUpperCase();
  const recent = user ? conversations.slice(0, 12) : [];

  const handleNewChat = () => {
    if (!user) {
      openAuthDialog("login");
      return;
    }
    const conv = chatStore.create();
    navigate({ to: "/c/$chatId", params: { chatId: conv.id } });
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success("Signed out");
      navigate({ to: "/" });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Sign out failed");
    }
  };

  if (collapsed && !inSheet) {
    return (
      <>
        <aside
          className="hidden md:flex w-14 shrink-0 flex-col items-center border-r border-border bg-[var(--sidebar-bg)] sticky top-0 py-4 gap-1"
          style={{ height: "100dvh" }}
        >
          <button
            onClick={() => setCollapsed(false)}
            className="size-9 grid place-items-center hover:bg-foreground hover:text-background transition-colors duration-100"
            title="Expand"
          >
            <PanelLeft className="size-4" strokeWidth={1.5} />
          </button>
          <button
            onClick={handleNewChat}
            className="size-9 grid place-items-center hover:bg-foreground hover:text-background transition-colors duration-100"
            title="New chat"
          >
            <Plus className="size-4" strokeWidth={1.5} />
          </button>
          <button
            onClick={() => setSearchOpen(true)}
            className="size-9 grid place-items-center hover:bg-foreground hover:text-background transition-colors duration-100"
            title="Search (⌘K)"
          >
            <Search className="size-4" strokeWidth={1.5} />
          </button>
          <div className="h-px w-6 bg-foreground my-2" />
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`size-9 grid place-items-center transition-colors duration-100 ${
                  active
                    ? "bg-foreground text-background"
                    : "hover:bg-foreground hover:text-background"
                }`}
                title={item.label}
              >
                <Icon className="size-4" strokeWidth={1.5} />
              </Link>
            );
          })}
          <div className="flex-1" />
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="size-9 border border-border grid place-items-center font-display text-[12px] font-semibold uppercase hover:bg-foreground hover:text-background transition-colors duration-100"
                  title={accountName}
                >
                  {accountInitial}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="right" align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <div className="font-medium">{accountName}</div>
                  <div className="text-xs text-muted-foreground">{accountEmail}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setCollapsed(false)}>
                  <PanelLeft className="size-4 mr-2" /> Expand sidebar
                </DropdownMenuItem>
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    <Palette className="size-4 mr-2" /> Theme
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    <DropdownMenuRadioGroup
                      value={theme}
                      onValueChange={(v) => setTheme(v as Theme)}
                    >
                      <DropdownMenuRadioItem value="light">
                        <Sun className="size-4 mr-2" /> Light
                      </DropdownMenuRadioItem>
                      <DropdownMenuRadioItem value="dark">
                        <Moon className="size-4 mr-2" /> Dark
                      </DropdownMenuRadioItem>
                      <DropdownMenuRadioItem value="system">
                        <Monitor className="size-4 mr-2" /> System
                      </DropdownMenuRadioItem>
                    </DropdownMenuRadioGroup>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
                <DropdownMenuItem onClick={handleSignOut}>
                  <LogOut className="size-4 mr-2" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <button
              onClick={() => openAuthDialog("login")}
              disabled={authLoading}
              className="size-9 border border-border grid place-items-center hover:bg-foreground hover:text-background disabled:opacity-50 transition-colors duration-100"
              title="Sign in"
            >
              <LogIn className="size-4" strokeWidth={1.5} />
            </button>
          )}
        </aside>
        <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
      </>
    );
  }

  return (
    <aside
      className={`${
        inSheet ? "flex w-full h-full" : "hidden md:flex w-[220px] sticky top-0"
      } shrink-0 flex-col border-r border-border bg-[var(--sidebar-bg)]`}
      style={!inSheet ? { height: "100dvh" } : undefined}
    >
      {/* Top brand row */}
      <div className="flex items-center gap-2 px-3.5 h-12">
        <Link
          to="/"
          className="flex items-center min-w-0 flex-1 group"
          aria-label="Vibe Studio — Home"
        >
          <VibeLogo height={22} />
        </Link>

        <button
          onClick={() => setSearchOpen(true)}
          className="size-7 grid place-items-center rounded-md hover:bg-[var(--chip-bg)] text-muted-foreground hover:text-foreground transition-colors"
          title="Search (⌘K)"
        >
          <Search className="size-3.5" strokeWidth={1.75} />
        </button>
        {!inSheet && (
          <button
            onClick={() => setCollapsed(true)}
            className="size-7 grid place-items-center rounded-md hover:bg-[var(--chip-bg)] text-muted-foreground hover:text-foreground transition-colors"
            title="Collapse"
          >
            <PanelLeft className="size-3.5" strokeWidth={1.75} />
          </button>
        )}
      </div>

      {/* New session — square modern CTA */}
      <div className="px-3 pt-1 pb-2">
        <button
          onClick={handleNewChat}
          className="w-full flex items-center justify-between rounded-md bg-[var(--accent-orange)] text-white pl-3.5 pr-2 h-9 text-[13px] font-medium hover:opacity-90 transition-opacity"
        >
          <span>New session</span>
          <span className="size-6 grid place-items-center rounded-md bg-white/20">
            <Plus className="size-3.5" strokeWidth={2.25} />
          </span>
        </button>
      </div>

      <nav className="px-2 mt-1 flex flex-col gap-px">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = location.pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`relative flex items-center gap-2.5 px-2.5 h-8 rounded-md text-[13px] transition-colors duration-100 ${
                active
                  ? "bg-[var(--chip-bg)] text-foreground font-medium"
                  : "text-muted-foreground hover:text-foreground hover:bg-[var(--chip-bg)] font-normal"
              }`}
            >
              {active && (
                <span className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-full bg-[var(--accent-orange)]" />
              )}
              <Icon className="size-4" strokeWidth={1.75} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Sessions */}
      <div className="px-3 mt-5 flex flex-col flex-1 overflow-hidden">
        <button
          onClick={() => setShowRecent((s) => !s)}
          className="flex items-center justify-between px-1 py-1.5 hover:opacity-70 transition-opacity"
        >
          <span className="text-[10px] text-muted-foreground font-medium tracking-[0.08em] uppercase">
            Sessions
          </span>
          {showRecent ? (
            <ChevronDown className="size-3 text-muted-foreground" />
          ) : (
            <ChevronRight className="size-3 text-muted-foreground" />
          )}
        </button>
        {showRecent && (
          <div className="flex flex-col mt-0.5 overflow-y-auto gap-px">
            {recent.length === 0 ? (
              <button
                onClick={handleNewChat}
                className="text-left px-2 py-2 rounded-md hover:bg-[var(--chip-bg)] transition-colors group"
              >
                <div className="text-[12px] text-muted-foreground">No sessions yet</div>
                <div className="text-[11px] text-[var(--accent-orange)] mt-0.5 group-hover:underline">
                  Start your first session →
                </div>
              </button>
            ) : (
              recent.map((c) => (
                <ChatRow
                  key={c.id}
                  id={c.id}
                  title={c.title}
                  active={location.pathname === `/c/${c.id}`}
                />
              ))
            )}
          </div>
        )}
      </div>

      {/* Bottom: account row */}
      <div className="border-t border-border p-2.5 flex flex-col gap-2">
        {user ? (
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex-1 min-w-0 flex items-center gap-2 px-1.5 py-1 rounded-md text-sm hover:bg-[var(--chip-bg)] transition-colors">
                  <span className="size-7 rounded-full bg-foreground text-background grid place-items-center font-display text-[12px] font-semibold">
                    {accountInitial}
                  </span>
                  <div className="flex-1 min-w-0 text-left leading-tight">
                    <div className="text-[12px] font-medium truncate">{accountName}</div>
                    <div className="text-[11px] text-muted-foreground truncate">{accountEmail}</div>
                  </div>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="start" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <div className="font-medium">{accountName}</div>
                  <div className="text-xs text-muted-foreground">{accountEmail}</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <Mail className="size-4 mr-2" />
                  <span>{accountEmail}</span>
                </DropdownMenuItem>
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    <Palette className="size-4 mr-2" />
                    <span>Theme</span>
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    <DropdownMenuRadioGroup
                      value={theme}
                      onValueChange={(v) => setTheme(v as Theme)}
                    >
                      <DropdownMenuRadioItem value="light">
                        <Sun className="size-4 mr-2" /> Light
                      </DropdownMenuRadioItem>
                      <DropdownMenuRadioItem value="dark">
                        <Moon className="size-4 mr-2" /> Dark
                      </DropdownMenuRadioItem>
                      <DropdownMenuRadioItem value="system">
                        <Monitor className="size-4 mr-2" /> System
                      </DropdownMenuRadioItem>
                    </DropdownMenuRadioGroup>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
                <DropdownMenuItem>
                  <Settings className="size-4 mr-2" />
                  <span>Settings</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut}>
                  <LogOut className="size-4 mr-2" />
                  <span>Sign out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <button
              onClick={() => openAuthDialog("login")}
              disabled={authLoading}
              className="w-full inline-flex items-center justify-center gap-1.5 h-8 rounded-md bg-[var(--accent-orange)] text-white text-[12px] font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              <LogIn className="size-3.5" strokeWidth={1.75} />
              Log in
            </button>
            <button
              onClick={() => openAuthDialog("signup")}
              disabled={authLoading}
              className="w-full inline-flex items-center justify-center gap-1.5 h-8 rounded-md border border-border text-[12px] font-medium hover:bg-[var(--chip-bg)] disabled:opacity-50 transition-colors"
            >
              <UserPlus className="size-3.5" strokeWidth={1.75} />
              Register
            </button>
          </div>
        )}
      </div>
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </aside>
  );
}

function ChatRow({ id, title, active }: { id: string; title: string; active: boolean }) {
  const [renaming, setRenaming] = useState(false);
  const [draft, setDraft] = useState(title);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (renaming) {
      setDraft(title);
      requestAnimationFrame(() => inputRef.current?.select());
    }
  }, [renaming, title]);

  const commit = () => {
    const next = draft.trim();
    if (next && next !== title) {
      chatStore.rename(id, next);
      toast.success("Session renamed");
    }
    setRenaming(false);
  };

  const handleDelete = async () => {
    const ok = await confirmAction({
      title: "Delete this session?",
      description: title,
      destructive: true,
    });
    if (ok) {
      chatStore.remove(id);
      toast.success("Session deleted");
    }
  };

  return (
    <div
      className={`group flex items-center gap-1 pl-2.5 pr-1 h-7 rounded-md text-[12px] transition-colors duration-100 ${
        active
          ? "bg-[var(--chip-bg)] text-foreground font-medium"
          : "text-muted-foreground hover:text-foreground hover:bg-[var(--chip-bg)]"
      }`}
    >
      {renaming ? (
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit();
            else if (e.key === "Escape") setRenaming(false);
          }}
          className="flex-1 min-w-0 bg-background border border-border rounded px-1.5 h-6 text-[12px] focus:outline-none focus:border-foreground/40"
          aria-label="Rename session"
        />
      ) : (
        <Link to="/c/$chatId" params={{ chatId: id }} className="flex-1 truncate min-w-0">
          {title}
        </Link>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            onClick={(e) => e.stopPropagation()}
            className="size-6 grid place-items-center rounded opacity-0 group-hover:opacity-100 hover:bg-background"
            aria-label="More options"
          >
            <MoreHorizontal className="size-3.5 text-muted-foreground" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-40">
          <DropdownMenuItem onClick={() => setRenaming(true)}>
            <Pencil className="size-4 mr-2" />
            Rename
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={handleDelete}
            className="text-destructive focus:text-destructive"
          >
            <Trash2 className="size-4 mr-2" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
