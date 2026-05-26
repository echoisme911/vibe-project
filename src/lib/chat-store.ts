// Local storage-based chat data layer for the music chat app.
// Holds conversations, messages, favorites, MVs, and user profile.
//
// =============================================================================
// TODO — BACKEND INTEGRATION
// -----------------------------------------------------------------------------
// All read/write helpers below currently persist to window.localStorage. When
// wiring up the real backend, replace these with calls to TanStack Start
// server functions (`createServerFn`) that hit the database. The interface
// shapes (`MusicTrack`, `MusicVideo`, `Conversation`, `Message`, `Project`,
// `UserProfile`) are intentionally close to the expected API payload so that
// only the storage layer needs to change.
//
// Suggested endpoints (all authenticated; user scope inferred from session):
//   GET    /api/conversations                  -> Conversation[]
//   POST   /api/conversations                  -> Conversation
//   PATCH  /api/conversations/:id              -> Conversation (rename, favorite)
//   DELETE /api/conversations/:id
//   POST   /api/conversations/:id/messages     -> Message (server streams reply)
//   GET    /api/tracks                         -> MusicTrack[]
//   PATCH  /api/tracks/:id                     -> MusicTrack (like)
//   DELETE /api/tracks/:id
//   GET    /api/mvs                            -> MusicVideo[]
//   PATCH  /api/mvs/:id                        -> MusicVideo (like)
//   DELETE /api/mvs/:id
//   GET    /api/projects                       -> Project[]
//   POST/PATCH/DELETE /api/projects/:id
//   GET    /api/me                             -> UserProfile
//
// Each list query should be cached via TanStack Query; mutations should
// invalidate the related queryKey. Loading / error states are already wired
// into the UI (skeletons + EmptyState components) — just swap the source.
// =============================================================================



export type Role = "user" | "assistant";

export interface MusicTrack {
  id: string;
  title: string;
  prompt: string;
  durationSec: number;
  bpm: number;
  key: string;
  genre: string;
  liked?: boolean;
  createdAt: number;
}

export interface MusicVideo {
  id: string;
  title: string;
  prompt: string;
  durationSec: number;
  style: string;
  scene: string;
  // Hue 0-360 used to render a colored gradient cover (mock thumbnail).
  hue: number;
  liked?: boolean;
  createdAt: number;
}

export interface MessageAttachment {
  name: string;
  // "audio" | "video"
  kind: "audio" | "video";
  mimeType: string;
  sizeBytes: number;
  durationSec?: number;
  // Object URL for in-session playback (not persisted across reloads).
  url?: string;
}

export interface Message {
  id: string;
  role: Role;
  content: string;
  createdAt: number;
  track?: MusicTrack;
  mv?: MusicVideo;
  attachment?: MessageAttachment;
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: Message[];
  favorite?: boolean;
}

export interface UserProfile {
  name: string;
  email: string;
  balance: number;
  theme: "light" | "dark";
  language: "zh" | "en";
}

const CONV_KEY = "v0music.conversations";
const USER_KEY = "v0music.user";
const TRACKS_KEY = "v0music.tracks";
const MVS_KEY = "v0music.mvs";
const PROJECTS_KEY = "v0music.projects";

export interface Project {
  id: string;
  title: string;
  description: string;
  // Pair of hues used to render a gradient cover (fallback when no image).
  coverHueA: number;
  coverHueB: number;
  // Optional cover image (data URL or remote URL). When set, replaces the gradient.
  coverImage?: string;
  genre: string;
  mood: string;
  // Linked conversation that powers this project's chat workspace.
  conversationId?: string;
  createdAt: number;
  updatedAt: number;
}

const isBrowser = typeof window !== "undefined";

function read<T>(key: string, fallback: T): T {
  if (!isBrowser) return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  if (!isBrowser) return;
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent("chat-store-change"));
}

export const chatStore = {
  list(): Conversation[] {
    return read<Conversation[]>(CONV_KEY, []).sort((a, b) => b.updatedAt - a.updatedAt);
  },
  get(id: string): Conversation | undefined {
    return this.list().find((c) => c.id === id);
  },
  create(initialTitle = "New session"): Conversation {
    const conv: Conversation = {
      id: crypto.randomUUID(),
      title: initialTitle,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messages: [],
      favorite: false,
    };
    const all = read<Conversation[]>(CONV_KEY, []);
    all.unshift(conv);
    write(CONV_KEY, all);
    return conv;
  },
  update(id: string, patch: Partial<Conversation>) {
    const all = read<Conversation[]>(CONV_KEY, []);
    const idx = all.findIndex((c) => c.id === id);
    if (idx === -1) return;
    all[idx] = { ...all[idx], ...patch, updatedAt: Date.now() };
    write(CONV_KEY, all);
  },
  remove(id: string) {
    const all = read<Conversation[]>(CONV_KEY, []).filter((c) => c.id !== id);
    write(CONV_KEY, all);
  },
  toggleFavorite(id: string) {
    const conv = this.get(id);
    if (!conv) return;
    this.update(id, { favorite: !conv.favorite });
  },
  appendMessage(id: string, message: Message) {
    const conv = this.get(id);
    if (!conv) return;
    const messages = [...conv.messages, message];
    let title = conv.title;
    if (conv.messages.length === 0 && message.role === "user") {
      title = message.content.slice(0, 24) || "New session";
    }
    this.update(id, { messages, title });
  },
  rename(id: string, title: string) {
    this.update(id, { title });
  },
};

