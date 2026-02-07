import { supabase } from "@/integrations/supabase/client";

type PresenceListener = (count: number) => void;

type PresenceState = {
  count: number;
  listeners: Set<PresenceListener>;
  channel: ReturnType<typeof supabase.channel> | null;
  sessionId: string | null;
};

const state: PresenceState = {
  count: 0,
  listeners: new Set(),
  channel: null,
  sessionId: null,
};

function emit(next: number) {
  state.count = next;
  state.listeners.forEach((l) => l(next));
}

function calcCount(): number {
  if (!state.channel) return 0;
  const ps = state.channel.presenceState();
  return Object.values(ps).reduce((sum, entries) => sum + entries.length, 0);
}

async function ensureChannel(sessionId: string) {
  if (state.channel && state.sessionId === sessionId) return;

  // Close previous channel if session changes
  if (state.channel) {
    try {
      await state.channel.unsubscribe();
    } catch {
      // ignore
    }
    state.channel = null;
  }

  state.sessionId = sessionId;

  const ch = supabase.channel("site_online", {
    config: {
      presence: { key: sessionId },
    },
  });

  ch.on("presence", { event: "sync" }, () => emit(calcCount()))
    .on("presence", { event: "join" }, () => emit(calcCount()))
    .on("presence", { event: "leave" }, () => emit(calcCount()));

  state.channel = ch;

  const status = await ch.subscribe(async (s) => {
    if (s !== "SUBSCRIBED") return;
    // Initial track once subscribed
    await ch.track({ online_at: new Date().toISOString() });
    emit(calcCount());
  });

  // If subscribe returns instantly with error-like string, still safe to continue.
  void status;
}

export const sitePresence = {
  getCount() {
    return state.count;
  },
  subscribe(listener: PresenceListener) {
    state.listeners.add(listener);
    return () => state.listeners.delete(listener);
  },
  async start(sessionId: string) {
    await ensureChannel(sessionId);
  },
  async heartbeat(extra?: Record<string, unknown>) {
    if (!state.channel) return;
    try {
      await state.channel.track({ online_at: new Date().toISOString(), ...(extra ?? {}) });
      emit(calcCount());
    } catch (e) {
      console.warn("presence track failed", e);
    }
  },
};
