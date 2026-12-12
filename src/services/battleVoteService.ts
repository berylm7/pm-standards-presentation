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
  BattleAvatarId,
  isValidAvatarId,
} from '../components/BattleAvatars';
import {
  BattleFinalOutcome,
  resolveWaveBattleState,
} from '../utils/presentationHelpers';
import { getBattleDatabase, isFirebaseConfigured } from './firebaseClient';

export type BattlePhase = 'lobby' | 'voting' | 'result' | 'finished';

export const PRESENTER_PIN = '5273';
export const TOTAL_WAVES = BATTLE_QUESTIONS.length; // 10
export const KNIGHT_MAX_HP = 100;
export const BOOK_MAX_HP = 100;
export const MIN_PLAYER_NAME_LENGTH = 2;
export const MAX_PLAYER_NAME_LENGTH = 20;

export const BATTLE_STATE_PATH = 'battleState';

export interface BattlePlayerProfile {
  voterId: string;
  name: string;
  avatarId: BattleAvatarId;
  joinedAt: number;
}

export interface SavedLocalPlayerProfile {
  voterId: string;
  name: string;
  avatarId: BattleAvatarId;
  lastSessionId?: string;
}

export interface StoredWaveVote {
  choice: VoteOptionKey;
  isCorrect: boolean;
  responseMs: number;
  votedAt: number;
}

export interface LeaderboardEntry {
  rank: number;
  voterId: string;
  name: string;
  avatarId: BattleAvatarId;
  correctCount: number;
  wrongCount: number;
  totalResponseMs: number;
  joinedAt: number;
}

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
  waveOpenedAt: number | null;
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
  voteDetailsMap: Record<string, StoredWaveVote>;
  counts: Record<VoteOptionKey, number>;
  totalVotes: number;
  percentages: Record<VoteOptionKey, number>;
}

export interface SessionPlayersSnapshot {
  playersMap: Record<string, BattlePlayerProfile>;
  playersList: BattlePlayerProfile[];
}

export type AllSessionVotesMap = Record<string, Record<string, StoredWaveVote>>;

