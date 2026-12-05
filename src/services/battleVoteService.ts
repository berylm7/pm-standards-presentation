import {
  ref,
  onValue,
  set,
  get,
  remove,
  runTransaction,
  Unsubscribe,
} from 'firebase/database';
import { BATTLE_QUESTIONS, VoteOptionKey } from '../data/battleQuestions';
import {
  BattleFinalOutcome,
  resolveWaveBattleState,
} from '../utils/presentationHelpers';
import { getBattleDatabase, isFirebaseConfigured } from './firebaseClient';

export type BattlePhase = 'lobby' | 'voting' | 'result' | 'finished';

export const PRESENTER_PIN = '5273';
export const TOTAL_WAVES = BATTLE_QUESTIONS.length; // 8
export const KNIGHT_MAX_HP = 100;
export const BOOK_MAX_HP = 100;

export const BATTLE_STATE_PATH = 'battleState';

export interface WaveResolutionSnapshot {
  attackEventId: string;
  waveIndex: number;
  finalOutcome: BattleFinalOutcome;
  attacker: 'knight' | 'book' | 'both';
  struckTarget: 'knight' | 'book' | 'both';
  damage: number;
  knightDamageTaken: number;
  bookDamageTaken: number;
  correctPercentage: number;
  isCritical: boolean;
  isFinishingBlow: boolean;
  counts: Record<VoteOptionKey, number>;
  percentages: Record<VoteOptionKey, number>;
  totalVotes: number;
  resolvedAt: number;
}

export interface BattleHistoryItem {
  waveId: number;
  attacker: 'knight' | 'book' | 'both';
  damage: number;
  correctPercentage: number;
  isFinishingBlow: boolean;
}

export interface UnifiedBattleState {
  sessionId: string;
  phase: BattlePhase;
  waveIndex: number;
  knightHp: number;
  bookHp: number;
  knightWins: number;
  bookWins: number;
  resolvedWaveIndices: Record<string, boolean>;
  finalOutcome: BattleFinalOutcome;
  lastResolution: WaveResolutionSnapshot | null;
  history: BattleHistoryItem[];
  updatedAt: number;
}

export interface WaveVotesSnapshot {
  voterMap: Record<string, VoteOptionKey>;
  counts: Record<VoteOptionKey, number>;
  totalVotes: number;
  percentages: Record<VoteOptionKey, number>;
}

/**
 * Isolated per-session, per-wave, per-student path in Firebase Realtime Database:
 * sessions/{sessionId}/votes/wave_{waveIndex}/{voterId}
 */
export function getWaveVotesCollectionPath(sessionId: string, waveIndex: number): string {
  return `sessions/${sessionId}/votes/wave_${waveIndex}`;
}

export function getStudentVotePath(
  sessionId: string,
  waveIndex: number,
  voterId: string
): string {
  const safeVoterId = voterId.replace(/[.#$/[\]]/g, '_');
  return `${getWaveVotesCollectionPath(sessionId, waveIndex)}/${safeVoterId}`;
}

export function generateSessionId(): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 10)
      : Math.random().toString(36).slice(2, 12);
  return `sess_${Date.now()}_${rand}`;
}

export function createInitialBattleState(sessionId = generateSessionId()): UnifiedBattleState {
  return {
    sessionId,
    phase: 'lobby',
    waveIndex: 0,
    knightHp: KNIGHT_MAX_HP,
    bookHp: BOOK_MAX_HP,
    knightWins: 0,
    bookWins: 0,
    resolvedWaveIndices: {},
    finalOutcome: 'ongoing',
    lastResolution: null,
    history: [],
    updatedAt: Date.now(),
  };
}

/**
 * Normalizes a Firebase RTDB snapshot (since RTDB omits empty objects/arrays).
 */
