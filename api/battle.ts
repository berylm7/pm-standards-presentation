type VoteOptionKey = 'A' | 'B' | 'C';
type BattlePhase = 'lobby' | 'voting' | 'resolving' | 'finished';
type BattleFinalOutcome = 'ongoing' | 'knight-win' | 'zombie-win' | 'draw';

const PRESENTER_PIN = '5273';
const CORRECT_OPTIONS: VoteOptionKey[] = ['A', 'B', 'A', 'B', 'A', 'A', 'A', 'A'];
const TOTAL_WAVES = 8;
const KNIGHT_MAX_HP = 100;
const ZOMBIE_MAX_HP = 100;
const MIN_HP_BEFORE_FINAL = 15;
const DRAW_EQUAL_HP = 20;
const WAVE_DURATION_MS = 10_000;
const RESOLVE_DURATION_MS = 4_000;

interface WaveResolutionSnapshot {
  waveIndex: number;
  finalOutcome: BattleFinalOutcome;
  attacker: 'knight' | 'zombie' | 'both';
  struckTarget: 'knight' | 'zombie' | 'both';
  damage: number;
  knightDamageTaken: number;
  zombieDamageTaken: number;
  correctPercentage: number;
  isCritical: boolean;
  isFinishingBlow: boolean;
  counts: Record<VoteOptionKey, number>;
  percentages: Record<VoteOptionKey, number>;
  totalVotes: number;
}

interface GlobalBattleRoom {
  roundId: number;
  phase: BattlePhase;
  waveIndex: number;
  waveStartTimestamp: number | null;
  resolveStartedAt: number | null;
  knightHp: number;
  zombieHp: number;
  correctAnswersCount: number;
  wrongAnswersCount: number;
  finalOutcome: BattleFinalOutcome;
  votes: Record<string, Record<string, VoteOptionKey>>;
  lastResolution: WaveResolutionSnapshot | null;
  history: {
    waveId: number;
    attacker: 'knight' | 'zombie' | 'both';
    damage: number;
    correctPercentage: number;
    isFinishingBlow: boolean;
  }[];
  updatedAt: number;
}

function getWaveVotePath(roundId: number, waveIndex: number): string {
  return `wave_${roundId}_${waveIndex}`;
}

function createFreshRoom(roundId = 1): GlobalBattleRoom {
  return {
    roundId,
    phase: 'lobby',
    waveIndex: 0,
    waveStartTimestamp: null,
    resolveStartedAt: null,
    knightHp: KNIGHT_MAX_HP,
    zombieHp: ZOMBIE_MAX_HP,
    correctAnswersCount: 0,
    wrongAnswersCount: 0,
    finalOutcome: 'ongoing',
    votes: {},
    lastResolution: null,
    history: [],
    updatedAt: Date.now(),
  };
}

const globalStore = globalThis as unknown as {
  __pmGlobalBattleRoomV4?: GlobalBattleRoom;
};

if (!globalStore.__pmGlobalBattleRoomV4) {
  globalStore.__pmGlobalBattleRoomV4 = createFreshRoom(1);
}

function computeWaveTally(state: GlobalBattleRoom, waveIndex = state.waveIndex) {
  const waveKey = getWaveVotePath(state.roundId, waveIndex);
  const waveVotes = state.votes[waveKey] || {};
  const counts: Record<VoteOptionKey, number> = { A: 0, B: 0, C: 0 };

  for (const choice of Object.values(waveVotes)) {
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
    percentages: { A: pctA, B: pctB, C: pctC } as Record<VoteOptionKey, number>,
  };
}

