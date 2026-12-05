import { VoteOptionKey } from '../data/battleQuestions';

export interface BattleSessionState {
  sessionId: string;
  waveIndex: number;
  roundNonce: number;
  questionText: string;
  options: Record<VoteOptionKey, string>;
  status: 'open' | 'resolved';
  counts: Record<VoteOptionKey, number>;
  total: number;
  percentages: Record<VoteOptionKey, number>;
  updatedAt: number;
}

const STORAGE_PREFIX = 'pm_battle_session_v1_';
const CHANNEL_NAME = 'pm_battle_live_channel_v1';

function getBroadcastChannel(): BroadcastChannel | null {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') {
    return null;
  }
  try {
    return new BroadcastChannel(CHANNEL_NAME);
  } catch {
    return null;
  }
}

export function computeVotePercentages(counts: Record<VoteOptionKey, number>): {
  total: number;
  percentages: Record<VoteOptionKey, number>;
} {
  const total = counts.A + counts.B + counts.C;
  if (total <= 0) {
    return { total: 0, percentages: { A: 0, B: 0, C: 0 } };
  }
  const pctA = Math.round((counts.A / total) * 100);
  const pctB = Math.round((counts.B / total) * 100);
  const pctC = Math.max(0, 100 - pctA - pctB);
  return {
    total,
    percentages: { A: pctA, B: pctB, C: pctC },
  };
}

function readLocalSession(sessionId: string): BattleSessionState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}${sessionId}`);
    if (!raw) return null;
    return JSON.parse(raw) as BattleSessionState;
  } catch {
    return null;
  }
}

function writeLocalSession(state: BattleSessionState) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}${state.sessionId}`, JSON.stringify(state));
    const ch = getBroadcastChannel();
    ch?.postMessage({ type: 'session-update', state });
    ch?.close();
  } catch {
    // Ignore storage quota errors
  }
}

export function generateSessionCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'PM';
  for (let i = 0; i < 4; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export function getOrCreateVoterId(): string {
  if (typeof window === 'undefined') return `v_${Math.random().toString(36).slice(2, 10)}`;
  const key = 'pm_battle_voter_id';
  let id = window.localStorage.getItem(key);
  if (!id) {
    id = `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    window.localStorage.setItem(key, id);
  }
  return id;
}

export async function syncPresenterWave(params: {
  sessionId: string;
  waveIndex: number;
  roundNonce: number;
  questionText: string;
  options: Record<VoteOptionKey, string>;
  status: 'open' | 'resolved';
  resetCounts?: boolean;
}): Promise<BattleSessionState> {
  const existing = readLocalSession(params.sessionId);
  const counts: Record<VoteOptionKey, number> =
    params.resetCounts || !existing || existing.waveIndex !== params.waveIndex || existing.roundNonce !== params.roundNonce
      ? { A: 0, B: 0, C: 0 }
      : existing.counts;

  const { total, percentages } = computeVotePercentages(counts);
  const localFallback: BattleSessionState = {
    sessionId: params.sessionId,
    waveIndex: params.waveIndex,
    roundNonce: params.roundNonce,
    questionText: params.questionText,
    options: params.options,
    status: params.status,
    counts,
    total,
    percentages,
    updatedAt: Date.now(),
  };

  writeLocalSession(localFallback);

  try {
    const res = await fetch('/api/battle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'sync-presenter',
        ...params,
      }),
    });
    if (res.ok) {
      const serverState = (await res.json()) as BattleSessionState;
      writeLocalSession(serverState);
      return serverState;
    }
  } catch {
    // Offline fallback stays active seamlessly
  }

  return localFallback;
}

export async function fetchBattleSession(sessionId: string): Promise<BattleSessionState | null> {
  try {
    const res = await fetch(`/api/battle?sessionId=${encodeURIComponent(sessionId)}`, {
      cache: 'no-store',
    });
    if (res.ok) {
      const data = (await res.json()) as BattleSessionState;
      if (data && data.sessionId) {
        writeLocalSession(data);
        return data;
      }
    }
  } catch {
    // Fallback to local storage / BroadcastChannel
  }
  return readLocalSession(sessionId);
}

export async function castAudienceVote(params: {
  sessionId: string;
  waveIndex: number;
  roundNonce: number;
  choice: VoteOptionKey;
  voterId: string;
}): Promise<BattleSessionState | null> {
  // Update local fallback first for same-device multi-tab instant UX
  const existing = readLocalSession(params.sessionId);
  if (existing && existing.waveIndex === params.waveIndex && existing.status === 'open') {
    const voterKey = `${STORAGE_PREFIX}voter_${params.sessionId}_${params.waveIndex}_${params.roundNonce}`;
    const prevChoice = window.localStorage.getItem(voterKey) as VoteOptionKey | null;
    const nextCounts = { ...existing.counts };
    if (prevChoice && nextCounts[prevChoice] > 0) {
      nextCounts[prevChoice] -= 1;
    }
    nextCounts[params.choice] += 1;
    window.localStorage.setItem(voterKey, params.choice);
    const { total, percentages } = computeVotePercentages(nextCounts);
    writeLocalSession({
      ...existing,
      counts: nextCounts,
      total,
      percentages,
      updatedAt: Date.now(),
    });
  }

  try {
    const res = await fetch('/api/battle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'cast-vote',
        ...params,
      }),
    });
    if (res.ok) {
      const serverState = (await res.json()) as BattleSessionState;
      writeLocalSession(serverState);
      return serverState;
    }
  } catch {
    // Keep local state if offline
  }

  return readLocalSession(params.sessionId);
}

export function subscribeLocalBattleUpdates(
  sessionId: string,
  onUpdate: (state: BattleSessionState) => void
): () => void {
  const ch = getBroadcastChannel();
  const handleMessage = (ev: MessageEvent) => {
    if (ev.data?.type === 'session-update' && ev.data?.state?.sessionId === sessionId) {
      onUpdate(ev.data.state as BattleSessionState);
    }
  };
  ch?.addEventListener('message', handleMessage);

  const handleStorage = (ev: StorageEvent) => {
    if (ev.key === `${STORAGE_PREFIX}${sessionId}` && ev.newValue) {
      try {
        onUpdate(JSON.parse(ev.newValue) as BattleSessionState);
      } catch {
        // Ignore malformed
      }
    }
  };
  window.addEventListener('storage', handleStorage);

  return () => {
    ch?.removeEventListener('message', handleMessage);
    ch?.close();
    window.removeEventListener('storage', handleStorage);
  };
}