export function normalizeBattleState(raw: unknown): UnifiedBattleState | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<UnifiedBattleState>;
  if (!obj.sessionId || typeof obj.sessionId !== 'string') return null;

  const validPhases: BattlePhase[] = ['lobby', 'voting', 'result', 'finished'];
  const phase: BattlePhase = validPhases.includes(obj.phase as BattlePhase)
    ? (obj.phase as BattlePhase)
    : 'lobby';

  const waveIndex =
    typeof obj.waveIndex === 'number' && obj.waveIndex >= 0 && obj.waveIndex < TOTAL_WAVES
      ? obj.waveIndex
      : 0;

  return {
    sessionId: obj.sessionId,
    phase,
    waveIndex,
    knightHp: typeof obj.knightHp === 'number' ? obj.knightHp : KNIGHT_MAX_HP,
    bookHp: typeof obj.bookHp === 'number' ? obj.bookHp : BOOK_MAX_HP,
    knightWins: typeof obj.knightWins === 'number' ? obj.knightWins : 0,
    bookWins: typeof obj.bookWins === 'number' ? obj.bookWins : 0,
    resolvedWaveIndices:
      obj.resolvedWaveIndices && typeof obj.resolvedWaveIndices === 'object'
        ? obj.resolvedWaveIndices
        : {},
    finalOutcome:
      obj.finalOutcome === 'knight-win' ||
      obj.finalOutcome === 'book-win' ||
      obj.finalOutcome === 'draw'
        ? obj.finalOutcome
        : 'ongoing',
    lastResolution: obj.lastResolution ?? null,
    history: Array.isArray(obj.history) ? obj.history : [],
    updatedAt: typeof obj.updatedAt === 'number' ? obj.updatedAt : Date.now(),
  };
}

/**
 * Persists a unique voterId per device/browser so refreshing mid-question
 * does NOT allow voting twice on the same wave.
 */