function resolveCurrentWave(state: GlobalBattleRoom, now: number) {
  const correctOpt = CORRECT_OPTIONS[state.waveIndex] || 'A';
  const { counts, totalVotes, percentages } = computeWaveTally(state, state.waveIndex);
  const correctPct = totalVotes > 0 ? percentages[correctOpt] : 0;
  const wrongPct = 100 - correctPct;

  const waveWonByCorrect = correctPct > 50;
  const nextCorrect = state.correctAnswersCount + (waveWonByCorrect ? 1 : 0);
  const nextWrong = state.wrongAnswersCount + (waveWonByCorrect ? 0 : 1);

  const isFinalWave = state.waveIndex >= TOTAL_WAVES - 1;
  const rawDamage = waveWonByCorrect
    ? Math.max(10, Math.min(16, Math.round(10 + ((correctPct - 51) / 49) * 6)))
    : Math.max(10, Math.min(16, Math.round(10 + ((wrongPct - 50) / 50) * 6)));
  const isCritical = waveWonByCorrect ? correctPct >= 85 : wrongPct >= 85;

  let nextKnightHp = state.knightHp;
  let nextZombieHp = state.zombieHp;
  let attacker: 'knight' | 'zombie' | 'both' = waveWonByCorrect ? 'knight' : 'zombie';
  let struckTarget: 'knight' | 'zombie' | 'both' = waveWonByCorrect ? 'zombie' : 'knight';
  let appliedDamage = rawDamage;
  let knightDamageTaken = 0;
  let zombieDamageTaken = 0;
  let isFinishingBlow = false;
  let finalOutcome: BattleFinalOutcome = 'ongoing';

  if (!isFinalWave) {
    if (waveWonByCorrect) {
      nextZombieHp = Math.max(MIN_HP_BEFORE_FINAL, state.zombieHp - rawDamage);
      zombieDamageTaken = Math.max(0, state.zombieHp - nextZombieHp);
      appliedDamage = zombieDamageTaken > 0 ? zombieDamageTaken : rawDamage;
    } else {
      nextKnightHp = Math.max(MIN_HP_BEFORE_FINAL, state.knightHp - rawDamage);
      knightDamageTaken = Math.max(0, state.knightHp - nextKnightHp);
      appliedDamage = knightDamageTaken > 0 ? knightDamageTaken : rawDamage;
    }
  } else {
    isFinishingBlow = true;
    if (nextCorrect > 4) {
      finalOutcome = 'knight-win';
      attacker = 'knight';
      struckTarget = 'zombie';
      zombieDamageTaken = state.zombieHp;
      appliedDamage = state.zombieHp;
      nextZombieHp = 0;
    } else if (nextCorrect < 4) {
      finalOutcome = 'zombie-win';
      attacker = 'zombie';
      struckTarget = 'knight';
      knightDamageTaken = state.knightHp;
      appliedDamage = state.knightHp;
      nextKnightHp = 0;
    } else {
      finalOutcome = 'draw';
      attacker = 'both';
      struckTarget = 'both';
      knightDamageTaken = Math.max(0, state.knightHp - DRAW_EQUAL_HP);
      zombieDamageTaken = Math.max(0, state.zombieHp - DRAW_EQUAL_HP);
      nextKnightHp = DRAW_EQUAL_HP;
      nextZombieHp = DRAW_EQUAL_HP;
      appliedDamage = Math.max(knightDamageTaken, zombieDamageTaken, 12);
    }
  }

  state.knightHp = nextKnightHp;
  state.zombieHp = nextZombieHp;
  state.correctAnswersCount = nextCorrect;
  state.wrongAnswersCount = nextWrong;
  state.finalOutcome = finalOutcome;
  state.phase = 'resolving';
  state.resolveStartedAt = now;
  state.lastResolution = {
    waveIndex: state.waveIndex,
    finalOutcome,
    attacker,
    struckTarget,
    damage: appliedDamage,
    knightDamageTaken,
    zombieDamageTaken,
    correctPercentage: correctPct,
    isCritical: isCritical || isFinishingBlow,
    isFinishingBlow,
    counts,
    percentages,
    totalVotes,
  };
  state.history.push({
    waveId: state.waveIndex + 1,
    attacker,
    damage: appliedDamage,
    correctPercentage: correctPct,
    isFinishingBlow,
  });
  state.updatedAt = now;
}