function sanitizeFirebaseKey(key: string): string {
  return key.replace(/[.#$/[\]]/g, '_');
}

/**
 * Isolated per-session, per-player path in Firebase Realtime Database:
 * sessions/{sessionId}/players/{voterId}
 */
export function getPlayersCollectionPath(sessionId: string): string {
  return `sessions/${sessionId}/players`;
}

export function getPlayerPath(sessionId: string, voterId: string): string {
  return `${getPlayersCollectionPath(sessionId)}/${sanitizeFirebaseKey(voterId)}`;
}

/**
 * Isolated per-session, per-wave, per-student vote path in Firebase Realtime Database:
 * sessions/{sessionId}/votes/wave_{waveIndex}/{voterId}
 */
export function getSessionVotesRootPath(sessionId: string): string {
  return `sessions/${sessionId}/votes`;
}

export function getWaveVotesCollectionPath(sessionId: string, waveIndex: number): string {
  return `sessions/${sessionId}/votes/wave_${waveIndex}`;
}

export function getStudentVotePath(
  sessionId: string,
  waveIndex: number,
  voterId: string
): string {
  return `${getWaveVotesCollectionPath(sessionId, waveIndex)}/${sanitizeFirebaseKey(voterId)}`;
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
    waveOpenedAt: null,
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
 * Validates and normalizes player name (2..20 chars, non-empty).
 */
export function validatePlayerName(
  rawName: string
): { valid: boolean; cleaned: string; error?: string } {
  const cleaned = rawName.replace(/\s+/g, ' ').trim();
  if (cleaned.length < MIN_PLAYER_NAME_LENGTH) {
    return {
      valid: false,
      cleaned,
      error: `يرجى إدخال اسم لا يقل عن ${MIN_PLAYER_NAME_LENGTH} أحرف.`,
    };
  }
  if (cleaned.length > MAX_PLAYER_NAME_LENGTH) {
    return {
      valid: false,
      cleaned: cleaned.slice(0, MAX_PLAYER_NAME_LENGTH),
      error: `الحد الأقصى للاسم هو ${MAX_PLAYER_NAME_LENGTH} حرفاً.`,
    };
  }
  return { valid: true, cleaned };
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
    waveOpenedAt: typeof obj.waveOpenedAt === 'number' ? obj.waveOpenedAt : null,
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
 * Extracts a structured `StoredWaveVote` from either the rich object format
 * `{ choice, isCorrect, responseMs, votedAt }` or a legacy string `'A'|'B'|'C'`.
 */
export function parseStoredVote(raw: unknown, waveIndex: number): StoredWaveVote | null {
  const correctOpt = BATTLE_QUESTIONS[waveIndex]?.correctOption ?? 'A';

  if (raw === 'A' || raw === 'B' || raw === 'C') {
    return {
      choice: raw,
      isCorrect: raw === correctOpt,
      responseMs: 0,
      votedAt: 0,
    };
  }

  if (raw && typeof raw === 'object') {
    const obj = raw as Partial<StoredWaveVote>;
    if (obj.choice === 'A' || obj.choice === 'B' || obj.choice === 'C') {
      const responseMs =
        typeof obj.responseMs === 'number' && Number.isFinite(obj.responseMs) && obj.responseMs >= 0
          ? Math.round(obj.responseMs)
          : 0;
      return {
        choice: obj.choice,
        isCorrect: obj.choice === correctOpt,
        responseMs,
        votedAt: typeof obj.votedAt === 'number' ? obj.votedAt : 0,
      };
    }
  }

  return null;
}

const PLAYER_PROFILE_SESSION_KEY = 'pm_battle_player_profile_v1';

/**
 * Persists a unique voterId per browser session (synced with localStorage)
 * so refreshing mid-question preserves player identity and prevents duplicate voting.
 */
export function getOrCreatePersistentVoterId(): string {
  if (typeof window === 'undefined') {
    return `v_${Math.random().toString(36).slice(2, 12)}`;
  }

  const savedProfile = getSavedPlayerProfile();
  if (savedProfile?.voterId) {
    return savedProfile.voterId;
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
    let id = window.sessionStorage.getItem(key) || window.localStorage.getItem(key);
    if (!id) {
      id = createId();
    }
    window.sessionStorage.setItem(key, id);
    window.localStorage.setItem(key, id);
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

export function getSavedPlayerProfile(): SavedLocalPlayerProfile | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(PLAYER_PROFILE_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedLocalPlayerProfile>;
    if (
      typeof parsed.voterId === 'string' &&
      parsed.voterId.length > 0 &&
      typeof parsed.name === 'string' &&
      parsed.name.trim().length >= MIN_PLAYER_NAME_LENGTH &&
      isValidAvatarId(parsed.avatarId)
    ) {
      return {
        voterId: parsed.voterId,
        name: parsed.name.trim(),
        avatarId: parsed.avatarId,
        lastSessionId:
          typeof parsed.lastSessionId === 'string' ? parsed.lastSessionId : undefined,
      };
    }
  } catch {
    // Ignore storage parse error
  }
  return null;
}

export function savePlayerProfile(profile: SavedLocalPlayerProfile): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(PLAYER_PROFILE_SESSION_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage restriction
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
 * Pure deterministic leaderboard calculator for 40+ concurrent players across all 10 waves:
 * - `correctCount`: number of waves answered correctly (verified against BATTLE_QUESTIONS)
 * - `wrongCount`: strictly `TOTAL_WAVES - correctCount` (so correct + wrong === 10 always)
 * - Tie-breaker: lowest `totalResponseMs` across correct answers (fastest fair speed wins),
 *   then earliest `joinedAt`.
 */
export function computeLeaderboard(
  playersMap: Record<string, BattlePlayerProfile>,
  allWavesVotes: AllSessionVotesMap
): LeaderboardEntry[] {
  const entries: Omit<LeaderboardEntry, 'rank'>[] = [];

  for (const player of Object.values(playersMap)) {
    let correctCount = 0;
    let correctResponseMs = 0;
    let answeredResponseMs = 0;

    for (let w = 0; w < TOTAL_WAVES; w++) {
      const waveBucket = allWavesVotes[`wave_${w}`];
      const rawVote = waveBucket?.[player.voterId] ?? waveBucket?.[sanitizeFirebaseKey(player.voterId)];
      const parsed = parseStoredVote(rawVote, w);
      if (parsed) {
        answeredResponseMs += parsed.responseMs;
        if (parsed.isCorrect) {
          correctCount += 1;
          correctResponseMs += parsed.responseMs;
        }
      }
    }

    const wrongCount = Math.max(0, TOTAL_WAVES - correctCount);
    const totalResponseMs = correctCount > 0 ? correctResponseMs : answeredResponseMs;

    entries.push({
      voterId: player.voterId,
      name: player.name,
      avatarId: player.avatarId,
      correctCount,
      wrongCount,
      totalResponseMs,
      joinedAt: player.joinedAt,
    });
  }

  entries.sort((a, b) => {
    if (b.correctCount !== a.correctCount) {
      return b.correctCount - a.correctCount;
    }
    if (a.totalResponseMs !== b.totalResponseMs) {
      return a.totalResponseMs - b.totalResponseMs;
    }
    return a.joinedAt - b.joinedAt;
  });

  return entries.map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
  }));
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
      waveOpenedAt: null,
      updatedAt: now,
    };
  }

  return {
    ...current,
    phase: 'voting',
    waveIndex: expectedWaveIndex + 1,
    waveOpenedAt: now,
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
 * Real-time listener for registered players in the current session:
 * `sessions/{sessionId}/players`
 */
export function subscribeSessionPlayers(
  sessionId: string,
  onPlayers: (snapshot: SessionPlayersSnapshot) => void
): Unsubscribe {
  const db = getBattleDatabase();
  if (!db || !sessionId || sessionId === 'boot') {
    onPlayers({ playersMap: {}, playersList: [] });
    return () => {};
  }

  const playersRef = ref(db, getPlayersCollectionPath(sessionId));
  return onValue(playersRef, (snap) => {
    const raw = snap.val();
    const playersMap: Record<string, BattlePlayerProfile> = {};
    if (raw && typeof raw === 'object') {
      for (const [vid, val] of Object.entries(raw as Record<string, unknown>)) {
        if (val && typeof val === 'object') {
          const obj = val as Partial<BattlePlayerProfile>;
          if (typeof obj.name === 'string' && obj.name.trim().length >= MIN_PLAYER_NAME_LENGTH) {
            const safeVid = sanitizeFirebaseKey(obj.voterId || vid);
            playersMap[safeVid] = {
              voterId: safeVid,
              name: obj.name.trim().slice(0, MAX_PLAYER_NAME_LENGTH),
              avatarId: isValidAvatarId(obj.avatarId) ? obj.avatarId : 'pale-knight',
              joinedAt: typeof obj.joinedAt === 'number' ? obj.joinedAt : 0,
            };
          }
        }
      }
    }
    const playersList = Object.values(playersMap).sort((a, b) => a.joinedAt - b.joinedAt);
    onPlayers({ playersMap, playersList });
  });
}

/**
 * Registers a student in their own isolated path:
 * `sessions/{sessionId}/players/{voterId}`
 */
export async function registerBattlePlayer(params: {
  sessionId: string;
  voterId: string;
  name: string;
  avatarId: BattleAvatarId;
}): Promise<BattlePlayerProfile> {
  const db = getBattleDatabase();
  if (!db) throw new Error('Database not configured');

  const check = validatePlayerName(params.name);
  if (!check.valid) {
    throw new Error(check.error || 'الاسم غير صالح');
  }

  const safeVoterId = sanitizeFirebaseKey(params.voterId);
  const profile: BattlePlayerProfile = {
    voterId: safeVoterId,
    name: check.cleaned,
    avatarId: isValidAvatarId(params.avatarId) ? params.avatarId : 'pale-knight',
    joinedAt: Date.now(),
  };

  await set(ref(db, getPlayerPath(params.sessionId, safeVoterId)), profile);

  savePlayerProfile({
    voterId: safeVoterId,
    name: profile.name,
    avatarId: profile.avatarId,
    lastSessionId: params.sessionId,
  });

  return profile;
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
  if (!db || !sessionId || sessionId === 'boot') {
    onVotes({
      voterMap: {},
      voteDetailsMap: {},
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
    const voteDetailsMap: Record<string, StoredWaveVote> = {};
    if (raw && typeof raw === 'object') {
      for (const [vid, val] of Object.entries(raw as Record<string, unknown>)) {
        const parsed = parseStoredVote(val, waveIndex);
        if (parsed) {
          voterMap[vid] = parsed.choice;
          voteDetailsMap[vid] = parsed;
        }
      }
    }
    const tally = computeTallyFromVoterMap(voterMap);
    onVotes({
      voterMap,
      voteDetailsMap,
      ...tally,
    });
  });
}

/**
 * Real-time listener for all 10 waves' votes in the session (used ONLY in `finished` phase
 * to compute the exact final leaderboard across all 40+ players).
 */
export function subscribeAllSessionVotes(
  sessionId: string,
  onAllVotes: (allVotes: AllSessionVotesMap) => void
): Unsubscribe {
  const db = getBattleDatabase();
  if (!db || !sessionId || sessionId === 'boot') {
    onAllVotes({});
    return () => {};
  }

  const votesRootRef = ref(db, getSessionVotesRootPath(sessionId));
  return onValue(votesRootRef, (snap) => {
    const raw = snap.val();
    const allVotes: AllSessionVotesMap = {};
    if (raw && typeof raw === 'object') {
      for (let w = 0; w < TOTAL_WAVES; w++) {
        const waveKey = `wave_${w}`;
        const rawWave = (raw as Record<string, unknown>)[waveKey];
        if (rawWave && typeof rawWave === 'object') {
          const parsedWave: Record<string, StoredWaveVote> = {};
          for (const [vid, val] of Object.entries(rawWave as Record<string, unknown>)) {
            const parsed = parseStoredVote(val, w);
            if (parsed) {
              parsedWave[vid] = parsed;
            }
          }
          allVotes[waveKey] = parsedWave;
        }
      }
    }
    onAllVotes(allVotes);
  });
}

/**
 * Student isolated vote write:
 * Path: `sessions/{sessionId}/votes/wave_{waveIndex}/{voterId}`
 * Stores `{ choice, isCorrect, responseMs, votedAt }` via `runTransaction` to guarantee
 * strictly ONE vote per student per question with zero write contention across 40+ students.
 */
export async function submitStudentVote(params: {
  sessionId: string;
  waveIndex: number;
  voterId: string;
  choice: VoteOptionKey;
  waveOpenedAt?: number | null;
}): Promise<{ committed: boolean; savedChoice: VoteOptionKey | null }> {
  const db = getBattleDatabase();
  if (!db) throw new Error('Database not configured');

  const now = Date.now();
  const correctOpt = BATTLE_QUESTIONS[params.waveIndex]?.correctOption ?? 'A';
  const responseMs =
    typeof params.waveOpenedAt === 'number' && params.waveOpenedAt > 0
      ? Math.max(0, Math.min(3_600_000, now - params.waveOpenedAt))
      : 0;

  const voteRecord: StoredWaveVote = {
    choice: params.choice,
    isCorrect: params.choice === correctOpt,
    responseMs,
    votedAt: now,
  };

  const voteRef = ref(
    db,
    getStudentVotePath(params.sessionId, params.waveIndex, params.voterId)
  );

  const tx = await runTransaction(voteRef, (existing) => {
    if (existing !== null) {
      return; // Abort: student already voted on this wave
    }
    return voteRecord;
  });

  const parsedFinal = parseStoredVote(tx.snapshot.val(), params.waveIndex);
  return {
    committed: tx.committed,
    savedChoice: parsedFinal ? parsedFinal.choice : null,
  };
}

/**
 * Presenter Action (PIN 5273): Start Battle (`lobby` -> `voting` Wave 1).
 */
export async function presenterStartBattle(pin: string): Promise<boolean> {
  assertPresenterPin(pin);
  const db = getBattleDatabase();
  if (!db) throw new Error('Database not configured');

  const now = Date.now();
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
      waveOpenedAt: now,
      knightHp: KNIGHT_MAX_HP,
      bookHp: BOOK_MAX_HP,
      knightWins: 0,
      bookWins: 0,
      resolvedWaveIndices: {},
      finalOutcome: 'ongoing' as BattleFinalOutcome,
      lastResolution: null,
      history: [],
      updatedAt: now,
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

  const waveVotesSnap = await get(
    ref(db, getWaveVotesCollectionPath(params.sessionId, params.waveIndex))
  );
  const rawVotes = waveVotesSnap.val();
  const voterMap: Record<string, VoteOptionKey> = {};
  if (rawVotes && typeof rawVotes === 'object') {
    for (const [vid, val] of Object.entries(rawVotes as Record<string, unknown>)) {
      const parsed = parseStoredVote(val, params.waveIndex);
      if (parsed) {
        voterMap[vid] = parsed.choice;
      }
    }
  }

  const stateRef = ref(db, BATTLE_STATE_PATH);
  const tx = await runTransaction(stateRef, (raw) => {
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
 * Generates a brand-new `sessionId`, removes ALL previous session players & votes,
 * resets HP to 100/100, wins to 0/0, waveIndex to 0, and phase to `lobby`.
 */
export async function presenterResetBattle(pin: string): Promise<UnifiedBattleState> {
  assertPresenterPin(pin);
  const db = getBattleDatabase();
  if (!db) throw new Error('Database not configured');

  const freshState = createInitialBattleState(generateSessionId());

  await remove(ref(db, 'sessions'));
  await set(ref(db, BATTLE_STATE_PATH), freshState);
  return freshState;
}
