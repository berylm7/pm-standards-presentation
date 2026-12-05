import 'dotenv/config';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type VoteOptionKey = 'A' | 'B' | 'C';
type BattlePhase = 'lobby' | 'voting' | 'resolving' | 'finished';

const PRESENTER_PIN = '5273';
const CORRECT_OPTIONS: VoteOptionKey[] = ['A', 'B', 'A', 'B', 'A', 'A', 'A', 'A'];
const TOTAL_WAVES = 8;
const KNIGHT_MAX_HP = 100;
const ZOMBIE_MAX_HP = 100;
const WAVE_DURATION_MS = 10_000;
const RESOLVE_DURATION_MS = 4_000;

interface WaveResolutionSnapshot {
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

interface GlobalBattleRoom {
  roundId: number;
  phase: BattlePhase;
  waveIndex: number;
  waveStartTimestamp: number | null;
  resolveStartedAt: number | null;
  knightHp: number;
  zombieHp: number;
  // Per-wave independent voter paths: votes['wave_{roundId}_{waveIndex}'][voterId] = choice
  votes: Record<string, Record<string, VoteOptionKey>>;
  lastResolution: WaveResolutionSnapshot | null;
  history: {
    waveId: number;
    attacker: 'knight' | 'zombie';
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
    votes: {},
    lastResolution: null,
    history: [],
    updatedAt: Date.now(),
  };
}

let room: GlobalBattleRoom = createFreshRoom(1);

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

  const isKnightAttacker = correctPct > 50;
  const rawDamage = isKnightAttacker
    ? Math.max(25, Math.min(40, Math.round(25 + ((correctPct - 51) / 49) * 15)))
    : Math.max(25, Math.min(40, Math.round(25 + ((wrongPct - 50) / 50) * 15)));

  const isCritical = isKnightAttacker ? correctPct >= 85 : wrongPct >= 85;
  let nextKnightHp = isKnightAttacker ? state.knightHp : Math.max(0, state.knightHp - rawDamage);
  let nextZombieHp = isKnightAttacker ? Math.max(0, state.zombieHp - rawDamage) : state.zombieHp;

  let appliedDamage = rawDamage;
  let isFinishingBlow = false;
  let struckTarget: 'knight' | 'zombie' = isKnightAttacker ? 'zombie' : 'knight';

  const isFinalWave = state.waveIndex >= TOTAL_WAVES - 1;
  if (isFinalWave && nextKnightHp > 0 && nextZombieHp > 0) {
    isFinishingBlow = true;
    if (nextKnightHp < nextZombieHp) {
      struckTarget = 'knight';
      appliedDamage = state.knightHp;
      nextKnightHp = 0;
    } else if (nextZombieHp < nextKnightHp) {
      struckTarget = 'zombie';
      appliedDamage = state.zombieHp;
      nextZombieHp = 0;
    } else {
      struckTarget = isKnightAttacker ? 'zombie' : 'knight';
      if (struckTarget === 'zombie') {
        appliedDamage = state.zombieHp;
        nextZombieHp = 0;
      } else {
        appliedDamage = state.knightHp;
        nextKnightHp = 0;
      }
    }
  }

  const finalAttacker: 'knight' | 'zombie' = struckTarget === 'zombie' ? 'knight' : 'zombie';

  state.knightHp = nextKnightHp;
  state.zombieHp = nextZombieHp;
  state.phase = 'resolving';
  state.resolveStartedAt = now;
  state.lastResolution = {
    waveIndex: state.waveIndex,
    attacker: finalAttacker,
    struckTarget,
    damage: appliedDamage,
    correctPercentage: correctPct,
    isCritical: isCritical || isFinishingBlow,
    isFinishingBlow,
    counts,
    percentages,
    totalVotes,
  };
  state.history.push({
    waveId: state.waveIndex + 1,
    attacker: finalAttacker,
    damage: appliedDamage,
    correctPercentage: correctPct,
    isFinishingBlow,
  });
  state.updatedAt = now;
}

function advanceRoomIfNeeded(state: GlobalBattleRoom, now: number) {
  if (state.phase === 'voting' && state.waveStartTimestamp !== null) {
    if (now >= state.waveStartTimestamp + WAVE_DURATION_MS) {
      resolveCurrentWave(state, state.waveStartTimestamp + WAVE_DURATION_MS);
    }
  }
  if (state.phase === 'resolving' && state.resolveStartedAt !== null) {
    if (now >= state.resolveStartedAt + RESOLVE_DURATION_MS) {
      const battleOver =
        state.waveIndex >= TOTAL_WAVES - 1 || state.knightHp <= 0 || state.zombieHp <= 0;
      if (battleOver) {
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
    counts,
    totalVotes,
    percentages,
    lastResolution: state.lastResolution,
    history: state.history,
    serverTime: now,
    updatedAt: state.updatedAt,
  };
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '2mb' }));

  app.get('/api/battle', (_req, res) => {
    const now = Date.now();
    advanceRoomIfNeeded(room, now);
    res.setHeader('Cache-Control', 'no-store');
    res.json(serializeRoom(room, now));
  });

  app.post('/api/battle', (req, res) => {
    const now = Date.now();
    advanceRoomIfNeeded(room, now);
    const body = req.body || {};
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
      res.json(serializeRoom(room, now));
      return;
    }

    if (action === 'reset') {
      room = createFreshRoom(room.roundId + 1);
      room.updatedAt = now;
      res.json(serializeRoom(room, now));
      return;
    }

    if (action === 'force-next') {
      if (room.phase === 'voting') {
        resolveCurrentWave(room, now);
      } else if (room.phase === 'resolving') {
        const battleOver =
          room.waveIndex >= TOTAL_WAVES - 1 || room.knightHp <= 0 || room.zombieHp <= 0;
        if (battleOver) {
          room.phase = 'finished';
        } else {
          room.waveIndex += 1;
          room.phase = 'voting';
          room.waveStartTimestamp = now;
          room.resolveStartedAt = null;
        }
        room.updatedAt = now;
      }
      res.json(serializeRoom(room, now));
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
        // Independent write to voter's own path only (race-condition free & single-vote lock)
        if (!room.votes[waveKey][voterId]) {
          room.votes[waveKey][voterId] = choice;
          room.updatedAt = now;
        }
      }
      res.json(serializeRoom(room, now));
      return;
    }

    res.status(400).json({ error: 'Unknown action' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
