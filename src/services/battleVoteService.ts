import { BATTLE_QUESTIONS, VoteOptionKey } from '../data/battleQuestions';
import { resolveWaveBattleState } from '../utils/presentationHelpers';

export type BattlePhase = 'lobby' | 'voting' | 'resolving' | 'finished';

export const PRESENTER_PIN = '5273';
export const WAVE_DURATION_MS = 10_000;
export const RESOLVE_DURATION_MS = 4_000;
export const KNIGHT_MAX_HP = 100;
export const ZOMBIE_MAX_HP = 100;

export interface WaveResolutionSnapshot {
  waveIndex: number;
  attacker: 'knight' | 'zombie';
  struckTarget: 'knight' | 'zombie';
  damage: number;
  correctPercentage: number;
  isCritical: boolean;
  isFinishingBlow: boolean;
  counts: Record<VoteOptionKey, number>;
  percentages: Record<VoteOptionKey, number>;
  totalVotes: number;
}

export interface BattleHistoryItem {
  waveId: number;
  attacker: 'knight' | 'zombie';
  damage: number;
  correctPercentage: number;
  isFinishingBlow: boolean;
}

export interface UnifiedBattleState {
  roundId: number;
  phase: BattlePhase;
  waveIndex: number;
  waveStartTimestamp: number | null;
  resolveStartedAt: number | null;
  waveDurationMs: number;
  resolveDurationMs: number;
  knightHp: number;
  zombieHp: number;
  counts: Record<VoteOptionKey, number>;
  totalVotes: number;
  percentages: Record<VoteOptionKey, number>;
  lastResolution: WaveResolutionSnapshot | null;
  history: BattleHistoryItem[];
  serverTime: number;
  updatedAt: number;
}

const CHANNEL_NAME = 'pm_unified_battle_v3';
const FIREBASE_DB_URL = (import.meta as any).env?.VITE_FIREBASE_DATABASE_URL as string | undefined;

/**
 * Generates a per-browser-tab unique voterId stored in sessionStorage
 * so 35+ simultaneous voters write to independent paths without collisions.
 */
