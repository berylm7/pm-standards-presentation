import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Swords,
  Shield,
  RotateCcw,
  Trophy,
  Play,
  Users,
  Sparkles,
  Flame,
  Zap,
  Wifi,
  WifiOff,
  CheckCircle2,
  Lock,
  Unlock,
  ArrowRight,
  ArrowLeft,
  X,
  Grid,
  AlertTriangle,
  Gavel,
} from 'lucide-react';
import { BATTLE_QUESTIONS, VoteOptionKey } from '../data/battleQuestions';
import {
  AllSessionVotesMap,
  SessionPlayersSnapshot,
  UnifiedBattleState,
  WaveVotesSnapshot,
  PRESENTER_PIN,
  TOTAL_WAVES,
  computeLeaderboard,
  createInitialBattleState,
  getOrCreatePersistentVoterId,
  getSavedPlayerProfile,
  getSavedPresenterUnlocked,
  isRealtimeDbReady,
  presenterAdvanceWave,
  presenterResetBattle,
  presenterResolveWave,
  presenterStartBattle,
  registerBattlePlayer,
  savePresenterUnlocked,
  submitStudentVote,
  subscribeAllSessionVotes,
  subscribeBattleState,
  subscribeConnectionStatus,
  subscribeSessionPlayers,
  subscribeWaveVotes,
} from '../services/battleVoteService';
import {
  BattleAvatarId,
  BattleAvatarSvg,
  pickRandomAvatarId,
} from './BattleAvatars';
import {
  FinishedLeaderboardPanel,
  HostLobbyRoster,
  PlayerRegistrationCard,
} from './BattlePlayerPanels';
import { BidiText } from './BidiText';

interface BattleOfStandardsGameProps {
  onExitBattle?: () => void;
  onOpenOverview?: () => void;
}

/**
 * CJ — Standards Champion Fighter Sprite (Right side of RTL Arena, flipped to face LEFT toward Big Smoke)
 */
const CjFighterSprite: React.FC<{
  state: 'idle' | 'attack' | 'hurt' | 'defeated';
  dominance: number;
  isWinner?: boolean;
}> = ({ state, dominance, isWinner }) => {
  const isLeading = (dominance > 0 || isWinner) && state !== 'defeated';
  const effectiveDom = isWinner ? 1 : dominance;
  const animClass =
    state === 'attack'
      ? 'animate-cj-attack'
      : state === 'hurt'
      ? 'animate-cj-hit'
      : state === 'defeated'
      ? 'opacity-35 translate-y-6 rotate-[22deg] grayscale transition-all duration-700 ease-out'
      : 'animate-cj-idle';

  const glowStrength = 12 + Math.round(effectiveDom * 20);

  return (
    <div className="relative flex flex-col items-center justify-end w-full h-full pb-1 sm:pb-2">
      {/* Grove Street Green/Gold Dominance Aura */}
      {isLeading && (
        <div
          className="pointer-events-none absolute inset-x-2 inset-y-1 rounded-full animate-soul-aura"
          style={{
            background: `radial-gradient(circle, rgba(245,158,11,${
              0.22 + effectiveDom * 0.28
            }) 0%, rgba(16,185,129,${0.24 + effectiveDom * 0.34}) 44%, transparent 72%)`,
            transform: `scale(${1.08 + effectiveDom * 0.22})`,
          }}
        />
      )}

      {/* Rising Grove Street Energy Sparks when CJ Leads */}
      {isLeading && (
        <div className="pointer-events-none absolute inset-0 overflow-visible z-20">
          <span className="absolute bottom-[24%] right-[24%] w-2 h-2 rounded-full bg-[#34D399] shadow-[0_0_10px_#10B981] animate-ember-1" />
          <span className="absolute bottom-[32%] left-[26%] w-2 h-2 rounded-full bg-[#FBBF24] shadow-[0_0_10px_#F59E0B] animate-ember-2" />
          <span className="absolute bottom-[18%] left-[48%] w-1.5 h-1.5 rounded-full bg-[#A7F3D0] shadow-[0_0_8px_#34D399] animate-ember-3" />
        </div>
      )}

      {/* Grounding Realistic Shadow beneath CJ's shoes */}
      <div
        className="pointer-events-none absolute bottom-0.5 sm:bottom-1.5 w-[64%] max-w-[130px] h-3.5 sm:h-4.5 rounded-full bg-black/80 blur-[4px] transition-opacity duration-500"
        style={{
          opacity: state === 'defeated' ? 0.35 : 0.85,
          boxShadow: isLeading ? '0 0 18px rgba(16,185,129,0.55)' : undefined,
        }}
      />

      {/* Animated Fighter Wrapper */}
      <div
        className={`relative z-10 h-[80%] max-h-[84%] flex items-end justify-center ${animClass}`}
      >
        <img
          src="/images/cj.png"
          alt="CJ — بطل المعايير"
          draggable={false}
          className="h-full w-auto max-w-full object-contain select-none pointer-events-none"
          style={{
            transform: 'scaleX(-1)',
            filter: isLeading
              ? `contrast(1.06) saturate(1.06) drop-shadow(0 0 ${glowStrength}px rgba(16, 185, 129, ${
                  0.55 + effectiveDom * 0.4
                })) drop-shadow(0 0 6px rgba(245, 158, 11, 0.5))`
              : 'contrast(1.05) drop-shadow(0 10px 16px rgba(0, 0, 0, 0.82))',
          }}
        />
      </div>
    </div>
  );
};

/**
 * Big Smoke — Chaos Boss Fighter Sprite (Left side of RTL Arena, flipped to face RIGHT with bat aimed at CJ)
 */
const BigSmokeFighterSprite: React.FC<{
  state: 'idle' | 'attack' | 'hurt' | 'defeated';
  dominance: number;
  isWinner?: boolean;
}> = ({ state, dominance, isWinner }) => {
  const isDominating = (dominance > 0 || isWinner) && state !== 'defeated';
  const effectiveDom = isWinner ? 1 : dominance;
  // Big Smoke is naturally bulkier/wider than CJ and grows even more intimidating when dominating
  const baseScale = state === 'defeated' ? 0.92 : 1.02 + effectiveDom * 0.1;

  const animClass =
    state === 'attack'
      ? 'animate-smoke-attack'
      : state === 'hurt'
      ? 'animate-smoke-hit'
      : state === 'defeated'
      ? 'opacity-35 translate-y-6 -rotate-[22deg] grayscale transition-all duration-700 ease-out'
      : isDominating
      ? 'animate-smoke-enraged'
      : 'animate-smoke-idle';

  const glowStrength = 14 + Math.round(effectiveDom * 22);

  return (
    <div
      className="relative flex flex-col items-center justify-end w-full h-full pb-1 sm:pb-2 transition-transform duration-500 ease-out origin-bottom"
      style={{ transform: `scale(${baseScale})` }}
    >
      {/* Dark Crimson Menacing Aura when Big Smoke Leads */}
      {isDominating && (
        <div
          className="pointer-events-none absolute inset-x-1 inset-y-0 rounded-full animate-soul-aura"
          style={{
            background: `radial-gradient(circle, rgba(239,68,68,${
              0.28 + effectiveDom * 0.34
            }) 0%, rgba(153,27,27,${0.26 + effectiveDom * 0.3}) 48%, transparent 74%)`,
            transform: `scale(${1.12 + effectiveDom * 0.2})`,
          }}
        />
      )}

      {/* Menacing Glow Around Big Smoke's Baseball Bat when Dominating */}
      {isDominating && (
        <div
          className="pointer-events-none absolute top-[12%] right-[22%] w-10 h-16 sm:w-14 sm:h-24 rounded-full blur-md animate-pulse z-20"
          style={{
            background:
              'radial-gradient(circle, rgba(249,115,22,0.7) 0%, rgba(239,68,68,0.45) 55%, transparent 78%)',
          }}
        />
      )}

      {/* Wider Realistic Ground Shadow beneath Big Smoke's shoes */}
      <div
        className="pointer-events-none absolute bottom-0.5 sm:bottom-1.5 w-[74%] max-w-[165px] h-4 sm:h-5 rounded-full bg-black/85 blur-[5px] transition-opacity duration-500"
        style={{
          opacity: state === 'defeated' ? 0.35 : 0.9,
          boxShadow: isDominating ? '0 0 20px rgba(239,68,68,0.6)' : undefined,
        }}
      />

      {/* Animated Fighter Wrapper (Taller & Broader than CJ, with safe headroom for dominance scale-up) */}
      <div
        className={`relative z-10 h-[86%] max-h-[88%] flex items-end justify-center ${animClass}`}
      >
        <img
          src="/images/big-smoke.png"
          alt="Big Smoke — زعيم الفوضى"
          draggable={false}
          className="h-full w-auto max-w-full object-contain select-none pointer-events-none"
          style={{
            transform: 'scaleX(-1)',
            filter: isDominating
              ? `contrast(1.08) saturate(1.08) drop-shadow(0 0 ${glowStrength}px rgba(239, 68, 68, ${
                  0.6 + effectiveDom * 0.38
                }))`
              : 'contrast(1.06) drop-shadow(0 12px 18px rgba(0, 0, 0, 0.85))',
          }}
        />
      </div>
    </div>
  );
};

