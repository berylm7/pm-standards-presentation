type VoteOptionKey = 'A' | 'B' | 'C';

interface StoredBattleSession {
  sessionId: string;
  waveIndex: number;
  roundNonce: number;
  questionText: string;
  options: Record<VoteOptionKey, string>;
  status: 'open' | 'resolved';
  votesByVoter: Record<string, VoteOptionKey>;
  updatedAt: number;
}

const globalStore = globalThis as unknown as {
  __pmBattleSessions?: Map<string, StoredBattleSession>;
};

if (!globalStore.__pmBattleSessions) {
  globalStore.__pmBattleSessions = new Map<string, StoredBattleSession>();
}

const battleSessions = globalStore.__pmBattleSessions;

function serializeSession(session: StoredBattleSession) {
  const counts: Record<VoteOptionKey, number> = { A: 0, B: 0, C: 0 };
  for (const choice of Object.values(session.votesByVoter)) {
    if (choice === 'A' || choice === 'B' || choice === 'C') {
      counts[choice] += 1;
    }
  }
  const total = counts.A + counts.B + counts.C;
  const pctA = total > 0 ? Math.round((counts.A / total) * 100) : 0;
  const pctB = total > 0 ? Math.round((counts.B / total) * 100) : 0;
  const pctC = total > 0 ? Math.max(0, 100 - pctA - pctB) : 0;

  return {
    sessionId: session.sessionId,
    waveIndex: session.waveIndex,
    roundNonce: session.roundNonce,
    questionText: session.questionText,
    options: session.options,
    status: session.status,
    counts,
    total,
    percentages: { A: pctA, B: pctB, C: pctC },
    updatedAt: session.updatedAt,
  };
}

export default function handler(req: any, res: any) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'GET') {
    const sessionId = String(req.query?.sessionId || '').trim().toUpperCase();
    if (!sessionId) {
      res.status(400).json({ error: 'Missing sessionId' });
      return;
    }
    const session = battleSessions.get(sessionId);
    if (!session) {
      res.status(404).json({ error: 'Session not found' });
      return;
    }
    res.status(200).json(serializeSession(session));
    return;
  }

  if (req.method === 'POST') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const action = String(body.action || '');
    const sessionId = String(body.sessionId || '').trim().toUpperCase();

    if (!sessionId) {
      res.status(400).json({ error: 'Missing sessionId' });
      return;
    }

    if (action === 'sync-presenter') {
      const waveIndex = Number(body.waveIndex ?? 0);
      const roundNonce = Number(body.roundNonce ?? 1);
      const existing = battleSessions.get(sessionId);
      const shouldReset =
        Boolean(body.resetCounts) ||
        !existing ||
        existing.waveIndex !== waveIndex ||
        existing.roundNonce !== roundNonce;

      const next: StoredBattleSession = {
        sessionId,
        waveIndex,
        roundNonce,
        questionText: String(body.questionText || existing?.questionText || ''),
        options: body.options || existing?.options || { A: 'A', B: 'B', C: 'C' },
        status: body.status === 'resolved' ? 'resolved' : 'open',
        votesByVoter: shouldReset ? {} : { ...existing!.votesByVoter },
        updatedAt: Date.now(),
      };
      battleSessions.set(sessionId, next);
      res.status(200).json(serializeSession(next));
      return;
    }

    if (action === 'cast-vote') {
      const choice = String(body.choice || '').toUpperCase() as VoteOptionKey;
      const voterId = String(body.voterId || '').trim() || `anon_${Date.now()}`;
      if (choice !== 'A' && choice !== 'B' && choice !== 'C') {
        res.status(400).json({ error: 'Invalid vote choice' });
        return;
      }

      const existing = battleSessions.get(sessionId);
      if (!existing) {
        const created: StoredBattleSession = {
          sessionId,
          waveIndex: Number(body.waveIndex ?? 0),
          roundNonce: Number(body.roundNonce ?? 1),
          questionText: '',
          options: { A: 'A', B: 'B', C: 'C' },
          status: 'open',
          votesByVoter: { [voterId]: choice },
          updatedAt: Date.now(),
        };
        battleSessions.set(sessionId, created);
        res.status(200).json(serializeSession(created));
        return;
      }

      if (existing.status === 'open') {
        existing.votesByVoter[voterId] = choice;
        existing.updatedAt = Date.now();
      }
      res.status(200).json(serializeSession(existing));
      return;
    }

    res.status(400).json({ error: 'Unknown action' });
    return;
  }

  res.status(405).json({ error: 'Method not allowed' });
}