export function getOrCreatePersistentVoterId(): string {
  if (typeof window === 'undefined') {
    return `v_${Math.random().toString(36).slice(2, 12)}`;
  }
  const key = 'pm_battle_persistent_voter_id_v5';
  const createId = () => {
    const rand =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID().replace(/-/g, '').slice(0, 14)
        : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    return `v_${rand}`;
  };

  try {
    let id = window.localStorage.getItem(key);
    if (!id) {
      id = createId();
      window.localStorage.setItem(key, id);
    }
    return id;
  } catch {
    try {
      let id = window.sessionStorage.getItem(key);
      if (!id) {
        id = createId();
        window.sessionStorage.setItem(key, id);
      }
      return id;
    } catch {
      return createId();
    }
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

export function savePresenterUnlocked(unlocked: boolean): void {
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

/**
 * Determines if the Knight won the current wave:
 * - Requires > 0 total votes
 * - Either > 50% voted for the correct option OR correct option holds the strict plurality
 *   (strictly more votes than every other option; ties always favor the Book).
 */
export function didKnightWinTally(
  counts: Record<VoteOptionKey, number>,
  correctOption: VoteOptionKey
): boolean {
  const totalVotes = counts.A + counts.B + counts.C;
  if (totalVotes === 0) return false;

  const correctCount = counts[correctOption];
  const otherKeys = (['A', 'B', 'C'] as VoteOptionKey[]).filter((k) => k !== correctOption);
  const maxOtherCount = Math.max(...otherKeys.map((k) => counts[k]));

  return correctCount * 2 > totalVotes || correctCount > maxOtherCount;
}

/**
 * Pure idempotent state-machine transition from `voting` -> `result`.
 * Returns `null` (abort signal) if the wave was already resolved or state doesn't match.
 */
export function applyIdempotentWaveResolution(
  current: UnifiedBattleState,
  expectedSessionId: string,
  expectedWaveIndex: number,
  voterMap: Record<string, VoteOptionKey>,
  now = Date.now()
): UnifiedBattleState | null {
  if (current.sessionId !== expectedSessionId) return null;
  if (current.phase !== 'voting') return null;
  if (current.waveIndex !== expectedWaveIndex) return null;
  if (current.resolvedWaveIndices?.[String(expectedWaveIndex)] === true) return null;

  const question = BATTLE_QUESTIONS[expectedWaveIndex] || BATTLE_QUESTIONS[0];
  const { counts, totalVotes, percentages } = computeTallyFromVoterMap(voterMap);
  const correctPct = totalVotes > 0 ? percentages[question.correctOption] : 0;
  const knightWonWave = didKnightWinTally(counts, question.correctOption);
  const isFinalWave = expectedWaveIndex >= TOTAL_WAVES - 1;

  const resolved = resolveWaveBattleState({
    knightHp: current.knightHp,
    bookHp: current.bookHp,
    knightWins: current.knightWins,
    bookWins: current.bookWins,
    correctPercentage: correctPct,
    isFinalWave,
    knightWonWave,
  });

  const attackEventId = `atk_${expectedSessionId}_w${expectedWaveIndex}_${now}`;

  return {
    ...current,
    phase: 'result',
    knightHp: resolved.nextKnightHp,
    bookHp: resolved.nextBookHp,
    knightWins: resolved.nextKnightWins,
    bookWins: resolved.nextBookWins,
    resolvedWaveIndices: {
      ...(current.resolvedWaveIndices || {}),
      [String(expectedWaveIndex)]: true,
    },
    finalOutcome: resolved.finalOutcome,
    lastResolution: {
      attackEventId,
      waveIndex: expectedWaveIndex,
      finalOutcome: resolved.finalOutcome,
      attacker: resolved.attacker,
      struckTarget: resolved.struckTarget,
      damage: resolved.appliedDamage,
      knightDamageTaken: resolved.knightDamageTaken,
      bookDamageTaken: resolved.bookDamageTaken,
      correctPercentage: correctPct,
      isCritical: resolved.outcome.isCritical || resolved.isFinishingBlow,
      isFinishingBlow: resolved.isFinishingBlow,
      counts,
      percentages,
      totalVotes,
      resolvedAt: now,
    },
    history: [
      ...(current.history || []),
      {
        waveId: expectedWaveIndex + 1,
        attacker: resolved.attacker,
        damage: resolved.appliedDamage,
        correctPercentage: correctPct,
        isFinishingBlow: resolved.isFinishingBlow,
      },
    ],
    updatedAt: now,
  };
}

/**
 * Pure state-machine transition from `result` -> next `voting` wave or `finished`.
 */
export function applyAdvanceFromResult(
  current: UnifiedBattleState,
  expectedSessionId: string,
  expectedWaveIndex: number,
  now = Date.now()
): UnifiedBattleState | null {
  if (current.sessionId !== expectedSessionId) return null;
  if (current.phase !== 'result') return null;
  if (current.waveIndex !== expectedWaveIndex) return null;

  if (expectedWaveIndex >= TOTAL_WAVES - 1) {
    return {
      ...current,
      phase: 'finished',
      updatedAt: now,
    };
  }

  return {
    ...current,
    phase: 'voting',
    waveIndex: expectedWaveIndex + 1,
    updatedAt: now,
  };
}

function assertPresenterPin(pin: string): void {
  if (pin.trim() !== PRESENTER_PIN) {
    throw new Error('Invalid presenter PIN');
  }
}

export function isRealtimeDbReady(): boolean {
  return isFirebaseConfigured() && getBattleDatabase() !== null;
}

/**
 * Real-time listener for Firebase WebSocket connection health (`.info/connected`).
 */
export function subscribeConnectionStatus(
  onStatus: (connected: boolean) => void
): Unsubscribe {
  const db = getBattleDatabase();
  if (!db) {
    onStatus(false);
    return () => {};
  }
  const connectedRef = ref(db, '.info/connected');
  return onValue(connectedRef, (snap) => {
    onStatus(Boolean(snap.val()));
  });
}

/**
 * Real-time listener for Single Source of Truth (`battleState`).
 * If the database is completely empty on first-ever boot, atomically seeds `lobby`.
 */
export function subscribeBattleState(
  onState: (state: UnifiedBattleState) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const db = getBattleDatabase();
  if (!db) {
    onError?.(new Error('Firebase Realtime Database is not configured.'));
    return () => {};
  }

  const stateRef = ref(db, BATTLE_STATE_PATH);
  let seedingAttempted = false;

  return onValue(
    stateRef,
    (snapshot) => {
      const normalized = normalizeBattleState(snapshot.val());
      if (normalized) {
        onState(normalized);
        return;
      }

      if (!seedingAttempted) {
        seedingAttempted = true;
        runTransaction(stateRef, (currentVal) => {
          if (currentVal !== null) return; // Already seeded by another client
          return createInitialBattleState();
        }).catch((err) => {
          onError?.(err instanceof Error ? err : new Error(String(err)));
        });
      }
    },
    (error) => {
      onError?.(error);
    }
  );
}

/**
 * Real-time listener for isolated wave votes at:
 * `sessions/{sessionId}/votes/wave_{waveIndex}`
 */
export function subscribeWaveVotes(
  sessionId: string,
  waveIndex: number,
  onVotes: (snapshot: WaveVotesSnapshot) => void
): Unsubscribe {
  const db = getBattleDatabase();
  if (!db || !sessionId) {
    onVotes({
      voterMap: {},
      counts: { A: 0, B: 0, C: 0 },
      totalVotes: 0,
      percentages: { A: 0, B: 0, C: 0 },
    });
    return () => {};
  }

  const waveVotesRef = ref(db, getWaveVotesCollectionPath(sessionId, waveIndex));
  return onValue(waveVotesRef, (snap) => {
    const raw = snap.val();
    const voterMap: Record<string, VoteOptionKey> = {};
    if (raw && typeof raw === 'object') {
      for (const [vid, val] of Object.entries(raw as Record<string, unknown>)) {
        if (val === 'A' || val === 'B' || val === 'C') {
          voterMap[vid] = val;
        }
      }
    }
    const tally = computeTallyFromVoterMap(voterMap);
    onVotes({
      voterMap,
      ...tally,
    });
  });
}

/**
 * Student isolated vote write:
 * Path: `sessions/{sessionId}/votes/wave_{waveIndex}/{voterId}`
 * Uses `runTransaction` to guarantee strictly ONE vote per student per question
 * with zero write contention across 40+ simultaneous students.
 */
export async function submitStudentVote(params: {
  sessionId: string;
  waveIndex: number;
  voterId: string;
  choice: VoteOptionKey;
}): Promise<{ committed: boolean; savedChoice: VoteOptionKey | null }> {
  const db = getBattleDatabase();
  if (!db) throw new Error('Database not configured');

  const voteRef = ref(
    db,
    getStudentVotePath(params.sessionId, params.waveIndex, params.voterId)
  );

  const tx = await runTransaction(voteRef, (existing) => {
    if (existing !== null) {
      return; // Abort: student already voted on this wave
    }
    return params.choice;
  });

  const finalVal = tx.snapshot.val();
  const savedChoice: VoteOptionKey | null =
    finalVal === 'A' || finalVal === 'B' || finalVal === 'C' ? finalVal : null;
  return { committed: tx.committed, savedChoice };
}

/**
 * Presenter Action (PIN 5273): Start Battle (`lobby` -> `voting` Wave 1).
 */
export async function presenterStartBattle(pin: string): Promise<boolean> {
  assertPresenterPin(pin);
  const db = getBattleDatabase();
  if (!db) throw new Error('Database not configured');

  const stateRef = ref(db, BATTLE_STATE_PATH);
  const tx = await runTransaction(stateRef, (raw) => {
    const current = normalizeBattleState(raw) ?? createInitialBattleState();
    if (current.phase !== 'lobby') {
      return; // Strict State Machine: start only from lobby
    }
    return {
      ...current,
      phase: 'voting' as BattlePhase,
      waveIndex: 0,
      knightHp: KNIGHT_MAX_HP,
      bookHp: BOOK_MAX_HP,
      knightWins: 0,
      bookWins: 0,
      resolvedWaveIndices: {},
      finalOutcome: 'ongoing' as BattleFinalOutcome,
      lastResolution: null,
      history: [],
      updatedAt: Date.now(),
    };
  });
  return tx.committed;
}

/**
 * Presenter Action (PIN 5273): Resolve Current Wave (`voting` -> `result`).
 * Strictly idempotent via `runTransaction` — calculates damage ONCE and writes
 * a unique `attackEventId` so all clients animate simultaneously.
 */
export async function presenterResolveWave(params: {
  pin: string;
  sessionId: string;
  waveIndex: number;
}): Promise<boolean> {
  assertPresenterPin(params.pin);
  const db = getBattleDatabase();
  if (!db) throw new Error('Database not configured');

  // 1. Read authoritative snapshot of isolated student votes for this exact session & wave
  const waveVotesSnap = await get(
    ref(db, getWaveVotesCollectionPath(params.sessionId, params.waveIndex))
  );
  const rawVotes = waveVotesSnap.val();
  const voterMap: Record<string, VoteOptionKey> = {};
  if (rawVotes && typeof rawVotes === 'object') {
    for (const [vid, val] of Object.entries(rawVotes as Record<string, unknown>)) {
      if (val === 'A' || val === 'B' || val === 'C') {
        voterMap[vid] = val;
      }
    }
  }

  // 2. Atomically validate phase === 'voting' and wave not yet resolved, then write result
  const stateRef = ref(db, BATTLE_STATE_PATH);
  const tx = await runTransaction(stateRef, (raw) => {
    // Firebase RTDB invokes the first speculative pass with `null` if not cached locally.
    // Returning `null` (not `undefined`) forces RTDB to fetch authoritative server data and retry.
    if (raw === null) return null;
    const current = normalizeBattleState(raw);
    if (!current) return;
    const next = applyIdempotentWaveResolution(
      current,
      params.sessionId,
      params.waveIndex,
      voterMap,
      Date.now()
    );
    if (!next) return; // Abort if already resolved or state changed
    return next;
  });

  return tx.committed && tx.snapshot.val()?.phase === 'result';
}

/**
 * Presenter Action (PIN 5273): Advance from `result` -> next `voting` wave or `finished`.
 */
export async function presenterAdvanceWave(params: {
  pin: string;
  sessionId: string;
  waveIndex: number;
}): Promise<boolean> {
  assertPresenterPin(params.pin);
  const db = getBattleDatabase();
  if (!db) throw new Error('Database not configured');

  const stateRef = ref(db, BATTLE_STATE_PATH);
  const tx = await runTransaction(stateRef, (raw) => {
    if (raw === null) return null;
    const current = normalizeBattleState(raw);
    if (!current) return;
    const next = applyAdvanceFromResult(
      current,
      params.sessionId,
      params.waveIndex,
      Date.now()
    );
    if (!next) return;
    return next;
  });

  return tx.committed && tx.snapshot.val() !== null;
}

/**
 * Presenter Action (PIN 5273): Full Clean Reset.
 * Generates a brand-new `sessionId`, removes ALL previous session vote trees,
 * resets HP to 100/100, wins to 0/0, waveIndex to 0, and phase to `lobby`.
 */
export async function presenterResetBattle(pin: string): Promise<UnifiedBattleState> {
  assertPresenterPin(pin);
  const db = getBattleDatabase();
  if (!db) throw new Error('Database not configured');

  const freshState = createInitialBattleState(generateSessionId());

  // Wipe previous sessions tree completely so zero residual votes remain
  await remove(ref(db, 'sessions'));
  await set(ref(db, BATTLE_STATE_PATH), freshState);
  return freshState;
}