/**
 * Center Phase Emblem (Strictly presenter-controlled — zero countdown timer)
 */
const PhaseStatusEmblem: React.FC<{
  phase: UnifiedBattleState['phase'];
  liveVoteCount: number;
  joinedPlayersCount: number;
}> = ({ phase, liveVoteCount, joinedPlayersCount }) => {
  return (
    <div className="relative flex flex-col items-center justify-center min-w-[56px] sm:min-w-[70px] h-11 sm:h-13 rounded-xl bg-[#0d1018]/95 border border-[#2b314a] px-2 shadow-[0_0_16px_rgba(56,189,248,0.14)] shrink-0">
      {phase === 'lobby' && (
        <>
          <div className="flex items-center gap-1 text-[#F59E0B] font-mono text-sm font-black tabular-nums leading-none">
            <Users className="w-3.5 h-3.5 shrink-0" />
            <span>{joinedPlayersCount}</span>
          </div>
          <span className="text-[8.5px] font-bold text-[#94A3B8] leading-tight">منضمون</span>
        </>
      )}
      {phase === 'voting' && (
        <>
          <div className="flex items-center gap-1 text-[#38BDF8] font-mono text-sm sm:text-base font-black tabular-nums leading-none">
            <Users className="w-3.5 h-3.5 shrink-0" />
            <span>{liveVoteCount}</span>
          </div>
          <span className="text-[8.5px] font-bold text-[#94A3B8] leading-tight">تصويت حي</span>
        </>
      )}
      {phase === 'result' && (
        <>
          <Gavel className="w-4 h-4 text-[#10B981]" />
          <span className="text-[9px] font-black text-[#10B981] leading-tight">النتيجة</span>
        </>
      )}
      {phase === 'finished' && (
        <>
          <Trophy className="w-4 h-4 text-[#F59E0B]" />
          <span className="text-[9px] font-black text-[#F59E0B] leading-tight">النهاية</span>
        </>
      )}
    </div>
  );
};