export function getOrCreateSessionVoterId(): string {
  if (typeof window === 'undefined') {
    return `v_${Math.random().toString(36).slice(2, 10)}`;
  }
  const key = 'pm_battle_session_voter_id';
  try {
    let id = window.sessionStorage.getItem(key);
    if (!id) {
      const rand =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID().replace(/-/g, '').slice(0, 14)
          : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      id = `v_${rand}`;
      window.sessionStorage.setItem(key, id);
    }
    return id;
  } catch {
    return `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }
}

export function getSavedPresenterUnlocked(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem('pm_battle_presenter_unlocked') === PRESENTER_PIN;
  } catch {
    return false;
  }
}

export function savePresenterUnlocked(unlocked: boolean) {
  if (typeof window === 'undefined') return;
  try {
    if (unlocked) {
      window.sessionStorage.setItem('pm_battle_presenter_unlocked', PRESENTER_PIN);
    } else {
      window.sessionStorage.removeItem('pm_battle_presenter_unlocked');
    }
  } catch {
    // Ignore storage restriction
  }
}

export function computeTallyFromVoterMap(
  voterMap: Record<string, VoteOptionKey>
): {
  counts: Record<VoteOptionKey, number>;
  totalVotes: number;
  percentages: Record<VoteOptionKey, number>;
} {
  const counts: Record<VoteOptionKey, number> = { A: 0, B: 0, C: 0 };
  for (const choice of Object.values(voterMap)) {
    if (choice === 'A' || choice === 'B' || choice === 'C') {
      counts[choice] += 1;
    }
  }
  const totalVotes = counts.A + counts.B + counts.C;
  const pctA = totalVotes > 0 ? Math.round((counts.A / totalVotes) * 100) : 0;
  const pctB = totalVotes > 0 ? Math.round((counts.B / totalVotes) * 100) : 0;
  const pctC = totalVotes > 0 ? Math.max(0, 100 - pctA - pctB) : 0;
  return {
    counts,
    totalVotes,
    percentages: { A: pctA, B: pctB, C: pctC },
  };
}

export function createLocalInitialState(roundId = 1): UnifiedBattleState {
  const now = Date.now();
  return {
    roundId,
    phase: 'lobby',
    waveIndex: 0,
    waveStartTimestamp: null,
    resolveStartedAt: null,
    waveDurationMs: WAVE_DURATION_MS,
    resolveDurationMs: RESOLVE_DURATION_MS,
    knightHp: KNIGHT_MAX_HP,
    zombieHp: ZOMBIE_MAX_HP,
    counts: { A: 0, B: 0, C: 0 },
    totalVotes: 0,
    percentages: { A: 0, B: 0, C: 0 },
    lastResolution: null,
    history: [],
    serverTime: now,
    updatedAt: now,
  };
}

export function resolveWaveLocally(
  prev: UnifiedBattleState,
  localChoice: VoteOptionKey | null,
  now: number
): UnifiedBattleState {
  const question = BATTLE_QUESTIONS[prev.waveIndex] || BATTLE_QUESTIONS[0];
  const voterMap: Record<string, VoteOptionKey> = localChoice ? { local: localChoice } : {};
  const { counts, totalVotes, percentages } = computeTallyFromVoterMap(voterMap);
  const correctPct = localChoice === question.correctOption ? 100 : 0;

  const isFinalWave = prev.waveIndex >= BATTLE_QUESTIONS.length - 1;
  const resolved = resolveWaveBattleState({
    knightHp: prev.knightHp,
    zombieHp: prev.zombieHp,
    correctPercentage: correctPct,
    isFinalWave,
  });

  const struckTarget: 'knight' | 'zombie' =
    resolved.isFinishingBlow && resolved.finisherLoser
      ? resolved.finisherLoser
      : resolved.outcome.attacker === 'knight'
      ? 'zombie'
      : 'knight';

  const finalAttacker: 'knight' | 'zombie' = struckTarget === 'zombie' ? 'knight' : 'zombie';

  return {
    ...prev,
    phase: 'resolving',
    resolveStartedAt: now,
    knightHp: resolved.nextKnightHp,
    zombieHp: resolved.nextZombieHp,
    counts,
    totalVotes,
    percentages,
    lastResolution: {
      waveIndex: prev.waveIndex,
      attacker: finalAttacker,
      struckTarget,
      damage: resolved.appliedDamage,
      correctPercentage: correctPct,
      isCritical: resolved.outcome.isCritical || resolved.isFinishingBlow,
      isFinishingBlow: resolved.isFinishingBlow,
      counts,
      percentages,
      totalVotes,
    },
    history: [
      ...prev.history,
      {
        waveId: prev.waveIndex + 1,
        attacker: finalAttacker,
        damage: resolved.appliedDamage,
        correctPercentage: correctPct,
        isFinishingBlow: resolved.isFinishingBlow,
      },
    ],
    serverTime: now,
    updatedAt: now,
  };
}

async function fetchWithTimeout(url: string, options: RequestInit = {}, timeoutMs = 2200) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

function broadcastLocalState(state: UnifiedBattleState) {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') return;
  try {
    const ch = new BroadcastChannel(CHANNEL_NAME);
    ch.postMessage({ type: 'battle-sync', state });
    ch.close();
  } catch {
    // Ignore BroadcastChannel issues
  }
}

export function subscribeBroadcastBattle(
  onState: (state: UnifiedBattleState) => void
): () => void {
  if (typeof window === 'undefined' || typeof BroadcastChannel === 'undefined') {
    return () => {};
  }
  let ch: BroadcastChannel | null = null;
  try {
    ch = new BroadcastChannel(CHANNEL_NAME);
    const listener = (ev: MessageEvent) => {
      if (ev.data?.type === 'battle-sync' && ev.data?.state) {
        onState(ev.data.state as UnifiedBattleState);
      }
    };
    ch.addEventListener('message', listener);
    return () => {
      ch?.removeEventListener('message', listener);
      ch?.close();
    };
  } catch {
    return () => {};
  }
}

export async function fetchLiveBattleState(): Promise<UnifiedBattleState | null> {
  try {
    const res = await fetchWithTimeout('/api/battle', { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as UnifiedBattleState;
      broadcastLocalState(data);
      return data;
    }
  } catch {
    // Offline fallback handled cleanly by caller
  }
  return null;
}

/**
 * Sends presenter actions (authenticated with PIN 5273) or independent voter path writes.
 * If VITE_FIREBASE_DATABASE_URL is configured, also mirrors the voter's own path
 * `votes/wave_{roundId}_{waveIndex}/{voterId}.json` for zero-contention realtime aggregation.
 */
export async function sendBattleAction(
  payload:
    | { action: 'start'; pin: string }
    | { action: 'reset'; pin: string }
    | { action: 'force-next'; pin: string }
    | { action: 'vote'; voterId: string; waveIndex: number; roundId: number; choice: VoteOptionKey }
): Promise<UnifiedBattleState | null> {
  if (payload.action === 'vote' && FIREBASE_DB_URL) {
    const base = FIREBASE_DB_URL.replace(/\/+$/, '');
    const voterPath = `${base}/votes/wave_${payload.roundId}_${payload.waveIndex}/${encodeURIComponent(
      payload.voterId
    )}.json`;
    fetchWithTimeout(voterPath, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload.choice),
    }).catch(() => {});
  }

  try {
    const res = await fetchWithTimeout('/api/battle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = (await res.json()) as UnifiedBattleState;
      broadcastLocalState(data);
      return data;
    }
  } catch {
    // Offline fallback handled by caller
  }
  return null;
}