function advanceRoomIfNeeded(state: GlobalBattleRoom, now: number) {
  if (state.phase === 'voting' && state.waveStartTimestamp !== null) {
    if (now >= state.waveStartTimestamp + WAVE_DURATION_MS) {
      resolveCurrentWave(state, now);
    }
  }
  if (state.phase === 'resolving' && state.resolveStartedAt !== null) {
    if (now >= state.resolveStartedAt + RESOLVE_DURATION_MS) {
      if (state.waveIndex >= TOTAL_WAVES - 1) {
        state.phase = 'finished';
        state.updatedAt = now;
      } else {
        state.waveIndex += 1;
        state.phase = 'voting';
        state.waveStartTimestamp = now;
        state.resolveStartedAt = null;
        state.updatedAt = now;
      }
    }
  }
}

function serializeRoom(state: GlobalBattleRoom, now: number) {
  const { counts, totalVotes, percentages } = computeWaveTally(state, state.waveIndex);
  return {
    roundId: state.roundId,
    phase: state.phase,
    waveIndex: state.waveIndex,
    waveStartTimestamp: state.waveStartTimestamp,
    resolveStartedAt: state.resolveStartedAt,
    waveDurationMs: WAVE_DURATION_MS,
    resolveDurationMs: RESOLVE_DURATION_MS,
    knightHp: state.knightHp,
    zombieHp: state.zombieHp,
    correctAnswersCount: state.correctAnswersCount,
    wrongAnswersCount: state.wrongAnswersCount,
    finalOutcome: state.finalOutcome,
    counts,
    totalVotes,
    percentages,
    lastResolution: state.lastResolution,
    history: state.history,
    serverTime: now,
    updatedAt: state.updatedAt,
  };
}

export default function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store');
  const now = Date.now();
  let room = globalStore.__pmGlobalBattleRoomV4!;
  advanceRoomIfNeeded(room, now);

  if (req.method === 'GET') {
    res.status(200).json(serializeRoom(room, now));
    return;
  }

  if (req.method === 'POST') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const action = String(body.action || '');
    const pin = String(body.pin || '').trim();

    if (action === 'start' || action === 'reset' || action === 'force-next') {
      if (pin !== PRESENTER_PIN) {
        res.status(403).json({ error: 'Invalid presenter PIN' });
        return;
      }
    }

    if (action === 'start') {
      const nextRound = room.phase === 'lobby' ? room.roundId : room.roundId + 1;
      room = createFreshRoom(nextRound);
      room.phase = 'voting';
      room.waveIndex = 0;
      room.waveStartTimestamp = now;
      room.updatedAt = now;
      globalStore.__pmGlobalBattleRoomV4 = room;
      res.status(200).json(serializeRoom(room, now));
      return;
    }

    if (action === 'reset') {
      room = createFreshRoom(room.roundId + 1);
      room.updatedAt = now;
      globalStore.__pmGlobalBattleRoomV4 = room;
      res.status(200).json(serializeRoom(room, now));
      return;
    }

    if (action === 'force-next') {
      if (room.phase === 'voting') {
        resolveCurrentWave(room, now);
      } else if (room.phase === 'resolving') {
        if (room.waveIndex >= TOTAL_WAVES - 1) {
          room.phase = 'finished';
        } else {
          room.waveIndex += 1;
          room.phase = 'voting';
          room.waveStartTimestamp = now;
          room.resolveStartedAt = null;
        }
        room.updatedAt = now;
      }
      res.status(200).json(serializeRoom(room, now));
      return;
    }

    if (action === 'vote') {
      const choice = String(body.choice || '').toUpperCase() as VoteOptionKey;
      const voterId = String(body.voterId || '').trim();
      const waveIndex = Number(body.waveIndex ?? -1);
      const roundId = Number(body.roundId ?? room.roundId);

      if (
        (choice === 'A' || choice === 'B' || choice === 'C') &&
        voterId &&
        room.phase === 'voting' &&
        room.waveIndex === waveIndex &&
        room.roundId === roundId
      ) {
        const waveKey = getWaveVotePath(roundId, waveIndex);
        if (!room.votes[waveKey]) {
          room.votes[waveKey] = {};
        }
        if (!room.votes[waveKey][voterId]) {
          room.votes[waveKey][voterId] = choice;
          room.updatedAt = now;
        }
      }
      res.status(200).json(serializeRoom(room, now));
      return;
    }

    res.status(400).json({ error: 'Unknown action' });
    return;
  }

  res.status(405).json({ error: 'Method not allowed' });
}
