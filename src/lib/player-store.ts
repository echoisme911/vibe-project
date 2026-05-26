// Global mini-player store. Survives route changes; one track plays at a time.
import { useEffect, useState } from "react";
import type { MusicTrack } from "./chat-store";

interface PlayerState {
  track: MusicTrack | null;
  playing: boolean;
  // 0..1 progress within the current track.
  progress: number;
}

const isBrowser = typeof window !== "undefined";

const state: PlayerState = {
  track: null,
  playing: false,
  progress: 0,
};

const listeners = new Set<() => void>();
let tickerId: ReturnType<typeof setInterval> | null = null;
let tickerStart = 0; // wall-clock ms when current play segment started

function notify() {
  for (const fn of listeners) fn();
}

function ensureTicker() {
  if (!isBrowser) return;
  if (tickerId) return;
  tickerStart = Date.now() - state.progress * (state.track?.durationSec ?? 1) * 1000;
  tickerId = setInterval(() => {
    if (!state.track || !state.playing) return;
    const elapsed = (Date.now() - tickerStart) / 1000;
    const p = Math.min(elapsed / state.track.durationSec, 1);
    state.progress = p;
    if (p >= 1) {
      state.playing = false;
      state.progress = 0;
      stopTicker();
    }
    notify();
  }, 100);
}

function stopTicker() {
  if (tickerId) {
    clearInterval(tickerId);
    tickerId = null;
  }
}

export const player = {
  get(): PlayerState {
    return state;
  },
  play(track: MusicTrack) {
    if (state.track?.id !== track.id) {
      state.track = track;
      state.progress = 0;
    }
    state.playing = true;
    tickerStart = Date.now() - state.progress * track.durationSec * 1000;
    ensureTicker();
    notify();
  },
  toggle(track: MusicTrack) {
    if (state.track?.id === track.id) {
      state.playing = !state.playing;
      if (state.playing) {
        tickerStart = Date.now() - state.progress * track.durationSec * 1000;
        ensureTicker();
      } else {
        stopTicker();
      }
      notify();
    } else {
      this.play(track);
    }
  },
  pause() {
    state.playing = false;
    stopTicker();
    notify();
  },
  resume() {
    if (!state.track) return;
    state.playing = true;
    tickerStart = Date.now() - state.progress * state.track.durationSec * 1000;
    ensureTicker();
    notify();
  },
  stop() {
    state.track = null;
    state.playing = false;
    state.progress = 0;
    stopTicker();
    notify();
  },
  seek(p: number) {
    if (!state.track) return;
    state.progress = Math.max(0, Math.min(1, p));
    tickerStart = Date.now() - state.progress * state.track.durationSec * 1000;
    notify();
  },
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};

export function usePlayer() {
  const [snapshot, setSnapshot] = useState<PlayerState>(state);
  useEffect(() => {
    const unsub = player.subscribe(() => {
      // shallow clone so React detects change
      setSnapshot({ ...state });
    });
    return () => {
      unsub();
    };
  }, []);
  return snapshot;
}