export const BattleOfStandardsGame: React.FC<BattleOfStandardsGameProps> = ({
  onExitBattle,
  onOpenOverview,
}) => {
  const [voterId] = useState<string>(() => getOrCreatePersistentVoterId());
  const [savedLocalProfile, setSavedLocalProfile] = useState(() => getSavedPlayerProfile());
  const [defaultAvatarId] = useState<BattleAvatarId>(
    () => getSavedPlayerProfile()?.avatarId ?? pickRandomAvatarId()
  );

  const [battle, setBattle] = useState<UnifiedBattleState>(() => createInitialBattleState('boot'));
  const [dbReady, setDbReady] = useState<boolean>(() => isRealtimeDbReady());
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [isBooting, setIsBooting] = useState<boolean>(true);

  // Real-time session players (`sessions/{sessionId}/players`)
  const [sessionPlayers, setSessionPlayers] = useState<SessionPlayersSnapshot>({
    playersMap: {},
    playersList: [],
  });
  const [playersLoadedSessionId, setPlayersLoadedSessionId] = useState<string>('');
  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  const [registrationError, setRegistrationError] = useState<string | null>(null);

  // Live isolated wave votes (`sessions/{sessionId}/votes/wave_{waveIndex}`)
  const [liveVotes, setLiveVotes] = useState<WaveVotesSnapshot>({
    voterMap: {},
    voteDetailsMap: {},
    counts: { A: 0, B: 0, C: 0 },
    totalVotes: 0,
    percentages: { A: 0, B: 0, C: 0 },
  });

  // All 8 waves' votes (subscribed ONLY in `finished` phase for Leaderboard)
  const [allSessionVotes, setAllSessionVotes] = useState<AllSessionVotesMap>({});

  // Optimistic student choice for current (sessionId + waveIndex)
  const [pendingVote, setPendingVote] = useState<{
    key: string;
    choice: VoteOptionKey;
  } | null>(null);
  const [isSubmittingVote, setIsSubmittingVote] = useState<boolean>(false);

  // Presenter PIN lock state (5273) & busy guard
  const [isPresenterUnlocked, setIsPresenterUnlocked] = useState<boolean>(() =>
    getSavedPresenterUnlocked()
  );
  const [pinModalOpen, setPinModalOpen] = useState<boolean>(false);
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<string>('');
  const [resetConfirmOpen, setResetConfirmOpen] = useState<boolean>(false);
  const [isActionBusy, setIsActionBusy] = useState<boolean>(false);

  // Combat visual animations (strictly deduplicated by unique `attackEventId`)
  const [shakeMode, setShakeMode] = useState<'none' | 'light' | 'heavy'>('none');
  const [knightAnim, setKnightAnim] = useState<'idle' | 'attack' | 'hurt'>('idle');
  const [bookAnim, setBookAnim] = useState<'idle' | 'attack' | 'hurt'>('idle');
  const [showCjStrike, setShowCjStrike] = useState<string | null>(null);
  const [showSmokeShockwave, setShowSmokeShockwave] = useState<string | null>(null);
  const [knightDamagePopup, setKnightDamagePopup] = useState<{
    label: string;
    key: string;
  } | null>(null);
  const [bookDamagePopup, setBookDamagePopup] = useState<{
    label: string;
    key: string;
  } | null>(null);

  const lastAnimatedAttackIdRef = useRef<string>('');

  // 1. Subscribe to Firebase `.info/connected` and Single Source of Truth `battleState`
  useEffect(() => {
    if (!isRealtimeDbReady()) {
      setDbReady(false);
      setIsBooting(false);
      setSyncError('قاعدة البيانات اللحظية غير مهيأة في متغيرات البيئة.');
      return;
    }

    setDbReady(true);

    const unsubConn = subscribeConnectionStatus((connected) => {
      setIsConnected(connected);
    });

    const unsubState = subscribeBattleState(
      (nextState) => {
        setBattle(nextState);
        setSyncError(null);
        setIsBooting(false);
      },
      (err) => {
        setSyncError(err.message || 'تعذر الاتصال بقاعدة البيانات اللحظية.');
        setIsBooting(false);
      }
    );

    return () => {
      unsubConn();
      unsubState();
    };
  }, []);

  // 2. Subscribe to registered players in current session: `sessions/{sessionId}/players`
  useEffect(() => {
    if (!dbReady || !battle.sessionId || battle.sessionId === 'boot') {
      setSessionPlayers({ playersMap: {}, playersList: [] });
      setPlayersLoadedSessionId('');
      return;
    }

    const activeSid = battle.sessionId;
    const unsubPlayers = subscribeSessionPlayers(activeSid, (snap) => {
      setSessionPlayers(snap);
      setPlayersLoadedSessionId(activeSid);
    });

    return () => {
      unsubPlayers();
    };
  }, [dbReady, battle.sessionId]);

  // 3. Subscribe to isolated wave votes path: `sessions/{sessionId}/votes/wave_{waveIndex}`
  useEffect(() => {
    if (!dbReady || !battle.sessionId || battle.sessionId === 'boot') {
      setLiveVotes({
        voterMap: {},
        voteDetailsMap: {},
        counts: { A: 0, B: 0, C: 0 },
        totalVotes: 0,
        percentages: { A: 0, B: 0, C: 0 },
      });
      return;
    }

    const unsubVotes = subscribeWaveVotes(battle.sessionId, battle.waveIndex, (snap) => {
      setLiveVotes(snap);
    });

    return () => {
      unsubVotes();
    };
  }, [dbReady, battle.sessionId, battle.waveIndex]);

  // 4. Subscribe to ALL session votes ONLY in `finished` phase for Leaderboard ranking
  useEffect(() => {
    if (
      !dbReady ||
      battle.phase !== 'finished' ||
      !battle.sessionId ||
      battle.sessionId === 'boot'
    ) {
      setAllSessionVotes({});
      return;
    }

    const unsubAllVotes = subscribeAllSessionVotes(battle.sessionId, (votesMap) => {
      setAllSessionVotes(votesMap);
    });

    return () => {
      unsubAllVotes();
    };
  }, [dbReady, battle.phase, battle.sessionId]);

  // 5. Clear optimistic pending vote & old popups whenever session or wave changes
  const currentWaveKey = `${battle.sessionId}_${battle.waveIndex}`;
  useEffect(() => {
    setPendingVote(null);
    setIsSubmittingVote(false);
    if (battle.phase === 'lobby' || battle.phase === 'voting') {
      setKnightDamagePopup(null);
      setBookDamagePopup(null);
    }
  }, [currentWaveKey, battle.phase]);

  // 6. Fire synchronized combat animation ONCE per unique `attackEventId`
  const latestAttackId =
    battle.phase === 'result' && battle.lastResolution
      ? battle.lastResolution.attackEventId
      : '';

  useEffect(() => {
    if (!latestAttackId || !battle.lastResolution) return;
    if (lastAnimatedAttackIdRef.current === latestAttackId) return;
    lastAnimatedAttackIdRef.current = latestAttackId;

    const res = battle.lastResolution;

    if (res.struckTarget === 'both') {
      setShakeMode('heavy');
      setKnightAnim('attack');
      setBookAnim('attack');
      setShowCjStrike(latestAttackId);
      setShowSmokeShockwave(latestAttackId);
      setKnightDamagePopup({
        label: res.knightDamageTaken > 0 ? `-${res.knightDamageTaken} HP` : '20 HP',
        key: latestAttackId,
      });
      setBookDamagePopup({
        label: res.bookDamageTaken > 0 ? `-${res.bookDamageTaken} HP` : '20 HP',
        key: latestAttackId,
      });
    } else if (res.struckTarget === 'book') {
      setShakeMode('light');
      setKnightAnim('attack');
      setBookAnim('hurt');
      setShowCjStrike(latestAttackId);
      setBookDamagePopup({
        label:
          res.bookDamageTaken > 0
            ? `-${res.bookDamageTaken} HP${res.isFinishingBlow ? ' KO!' : ''}`
            : 'درع 15 HP!',
        key: latestAttackId,
      });
    } else {
      setShakeMode('heavy');
      setBookAnim('attack');
      setKnightAnim('hurt');
      setShowSmokeShockwave(latestAttackId);
      setKnightDamagePopup({
        label:
          res.knightDamageTaken > 0
            ? `-${res.knightDamageTaken} HP${res.isFinishingBlow ? ' KO!' : ''}`
            : 'درع 15 HP!',
        key: latestAttackId,
      });
    }

    const fxCleanupTimer = window.setTimeout(() => {
      setShakeMode('none');
      setKnightAnim('idle');
      setBookAnim('idle');
      setShowCjStrike(null);
      setShowSmokeShockwave(null);
    }, 940);

    return () => {
      window.clearTimeout(fxCleanupTimer);
    };
  }, [latestAttackId, battle.lastResolution]);

  // Compute deterministic leaderboard for finished phase (handles 40+ players in <1ms)
  const leaderboard = useMemo(
    () =>
      battle.phase === 'finished'
        ? computeLeaderboard(sessionPlayers.playersMap, allSessionVotes)
        : [],
    [battle.phase, sessionPlayers.playersMap, allSessionVotes]
  );

  // Player registration handler
  const handleRegisterPlayer = async (name: string, avatarId: BattleAvatarId) => {
    if (!battle.sessionId || battle.sessionId === 'boot' || isRegistering) return;
    setIsRegistering(true);
    setRegistrationError(null);
    try {
      const registered = await registerBattlePlayer({
        sessionId: battle.sessionId,
        voterId,
        name,
        avatarId,
      });
      setSavedLocalProfile({
        voterId: registered.voterId,
        name: registered.name,
        avatarId: registered.avatarId,
        lastSessionId: battle.sessionId,
      });
    } catch (err) {
      setRegistrationError(
        err instanceof Error ? err.message : 'تعذر تسجيل اللاعب، حاول مرة أخرى.'
      );
    } finally {
      setIsRegistering(false);
    }
  };

  // Presenter PIN verification (5273)
  const handleVerifyPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === PRESENTER_PIN) {
      setIsPresenterUnlocked(true);
      savePresenterUnlocked(true);
      setPinModalOpen(false);
      setPinInput('');
      setPinError('');
    } else {
      setPinError('رمز غير صحيح! أدخل رمز المُقدّم (5273).');
    }
  };

  // Presenter Actions (strictly authenticated + busy-guarded + atomic RTDB transactions)
  const handleStartBattle = async () => {
    if (!isPresenterUnlocked || isActionBusy) return;
    setIsActionBusy(true);
    try {
      lastAnimatedAttackIdRef.current = '';
      setKnightDamagePopup(null);
      setBookDamagePopup(null);
      await presenterStartBattle(PRESENTER_PIN);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'تعذر بدء المعركة.');
    } finally {
      setIsActionBusy(false);
    }
  };

  const handleResolveWave = async () => {
    if (!isPresenterUnlocked || isActionBusy || battle.phase !== 'voting') return;
    setIsActionBusy(true);
    try {
      await presenterResolveWave({
        pin: PRESENTER_PIN,
        sessionId: battle.sessionId,
        waveIndex: battle.waveIndex,
      });
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'تعذر حسم السؤال.');
    } finally {
      setIsActionBusy(false);
    }
  };

  const handleAdvanceWave = async () => {
    if (!isPresenterUnlocked || isActionBusy || battle.phase !== 'result') return;
    setIsActionBusy(true);
    try {
      await presenterAdvanceWave({
        pin: PRESENTER_PIN,
        sessionId: battle.sessionId,
        waveIndex: battle.waveIndex,
      });
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'تعذر الانتقال للمرحلة التالية.');
    } finally {
      setIsActionBusy(false);
    }
  };

  const handleConfirmReset = async () => {
    if (!isPresenterUnlocked || isActionBusy) return;
    setIsActionBusy(true);
    try {
      lastAnimatedAttackIdRef.current = '';
      setKnightDamagePopup(null);
      setBookDamagePopup(null);
      setPendingVote(null);
      await presenterResetBattle(PRESENTER_PIN);
      setResetConfirmOpen(false);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'تعذر إعادة تعيين اللعبة.');
    } finally {
      setIsActionBusy(false);
    }
  };

  // Student Vote Action (isolated path + strictly one vote per wave + responseMs)
  const savedVoteFromDb: VoteOptionKey | null = liveVotes.voterMap[voterId] ?? null;
  const lockedChoice: VoteOptionKey | null =
    savedVoteFromDb ?? (pendingVote?.key === currentWaveKey ? pendingVote.choice : null);

  const handleVoteOption = async (choice: VoteOptionKey) => {
    if (
      battle.phase !== 'voting' ||
      lockedChoice !== null ||
      isSubmittingVote ||
      !battle.sessionId ||
      battle.sessionId === 'boot'
    ) {
      return;
    }
    setIsSubmittingVote(true);
    setPendingVote({ key: currentWaveKey, choice });
    try {
      const res = await submitStudentVote({
        sessionId: battle.sessionId,
        waveIndex: battle.waveIndex,
        voterId,
        choice,
        waveOpenedAt: battle.waveOpenedAt,
      });
      if (res.savedChoice) {
        setPendingVote({ key: currentWaveKey, choice: res.savedChoice });
      }
    } catch {
      setPendingVote(null);
    } finally {
      setIsSubmittingVote(false);
    }
  };

  const registeredPlayer = sessionPlayers.playersMap[voterId] ?? null;
  const isPlayersSnapshotReady =
    battle.sessionId !== 'boot' && playersLoadedSessionId === battle.sessionId;
  const needsRegistration =
    !isBooting &&
    !isPresenterUnlocked &&
    battle.phase !== 'finished' &&
    isPlayersSnapshotReady &&
    registeredPlayer === null;

  const isReturningPlayer = Boolean(
    savedLocalProfile &&
      savedLocalProfile.name.trim().length >= 2 &&
      savedLocalProfile.lastSessionId &&
      savedLocalProfile.lastSessionId !== battle.sessionId
  );

  const currentQuestion = BATTLE_QUESTIONS[battle.waveIndex] || BATTLE_QUESTIONS[0];
  const isFinalWave = battle.waveIndex >= TOTAL_WAVES - 1;
  const displayQuestionNumber =
    battle.phase === 'finished' ? TOTAL_WAVES : Math.min(battle.waveIndex + 1, TOTAL_WAVES);
  const remainingQuestions =
    battle.phase === 'finished' ? 0 : Math.max(0, TOTAL_WAVES - displayQuestionNumber);

  const knightDominance =
    battle.knightHp > battle.bookHp ? Math.min(1, (battle.knightHp - battle.bookHp) / 45) : 0;
  const bookDominance =
    battle.bookHp > battle.knightHp ? Math.min(1, (battle.bookHp - battle.knightHp) / 45) : 0;

  const activeResolution =
    battle.phase === 'result' &&
    battle.lastResolution &&
    battle.lastResolution.waveIndex === battle.waveIndex
      ? battle.lastResolution
      : null;

  const displayedPercentages: Record<VoteOptionKey, number> = activeResolution
    ? activeResolution.percentages
    : { A: 0, B: 0, C: 0 };

  const combatBannerText = activeResolution
    ? activeResolution.finalOutcome === 'draw'
      ? `⚖️ تصادم نهائي متكافئ! (${battle.knightWins} فوز لـ CJ مقابل ${battle.bookWins} لـ Big Smoke) — تساوي الصحة 20 HP مقابل 20 HP!`
      : activeResolution.finalOutcome === 'knight-win'
      ? `⚡ الضربة القاضية! CJ يُنهي كامل صحة Big Smoke (-${activeResolution.bookDamageTaken} HP) بحصيلة ${battle.knightWins} من ${TOTAL_WAVES}!`
      : activeResolution.finalOutcome === 'book-win'
      ? `💥 الضربة القاضية! Big Smoke يُسقط CJ بالمضرب (-${activeResolution.knightDamageTaken} HP) بحصيلة ${battle.bookWins} من ${TOTAL_WAVES}!`
      : activeResolution.struckTarget === 'book'
      ? `🥊 هجوم CJ! (${activeResolution.correctPercentage}% صواب من ${activeResolution.totalVotes} صوت) ← Big Smoke -${activeResolution.bookDamageTaken} HP`
      : `🏏 ضربة Big Smoke بالمضرب! (${activeResolution.correctPercentage}% صواب من ${activeResolution.totalVotes} صوت) ← CJ -${activeResolution.knightDamageTaken} HP`
    : battle.phase === 'voting'
    ? lockedChoice
      ? `تم تسجيل إجابتك (${lockedChoice}) — عدد المصوتين الآن: ${liveVotes.totalVotes}`
      : isFinalWave
      ? 'السؤال العاشر الحاسم مفتوح الآن! ساعد CJ قبل حسم المُقدّم.'
      : `التصويت مفتوح الآن — اختر إجابتك (المصوتون حتى الآن: ${liveVotes.totalVotes})`
    : battle.phase === 'finished'
    ? 'انتهت جميع الأسئلة العشرة — لوحة الترتيب النهائية ثابتة حتى إعادة التعيين من المُقدّم.'
    : 'ساحة معركة المعايير — CJ (بطل المعايير) ضد Big Smoke (زعيم الفوضى)';

  const avgAccuracy =
    battle.history.length > 0
      ? Math.round(
          battle.history.reduce((acc, h) => acc + h.correctPercentage, 0) / battle.history.length
        )
      : 0;

  return (
    <div
      dir="rtl"
      className="relative w-screen max-w-[100vw] h-[100dvh] max-h-[100dvh] overflow-hidden bg-[#08090d] text-[#F8FAFC] flex flex-col p-1.5 sm:p-2.5 lg:px-5 lg:py-2.5 gap-1.5 sm:gap-2 select-none animate-fadeIn"
    >
      {/* FULL DARK FANTASY ATMOSPHERIC BACKDROP */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(30,41,59,0.42) 0%, rgba(8,9,13,0.98) 65%)',
        }}
      />
      <div
        className="pointer-events-none absolute -inset-x-10 top-10 h-64 blur-3xl animate-fog-drift"
        style={{
          background:
            'linear-gradient(90deg, rgba(147,51,234,0.16) 0%, rgba(15,23,42,0.08) 50%, rgba(56,189,248,0.16) 100%)',
        }}
      />
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <span className="absolute top-[22%] right-[16%] w-1.5 h-1.5 rounded-full bg-[#38BDF8] shadow-[0_0_10px_#38BDF8] animate-mote-1" />
        <span className="absolute top-[36%] left-[18%] w-1.5 h-1.5 rounded-full bg-[#C084FC] shadow-[0_0_10px_#C084FC] animate-mote-2" />
        <span className="absolute top-[48%] right-[35%] w-1 h-1 rounded-full bg-[#E0F2FE] shadow-[0_0_8px_#E0F2FE] animate-mote-3" />
        <span className="absolute top-[28%] left-[42%] w-1 h-1 rounded-full bg-[#F87171] shadow-[0_0_8px_#F87171] animate-mote-4" />
      </div>

      {/* =================================================================
          MODE A: PLAYER REGISTRATION GATE (BEFORE ENTERING BATTLE)
         ================================================================= */}
      {needsRegistration ? (
        <div className="relative z-10 flex-1 min-h-0 w-full flex flex-col gap-1.5">
          {/* Compact Top Bar */}
          <div className="flex items-center justify-between gap-2 text-[10px] sm:text-xs shrink-0 px-1">
            <div className="flex items-center gap-1.5">
              {onExitBattle && (
                <button
                  type="button"
                  onClick={onExitBattle}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#15192b] hover:bg-[#1e243d] border border-[#2d3554] text-[#E2E8F0] font-bold cursor-pointer"
                >
                  <ArrowRight className="w-3 h-3 text-[#38BDF8]" />
                  <span>العرض</span>
                </button>
              )}
              <span
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border font-bold ${
                  isConnected
                    ? 'bg-[#10B981]/15 border-[#10B981]/40 text-[#10B981]'
                    : 'bg-[#F59E0B]/15 border-[#F59E0B]/40 text-[#F59E0B]'
                }`}
              >
                {isConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                <span>{isConnected ? 'مزامنة لحظية' : 'جاري الاتصال'}</span>
              </span>
            </div>
            <span className="text-[11px] font-black text-[#F59E0B]">معركة المعايير</span>
          </div>

          <PlayerRegistrationCard
            initialName={savedLocalProfile?.name ?? ''}
            initialAvatarId={savedLocalProfile?.avatarId ?? defaultAvatarId}
            isReturningPlayer={isReturningPlayer}
            joinedCount={sessionPlayers.playersList.length}
            isConnected={isConnected}
            isSubmitting={isRegistering}
            errorText={registrationError || syncError}
            onSubmitJoin={handleRegisterPlayer}
            onOpenPresenterPin={() => {
              setPinModalOpen(true);
              setPinError('');
            }}
          />
        </div>
      ) : battle.phase === 'finished' ? (
        /* =================================================================
           MODE B: FINISHED SCREEN — VICTORY + TOP 3 PODIUM + 40+ LEADERBOARD
           ================================================================= */
        <div className="relative z-10 flex-1 min-h-0 w-full flex flex-col gap-1.5 overflow-hidden">
          {/* Compact Top Navigation & Controls */}
          <div className="flex items-center justify-between gap-1.5 text-[10px] sm:text-xs shrink-0 px-0.5">
            <div className="flex items-center gap-1.5 min-w-0">
              {onExitBattle && (
                <button
                  type="button"
                  onClick={onExitBattle}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#15192b] hover:bg-[#1e243d] border border-[#2d3554] text-[#E2E8F0] font-bold cursor-pointer shrink-0"
                >
                  <ArrowRight className="w-3 h-3 text-[#38BDF8]" />
                  <span>العرض</span>
                </button>
              )}
              {onOpenOverview && (
                <button
                  type="button"
                  onClick={onOpenOverview}
                  className="hidden sm:inline-flex items-center justify-center p-1 rounded-lg bg-[#15192b] hover:bg-[#1e243d] border border-[#2d3554] text-[#C084FC] cursor-pointer"
                  title="فهرس الشرائح (G)"
                >
                  <Grid className="w-3.5 h-3.5" />
                </button>
              )}
              <span
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border font-bold shrink-0 ${
                  isConnected
                    ? 'bg-[#10B981]/15 border-[#10B981]/40 text-[#10B981]'
                    : 'bg-[#F59E0B]/15 border-[#F59E0B]/40 text-[#F59E0B]'
                }`}
              >
                {isConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                <span className="hidden sm:inline">{isConnected ? 'مزامنة لحظية' : 'جاري الاتصال'}</span>
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {isPresenterUnlocked ? (
                <>
                  <button
                    type="button"
                    disabled={isActionBusy}
                    onClick={() => setResetConfirmOpen(true)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#2a1220] hover:bg-[#3f182d] border border-[#EF4444]/50 text-[#FCA5A5] font-bold cursor-pointer disabled:opacity-50"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPresenterUnlocked(false);
                      savePresenterUnlocked(false);
                    }}
                    className="inline-flex items-center gap-1 px-1.5 py-1 rounded-lg bg-[#15192b] border border-[#10B981]/50 text-[#10B981] font-bold cursor-pointer"
                  >
                    <Unlock className="w-3 h-3" />
                    <span className="hidden sm:inline">المُقدّم</span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setPinModalOpen(true);
                    setPinError('');
                  }}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#15192b] hover:bg-[#1e243d] border border-[#F59E0B]/50 text-[#F59E0B] font-bold cursor-pointer"
                >
                  <Lock className="w-3 h-3" />
                  <span>دخول المُقدّم</span>
                </button>
              )}
            </div>
          </div>

          <FinishedLeaderboardPanel
            battle={battle}
            leaderboard={leaderboard}
            currentVoterId={voterId}
            isPresenterUnlocked={isPresenterUnlocked}
            isActionBusy={isActionBusy}
            avgAccuracy={avgAccuracy}
            onRequestReset={() => setResetConfirmOpen(true)}
          />
        </div>
      ) : (
        /* =================================================================
           MODE C: ACTIVE BATTLE ARENA (`lobby` | `voting` | `result`)
           ================================================================= */
        <>
          {/* TOP SECTION (56% OF 100dvh): ARENA + HUD + HP BARS + CHARACTERS */}
          <section
            className={`relative z-10 h-[56%] min-h-0 w-full rounded-2xl bg-gradient-to-b from-[#111422]/90 via-[#0b0d15]/95 to-[#08090d] border border-[#252b44] px-2 sm:px-5 py-1.5 sm:py-2 shadow-[0_0_40px_rgba(0,0,0,0.85)] flex flex-col justify-between overflow-hidden ${
              shakeMode === 'heavy'
                ? 'animate-arena-heavy-shake border-[#EF4444]'
                : shakeMode === 'light'
                ? 'animate-arena-shake border-[#10B981]'
                : ''
            }`}
          >
            <div
              className="pointer-events-none absolute inset-0 transition-opacity duration-500"
              style={{
                background:
                  knightDominance > 0
                    ? `radial-gradient(circle at 76% 58%, rgba(16,185,129,${
                        0.18 + knightDominance * 0.22
                      }), transparent 55%)`
                    : bookDominance > 0
                    ? `radial-gradient(circle at 24% 58%, rgba(239,68,68,${
                        0.2 + bookDominance * 0.24
                      }), transparent 58%)`
                    : 'radial-gradient(circle at 50% 62%, rgba(16,185,129,0.08), transparent 60%)',
              }}
            />

            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 opacity-30"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #313958 1px, transparent 1px), linear-gradient(to bottom, #313958 1px, transparent 1px)',
                backgroundSize: '28px 14px',
              }}
            />

            {/* ROW 1: NAVIGATION + REALTIME SYNC + PLAYER CHIP / PRESENTER CONTROLS */}
            <div className="relative z-20 flex items-center justify-between gap-1 text-[10px] sm:text-xs shrink-0 min-w-0">
              <div className="flex items-center gap-1 sm:gap-1.5 min-w-0">
                {onExitBattle && (
                  <button
                    type="button"
                    onClick={onExitBattle}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#15192b] hover:bg-[#1e243d] border border-[#2d3554] text-[#E2E8F0] font-bold cursor-pointer transition-colors shrink-0"
                    title="العودة إلى العرض الأكاديمي"
                  >
                    <ArrowRight className="w-3 h-3 text-[#38BDF8] shrink-0" />
                    <span className="hidden xs:inline sm:inline truncate">العرض</span>
                  </button>
                )}
                {onOpenOverview && (
                  <button
                    type="button"
                    onClick={onOpenOverview}
                    className="hidden sm:inline-flex items-center justify-center p-1 rounded-lg bg-[#15192b] hover:bg-[#1e243d] border border-[#2d3554] text-[#C084FC] cursor-pointer"
                    title="فهرس الشرائح (G)"
                  >
                    <Grid className="w-3.5 h-3.5" />
                  </button>
                )}
                <span
                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border font-bold shrink-0 ${
                    isConnected
                      ? 'bg-[#10B981]/15 border-[#10B981]/40 text-[#10B981]'
                      : 'bg-[#F59E0B]/15 border-[#F59E0B]/40 text-[#F59E0B]'
                  }`}
                >
                  {isConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                  <span className="hidden md:inline">
                    {isConnected ? 'مزامنة لحظية' : 'جاري الاتصال'}
                  </span>
                </span>
                {registeredPlayer && !isPresenterUnlocked && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-[#151b30] border border-[#38BDF8]/40 text-[#E0F2FE] font-bold min-w-0 max-w-[130px] sm:max-w-[170px]">
                    <BattleAvatarSvg avatarId={registeredPlayer.avatarId} className="w-4 h-4" />
                    <span className="truncate">{registeredPlayer.name}</span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                {isPresenterUnlocked ? (
                  <>
                    <button
                      type="button"
                      disabled={isActionBusy}
                      onClick={() => setResetConfirmOpen(true)}
                      title="إعادة تعيين اللعبة من الصفر (Reset)"
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#2a1220] hover:bg-[#3f182d] border border-[#EF4444]/50 text-[#FCA5A5] font-bold cursor-pointer disabled:opacity-50"
                    >
                      <RotateCcw className="w-3 h-3 shrink-0" />
                      <span>Reset</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsPresenterUnlocked(false);
                        savePresenterUnlocked(false);
                      }}
                      title="قفل وضع المُقدّم"
                      className="inline-flex items-center gap-1 px-1.5 py-1 rounded-lg bg-[#15192b] border border-[#10B981]/50 text-[#10B981] font-bold cursor-pointer"
                    >
                      <Unlock className="w-3 h-3" />
                      <span className="hidden sm:inline">المُقدّم</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setPinModalOpen(true);
                      setPinError('');
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#15192b] hover:bg-[#1e243d] border border-[#F59E0B]/50 text-[#F59E0B] font-bold cursor-pointer transition-colors"
                  >
                    <Lock className="w-3 h-3 shrink-0" />
                    <span>دخول المُقدّم</span>
                  </button>
                )}
              </div>
            </div>

            {/* ROW 2: ALWAYS-VISIBLE GLOBAL HUD */}
            <div className="relative z-20 flex flex-wrap items-center justify-between gap-1.5 bg-[#121626]/90 border border-[#272f4d] rounded-xl px-2.5 py-1 mt-1 shrink-0 text-[10.5px] sm:text-xs font-bold">
              <div className="flex items-center gap-1.5 text-[#F8FAFC]">
                <span className="w-2 h-2 rounded-full bg-[#F59E0B] shrink-0" />
                <span className="tabular-nums">
                  السؤال <strong className="text-[#F59E0B] font-mono">{displayQuestionNumber}</strong> من{' '}
                  <strong className="font-mono">{TOTAL_WAVES}</strong> • المتبقي:{' '}
                  <strong className="text-[#38BDF8] font-mono">{remainingQuestions}</strong>
                </span>
              </div>

              <div className="flex items-center gap-2 font-black tabular-nums">
                <span className="text-[#10B981]">
                  فوز CJ: <strong className="font-mono text-[#FFFFFF]">{battle.knightWins}</strong>
                </span>
                <span className="text-[#475569]">|</span>
                <span className="text-[#F97316]">
                  فوز Big Smoke: <strong className="font-mono text-[#FFFFFF]">{battle.bookWins}</strong>
                </span>
              </div>
            </div>

            {/* ROW 3: MOBILE-SAFE HP BARS + CENTER PHASE EMBLEM */}
            <div className="relative z-20 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-4 w-full mt-1 shrink-0">
              <div className="min-w-0 w-full space-y-0.5">
                <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs font-black min-w-0">
                  <span className="flex items-center gap-1 text-[#6EE7B7] truncate min-w-0">
                    <Shield className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                    <span className="sm:hidden truncate">CJ</span>
                    <span className="hidden sm:inline truncate">CJ — بطل المعايير</span>
                    {knightDominance > 0 && <Zap className="w-3 h-3 text-[#F59E0B] shrink-0 animate-pulse" />}
                  </span>
                  <span dir="ltr" className="font-mono text-[#FFFFFF] shrink-0 tabular-nums">
                    {battle.knightHp} HP
                  </span>
                </div>
                <div className="w-full h-2.5 sm:h-3 bg-[#15192b] rounded-full overflow-hidden border border-[#2b3454] p-0.5 shadow-inner">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      battle.knightHp > 50
                        ? 'bg-gradient-to-l from-[#10B981] to-[#F59E0B] shadow-[0_0_8px_#10B981]'
                        : battle.knightHp > 25
                        ? 'bg-[#F59E0B]'
                        : 'bg-[#EF4444]'
                    }`}
                    style={{ width: `${battle.knightHp}%` }}
                  />
                </div>
              </div>

              <PhaseStatusEmblem
                phase={battle.phase}
                liveVoteCount={liveVotes.totalVotes}
                joinedPlayersCount={sessionPlayers.playersList.length}
              />

              <div className="min-w-0 w-full space-y-0.5">
                <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs font-black min-w-0">
                  <span className="flex items-center gap-1 text-[#FDBA74] truncate min-w-0">
                    <span className="sm:hidden truncate">Big Smoke</span>
                    <span className="hidden sm:inline truncate">Big Smoke — زعيم الفوضى</span>
                    {bookDominance > 0 && <Flame className="w-3 h-3 text-[#EF4444] shrink-0 animate-pulse" />}
                  </span>
                  <span dir="ltr" className="font-mono text-[#FFFFFF] shrink-0 tabular-nums">
                    {battle.bookHp} HP
                  </span>
                </div>
                <div className="w-full h-2.5 sm:h-3 bg-[#15192b] rounded-full overflow-hidden border border-[#4a2222] p-0.5 shadow-inner">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#EF4444] to-[#F97316] shadow-[0_0_8px_#EF4444] transition-all duration-500"
                    style={{ width: `${battle.bookHp}%` }}
                  />
                </div>
              </div>
            </div>

            {/* ROW 4: CHARACTERS STAGE (CJ ON RIGHT FACING LEFT vs BIG SMOKE ON LEFT FACING RIGHT) */}
            <div className="relative z-10 flex-1 min-h-0 w-full flex items-end justify-between px-2 sm:px-10 lg:px-24 overflow-hidden">
              {/* CJ — Standards Champion (Right in RTL) */}
              <div className="relative w-[46%] max-w-[235px] h-full flex items-end justify-center">
                {knightDamagePopup && (
                  <div
                    key={knightDamagePopup.key}
                    dir="ltr"
                    className="absolute top-2 left-1/2 z-30 pointer-events-none font-mono text-xl sm:text-3xl font-black text-[#EF4444] drop-shadow-[0_3px_10px_rgba(0,0,0,0.95)] animate-float-damage whitespace-nowrap"
                  >
                    {knightDamagePopup.label}
                  </div>
                )}

                {/* Big Smoke Red/Orange Heavy Bat Shockwave Explosion hitting CJ */}
                {showSmokeShockwave !== null && (
                  <svg
                    key={showSmokeShockwave}
                    viewBox="0 0 150 150"
                    className="absolute inset-0 m-auto w-36 h-36 sm:w-52 sm:h-52 z-30 pointer-events-none animate-smoke-shockwave"
                    style={{ filter: 'drop-shadow(0 0 16px #EF4444)' }}
                  >
                    <circle cx="75" cy="75" r="54" fill="rgba(239,68,68,0.22)" stroke="#EF4444" strokeWidth="7" strokeDasharray="18 8" />
                    <circle cx="75" cy="75" r="34" fill="rgba(249,115,22,0.34)" stroke="#F97316" strokeWidth="6" />
                    <polygon points="75,14 84,52 122,42 94,72 132,96 88,92 84,134 66,94 24,104 54,74 22,48 64,54" fill="#FDE047" fillOpacity="0.85" />
                  </svg>
                )}

                <CjFighterSprite
                  state={battle.knightHp === 0 ? 'defeated' : knightAnim}
                  dominance={knightDominance}
                  isWinner={battle.bookHp === 0 && battle.knightHp > 0}
                />
              </div>

              {/* Big Smoke — Chaos Boss (Left in RTL) */}
              <div className="relative w-[48%] max-w-[260px] h-full flex items-end justify-center">
                {bookDamagePopup && (
                  <div
                    key={bookDamagePopup.key}
                    dir="ltr"
                    className="absolute top-2 left-1/2 z-30 pointer-events-none font-mono text-xl sm:text-3xl font-black text-[#10B981] drop-shadow-[0_3px_10px_rgba(0,0,0,0.95)] animate-float-damage whitespace-nowrap"
                  >
                    {bookDamagePopup.label}
                  </div>
                )}

                {/* CJ Green/Gold Grove Street Rapid Combo Impact Wave hitting Big Smoke */}
                {showCjStrike !== null && (
                  <>
                    <svg
                      key={`${showCjStrike}-1`}
                      viewBox="0 0 150 150"
                      className="absolute inset-0 m-auto w-36 h-36 sm:w-52 sm:h-52 z-30 pointer-events-none animate-cj-strike"
                      style={{ filter: 'drop-shadow(0 0 14px #10B981)' }}
                    >
                      <circle cx="75" cy="75" r="46" fill="rgba(16,185,129,0.24)" stroke="#10B981" strokeWidth="6" />
                      <path d="M 18 106 Q 68 38 134 26" stroke="#FBBF24" strokeWidth="10" fill="none" strokeLinecap="round" />
                      <path d="M 28 118 Q 82 54 132 44" stroke="#34D399" strokeWidth="6" fill="none" strokeLinecap="round" />
                      <polygon points="75,28 84,60 116,58 90,78 102,112 75,90 48,112 60,78 34,58 66,60" fill="#FEF08A" fillOpacity="0.9" />
                    </svg>
                    <svg
                      key={`${showCjStrike}-2`}
                      viewBox="0 0 140 140"
                      className="absolute inset-0 m-auto w-36 h-36 sm:w-52 sm:h-52 z-30 pointer-events-none animate-slash-two"
                      style={{ filter: 'drop-shadow(0 0 14px #F59E0B)' }}
                    >
                      <path d="M 18 28 Q 72 64 124 114" stroke="#F59E0B" strokeWidth="9" fill="none" strokeLinecap="round" />
                      <path d="M 12 42 Q 66 78 116 122" stroke="#10B981" strokeWidth="5" fill="none" strokeLinecap="round" />
                    </svg>
                  </>
                )}

                <BigSmokeFighterSprite
                  state={battle.bookHp === 0 ? 'defeated' : bookAnim}
                  dominance={bookDominance}
                  isWinner={battle.knightHp === 0 && battle.bookHp > 0}
                />
              </div>
            </div>

            {/* ROW 5: ARENA COMBAT NARRATION STRIP */}
            <div className="relative z-20 mx-auto max-w-3xl w-full rounded-lg bg-[#131727]/90 border border-[#2a3150] px-2.5 py-1 text-center backdrop-blur-sm shrink-0 truncate">
              <span className="text-[11px] sm:text-xs font-bold text-[#E2E8F0]">
                <BidiText text={syncError ? `⚠️ ${syncError}` : combatBannerText} />
              </span>
            </div>
          </section>

          {/* BOTTOM SECTION (44% OF 100dvh): LOBBY ROSTER OR ACTIVE QUESTION */}
          <section className="relative z-10 h-[44%] min-h-0 w-full rounded-2xl bg-[#0e111b]/95 border border-[#252b44] p-2 sm:p-3 shadow-[0_-4px_24px_rgba(0,0,0,0.6)] flex flex-col justify-between gap-1.5 overflow-hidden">
            {isBooting || (!isPresenterUnlocked && !isPlayersSnapshotReady) ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center">
                <Wifi className="w-6 h-6 text-[#38BDF8] animate-pulse" />
                <p className="text-xs sm:text-sm font-bold text-[#CBD5E1]">
                  جاري الاتصال بقاعدة البيانات اللحظية ومزامنة ساحة المعركة...
                </p>
              </div>
            ) : battle.phase === 'lobby' ? (
              <div className="flex-1 min-h-0 flex flex-col items-center justify-between text-center gap-2 px-1 py-0.5 overflow-hidden">
                {isPresenterUnlocked ? (
                  <>
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-black text-[#10B981] bg-[#10B981]/10 px-3 py-0.5 rounded-full border border-[#10B981]/40 shrink-0">
                      <Unlock className="w-3.5 h-3.5" />
                      <span>لوحة تحكم المُقدّم مفعّلة — راقب انضمام القاعة ثم ابدأ</span>
                    </div>

                    <HostLobbyRoster playersList={sessionPlayers.playersList} />

                    <div className="flex items-center justify-center gap-2 w-full max-w-md shrink-0">
                      <button
                        type="button"
                        disabled={isActionBusy || !isConnected}
                        onClick={handleStartBattle}
                        className="flex-1 py-2.5 px-5 rounded-xl bg-gradient-to-l from-[#10B981] to-[#38BDF8] hover:brightness-110 active:scale-[0.98] disabled:opacity-50 text-[#08090d] text-xs sm:text-sm font-black flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(56,189,248,0.35)] cursor-pointer min-h-[42px]"
                      >
                        <Play className="w-4 h-4 fill-current" />
                        <span>ابدأ المعركة (السؤال 1)</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center">
                    {registeredPlayer && (
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#141a2e] border border-[#38BDF8]/50">
                        <BattleAvatarSvg avatarId={registeredPlayer.avatarId} className="w-7 h-7" />
                        <span className="text-xs sm:text-sm font-black text-[#FFFFFF]">
                          مرحباً، {registeredPlayer.name}!
                        </span>
                      </div>
                    )}
                    <h2 className="text-sm sm:text-base font-black text-[#FFFFFF]">
                      تم تسجيلك بنجاح — بانتظار بدء المعركة من المُقدّم...
                    </h2>
                    <p className="text-[11px] sm:text-xs text-[#94A3B8] max-w-md">
                      المنضمون معك في الساحة الآن:{' '}
                      <strong className="text-[#38BDF8] font-mono">
                        {sessionPlayers.playersList.length}
                      </strong>{' '}
                      لاعباً. أبقِ هذه الشاشة مفتوحة وسيبدأ السؤال الأول فور ضغط المُقدّم!
                    </p>
                  </div>
                )}
              </div>
            ) : (
              /* ACTIVE WAVE (`voting` OR `result`) */
              <>
                <div className="shrink-0">
                  <h2
                    className="font-black text-[#F8FAFC] leading-snug line-clamp-2"
                    style={{ fontSize: 'clamp(11.5px, 2.8vw, 15px)' }}
                  >
                    <span className="text-[#38BDF8] font-mono ml-1">
                      {isFinalWave ? `س${TOTAL_WAVES} (الحاسمة):` : `س${currentQuestion.id}:`}
                    </span>
                    <BidiText text={currentQuestion.question} />
                  </h2>
                </div>

                <div className="flex-1 min-h-0 grid grid-rows-3 gap-1 sm:gap-1.5">
                  {(['A', 'B', 'C'] as VoteOptionKey[]).map((key) => {
                    const isSelected = lockedChoice === key;
                    const isResult = battle.phase === 'result';
                    const isCorrect = key === currentQuestion.correctOption;
                    const pct = displayedPercentages[key];
                    const optionCount = activeResolution ? activeResolution.counts[key] : 0;

                    const accentColor = isResult
                      ? isCorrect
                        ? '#10B981'
                        : '#475569'
                      : key === 'A'
                      ? '#38BDF8'
                      : key === 'B'
                      ? '#10B981'
                      : '#C084FC';

                    const buttonStyle = isResult
                      ? isCorrect
                        ? 'bg-[#121a24] border-[#10B981] shadow-[0_0_12px_rgba(16,185,129,0.28)]'
                        : isSelected
                        ? 'bg-[#1a1218] border-[#EF4444]/80 opacity-85'
                        : 'bg-[#121522]/70 border-[#252b44] opacity-60'
                      : isSelected
                      ? 'bg-[#131e30] border-[#38BDF8] shadow-[0_0_14px_rgba(56,189,248,0.3)]'
                      : 'bg-[#141828] border-[#262d47] hover:border-[#475569] active:scale-[0.99]';

                    return (
                      <button
                        key={key}
                        type="button"
                        disabled={isResult || lockedChoice !== null || isSubmittingVote}
                        onClick={() => handleVoteOption(key)}
                        className={`w-full h-full min-h-[34px] text-right rounded-xl px-2.5 py-1 border transition-all relative overflow-hidden flex items-center justify-between gap-2 ${buttonStyle} ${
                          !isResult && lockedChoice === null ? 'cursor-pointer' : 'cursor-default'
                        }`}
                      >
                        {isResult && (
                          <div
                            className="absolute inset-y-0 right-0 opacity-25 transition-all duration-500 pointer-events-none"
                            style={{ width: `${pct}%`, backgroundColor: accentColor }}
                          />
                        )}

                        <div className="relative z-10 flex items-center gap-2 min-w-0 flex-1">
                          <span
                            className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg font-mono text-xs sm:text-sm font-black flex items-center justify-center shrink-0 border"
                            style={{
                              backgroundColor:
                                (isResult && isCorrect) || (!isResult && isSelected)
                                  ? accentColor
                                  : '#0b0e18',
                              color:
                                (isResult && isCorrect) || (!isResult && isSelected)
                                  ? '#08090d'
                                  : accentColor,
                              borderColor: accentColor,
                            }}
                          >
                            {key}
                          </span>
                          <span
                            className="font-bold text-[#F8FAFC] leading-tight line-clamp-1 sm:line-clamp-2"
                            style={{ fontSize: 'clamp(11px, 2.6vw, 14px)' }}
                          >
                            <BidiText text={currentQuestion.options[key]} />
                          </span>
                        </div>

                        <div className="relative z-10 flex items-center gap-1.5 shrink-0">
                          {!isResult && isSelected && (
                            <CheckCircle2 className="w-4 h-4 text-[#38BDF8] shrink-0" />
                          )}
                          {isResult && isCorrect && (
                            <span className="text-[9px] sm:text-[10px] font-black px-1.5 py-0.5 rounded bg-[#10B981] text-[#08090d]">
                              الصحيح
                            </span>
                          )}
                          {isResult && (
                            <span
                              dir="ltr"
                              className="font-mono text-[11px] sm:text-xs font-black text-[#FFFFFF] tabular-nums whitespace-nowrap"
                            >
                              {pct}% ({optionCount})
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* FOOTER STRIP: PRESENTER PRIMARY ACTION OR STUDENT STATUS */}
                <div className="shrink-0 flex items-center justify-between gap-2 pt-0.5 min-h-[34px]">
                  {isPresenterUnlocked ? (
                    <div className="flex items-center justify-between gap-2 w-full">
                      <div className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-[#94A3B8] truncate min-w-0">
                        {battle.phase === 'voting' ? (
                          <>
                            <Users className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                            <span>
                              عدد المصوتين:{' '}
                              <strong className="text-[#FFFFFF] font-mono">
                                {liveVotes.totalVotes}
                              </strong>{' '}
                              من{' '}
                              <strong className="text-[#38BDF8] font-mono">
                                {sessionPlayers.playersList.length}
                              </strong>
                            </span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                            <span className="truncate text-[#E2E8F0]">
                              <BidiText text={currentQuestion.explanation} />
                            </span>
                          </>
                        )}
                      </div>

                      {battle.phase === 'voting' ? (
                        <button
                          type="button"
                          disabled={isActionBusy || !isConnected}
                          onClick={handleResolveWave}
                          className="flex-1 sm:flex-none px-3.5 py-1.5 rounded-xl bg-gradient-to-l from-[#F59E0B] to-[#EF4444] hover:brightness-110 active:scale-[0.98] disabled:opacity-50 text-[#08090d] text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 shadow-[0_0_16px_rgba(245,158,11,0.3)] cursor-pointer min-h-[36px]"
                        >
                          <Gavel className="w-4 h-4 shrink-0" />
                          <span>حسم التصويت وتنفيذ الهجمة ({liveVotes.totalVotes} صوت)</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={isActionBusy || !isConnected}
                          onClick={handleAdvanceWave}
                          className="flex-1 sm:flex-none px-3.5 py-1.5 rounded-xl bg-gradient-to-l from-[#10B981] to-[#38BDF8] hover:brightness-110 active:scale-[0.98] disabled:opacity-50 text-[#08090d] text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 shadow-[0_0_16px_rgba(16,185,129,0.3)] cursor-pointer min-h-[36px]"
                        >
                          {isFinalWave ? (
                            <>
                              <Trophy className="w-4 h-4 shrink-0" />
                              <span>عرض النتيجة النهائية</span>
                            </>
                          ) : (
                            <>
                              <span>
                                الانتقال للسؤال التالي (السؤال {battle.waveIndex + 2} من {TOTAL_WAVES})
                              </span>
                              <ArrowLeft className="w-4 h-4 shrink-0" />
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2 w-full text-[10.5px] sm:text-xs">
                      {battle.phase === 'voting' ? (
                        lockedChoice ? (
                          <span className="font-bold text-[#10B981] flex items-center gap-1 truncate">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>تم تسجيل صوتك بنجاح، بانتظار حسم المُقدّم للسؤال...</span>
                          </span>
                        ) : (
                          <span className="text-[#94A3B8] truncate">
                            اختر إجابتك باللمس — يمكنك التصويت مرة واحدة لكل سؤال
                          </span>
                        )
                      ) : (
                        <span className="text-[#E2E8F0] font-semibold flex items-center gap-1 truncate">
                          <Sparkles className="w-3 h-3 text-[#10B981] shrink-0" />
                          <BidiText text={currentQuestion.explanation} />
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}
          </section>
        </>
      )}

      {/* PRESENTER PIN MODAL (CODE: 5273) */}
      {pinModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
          onClick={() => setPinModalOpen(false)}
        >
          <form
            onSubmit={handleVerifyPin}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs rounded-2xl bg-[#101320] border border-[#2d3554] p-5 shadow-2xl space-y-4 text-right"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#F59E0B]" />
                <h3 className="text-sm font-black text-[#FFFFFF]">دخول المُقدّم (PIN)</h3>
              </div>
              <button
                type="button"
                onClick={() => setPinModalOpen(false)}
                className="p-1 rounded-lg bg-[#181d30] text-[#94A3B8] hover:text-[#FFFFFF] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-[#CBD5E1] block">
                أدخل رمز المُقدّم لتفعيل أزرار إدارة المعركة (لا يتطلب التسجيل كلاعب):
              </label>
              <input
                type="password"
                inputMode="numeric"
                autoFocus
                maxLength={6}
                dir="ltr"
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError('');
                }}
                placeholder="••••"
                className="w-full text-center tracking-[0.4em] font-mono text-xl font-black bg-[#08090d] border border-[#333c5e] focus:border-[#38BDF8] rounded-xl py-2.5 px-3 text-[#FFFFFF] outline-none"
              />
              {pinError && <p className="text-xs font-bold text-[#EF4444]">{pinError}</p>}
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#38BDF8] hover:bg-[#0EA5E9] text-[#08090d] text-xs sm:text-sm font-black transition-colors cursor-pointer"
            >
              تفعيل وضع المُقدّم
            </button>
          </form>
        </div>
      )}

      {/* RESET CONFIRMATION MODAL */}
      {resetConfirmOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
          onClick={() => !isActionBusy && setResetConfirmOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl bg-[#101320] border border-[#EF4444]/50 p-5 shadow-2xl space-y-4 text-right"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-[#EF4444]" />
                <h3 className="text-sm font-black text-[#FFFFFF]">
                  تأكيد إعادة تعيين اللعبة من الصفر
                </h3>
              </div>
              <button
                type="button"
                disabled={isActionBusy}
                onClick={() => setResetConfirmOpen(false)}
                className="p-1 rounded-lg bg-[#181d30] text-[#94A3B8] hover:text-[#FFFFFF] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs leading-relaxed text-[#CBD5E1]">
              سيؤدي هذا الإجراء إلى إنشاء جلسة جديدة (<code dir="ltr" className="text-[#38BDF8]">sessionId</code>)، مسح قائمة اللاعبين والترتيب وأصوات الجلسة السابقة نهائياً، وإعادة الصحة إلى{' '}
              <strong className="text-[#FFFFFF]">100 HP</strong> والعودة إلى شاشة البداية (السؤال 1).
            </p>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                disabled={isActionBusy}
                onClick={handleConfirmReset}
                className="flex-1 py-2.5 px-3 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] disabled:opacity-50 text-[#FFFFFF] text-xs sm:text-sm font-black cursor-pointer"
              >
                {isActionBusy ? 'جاري التصفير...' : 'تأكيد إعادة التعيين'}
              </button>
              <button
                type="button"
                disabled={isActionBusy}
                onClick={() => setResetConfirmOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-[#1e243d] hover:bg-[#2a3356] text-[#E2E8F0] text-xs sm:text-sm font-bold cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