// ===== Tracks library =====
export const tracksStore = {
  list(): MusicTrack[] {
    return read<MusicTrack[]>(TRACKS_KEY, []).sort((a, b) => b.createdAt - a.createdAt);
  },
  add(track: MusicTrack) {
    const all = read<MusicTrack[]>(TRACKS_KEY, []);
    if (all.some((t) => t.id === track.id)) return;
    all.unshift(track);
    write(TRACKS_KEY, all);
  },
  toggleLike(id: string) {
    const all = read<MusicTrack[]>(TRACKS_KEY, []);
    const idx = all.findIndex((t) => t.id === id);
    if (idx === -1) return;
    all[idx] = { ...all[idx], liked: !all[idx].liked };
    write(TRACKS_KEY, all);
    // Also sync the liked flag wherever this track is embedded in a message.
    const convs = read<Conversation[]>(CONV_KEY, []);
    let dirty = false;
    for (const c of convs) {
      for (const m of c.messages) {
        if (m.track?.id === id) {
          m.track.liked = all[idx].liked;
          dirty = true;
        }
      }
    }
    if (dirty) write(CONV_KEY, convs);
  },
  remove(id: string) {
    const all = read<MusicTrack[]>(TRACKS_KEY, []).filter((t) => t.id !== id);
    write(TRACKS_KEY, all);
  },
};

// ===== MV library =====
export const mvStore = {
  list(): MusicVideo[] {
    return read<MusicVideo[]>(MVS_KEY, []).sort((a, b) => b.createdAt - a.createdAt);
  },
  add(mv: MusicVideo) {
    const all = read<MusicVideo[]>(MVS_KEY, []);
    if (all.some((m) => m.id === mv.id)) return;
    all.unshift(mv);
    write(MVS_KEY, all);
  },
  toggleLike(id: string) {
    const all = read<MusicVideo[]>(MVS_KEY, []);
    const idx = all.findIndex((m) => m.id === id);
    if (idx === -1) return;
    all[idx] = { ...all[idx], liked: !all[idx].liked };
    write(MVS_KEY, all);
    const convs = read<Conversation[]>(CONV_KEY, []);
    let dirty = false;
    for (const c of convs) {
      for (const m of c.messages) {
        if (m.mv?.id === id) {
          m.mv.liked = all[idx].liked;
          dirty = true;
        }
      }
    }
    if (dirty) write(CONV_KEY, convs);
  },
  remove(id: string) {
    const all = read<MusicVideo[]>(MVS_KEY, []).filter((m) => m.id !== id);
    write(MVS_KEY, all);
  },
};

// ===== Projects =====
export const projectsStore = {
  list(): Project[] {
    return read<Project[]>(PROJECTS_KEY, []).sort((a, b) => b.updatedAt - a.updatedAt);
  },
  get(id: string): Project | undefined {
    return this.list().find((p) => p.id === id);
  },
  create(input: Omit<Project, "id" | "createdAt" | "updatedAt">): Project {
    const project: Project = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    const all = read<Project[]>(PROJECTS_KEY, []);
    all.unshift(project);
    write(PROJECTS_KEY, all);
    return project;
  },
  update(id: string, patch: Partial<Project>) {
    const all = read<Project[]>(PROJECTS_KEY, []);
    const idx = all.findIndex((p) => p.id === id);
    if (idx === -1) return;
    all[idx] = { ...all[idx], ...patch, updatedAt: Date.now() };
    write(PROJECTS_KEY, all);
  },
  remove(id: string) {
    const all = read<Project[]>(PROJECTS_KEY, []).filter((p) => p.id !== id);
    write(PROJECTS_KEY, all);
  },
};

const defaultUser: UserProfile = {
  name: "Local user",
  email: "you@example.com",
  balance: 1.7,
  theme: "light",
  language: "en",
};

export const userStore = {
  get(): UserProfile {
    return read<UserProfile>(USER_KEY, defaultUser);
  },
  set(patch: Partial<UserProfile>) {
    const next = { ...this.get(), ...patch };
    write(USER_KEY, next);
  },
};

// React hook to subscribe to store changes
import { useEffect, useState } from "react";

export function useConversations() {
  const [list, setList] = useState<Conversation[]>([]);
  useEffect(() => {
    const refresh = () => setList(chatStore.list());
    refresh();
    window.addEventListener("chat-store-change", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("chat-store-change", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  return list;
}

export function useConversation(id: string | undefined) {
  const [conv, setConv] = useState<Conversation | undefined>(undefined);
  useEffect(() => {
    if (!id) {
      setConv(undefined);
      return;
    }
    const refresh = () => setConv(chatStore.get(id));
    refresh();
    window.addEventListener("chat-store-change", refresh);
    return () => window.removeEventListener("chat-store-change", refresh);
  }, [id]);
  return conv;
}

export function useUser() {
  const [user, setUser] = useState<UserProfile>(defaultUser);
  useEffect(() => {
    const refresh = () => setUser(userStore.get());
    refresh();
    window.addEventListener("chat-store-change", refresh);
    return () => window.removeEventListener("chat-store-change", refresh);
  }, []);
  return user;
}

export function useTracks() {
  const [list, setList] = useState<MusicTrack[]>([]);
  useEffect(() => {
    const refresh = () => setList(tracksStore.list());
    refresh();
    window.addEventListener("chat-store-change", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("chat-store-change", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  return list;
}

export function useMVs() {
  const [list, setList] = useState<MusicVideo[]>([]);
  useEffect(() => {
    const refresh = () => setList(mvStore.list());
    refresh();
    window.addEventListener("chat-store-change", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("chat-store-change", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  return list;
}

export function useProjects() {
  const [list, setList] = useState<Project[]>([]);
  useEffect(() => {
    const refresh = () => setList(projectsStore.list());
    refresh();
    window.addEventListener("chat-store-change", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("chat-store-change", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  return list;
}
