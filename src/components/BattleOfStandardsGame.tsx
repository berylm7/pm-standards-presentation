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
  BattlePlayerProfile,
  SessionPlayersSnapshot,
  UnifiedBattleState,
  WaveVotesSnapshot,
  PRESENTER_PIN,
  TOTAL_WAVES,
  createInitialBattleState,
  fetchSinglePlayerProfile,
  getOrCreatePersistentVoterId,
  getSavedPlayerProfile,
  getSavedPresenterUnlocked,
  getSavedStudentWaveVote,
  isRealtimeDbReady,
  presenterAdvanceWave,
  presenterResetBattle,
  presenterResolveWave,
  presenterStartBattle,
  registerBattlePlayer,
  savePlayerProfile,
  savePresenterUnlocked,
  saveStudentWaveVote,
  submitStudentVote,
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
import { BattleArenaStage } from './BattleArenaStage';
import { FighterPoseState } from './BattleFighterRigs';
import { BidiText } from './BidiText';

interface BattleOfStandardsGameProps {
  onExitBattle?: () => void;
  onOpenOverview?: () => void;
}

/**
 * Center Phase Emblem (Strictly presenter-controlled — zero countdown timer)
 */
const PhaseStatusEmblem: React.FC<{
  phase: UnifiedBattleState['phase'];
  isHost: boolean;
  liveVoteCount: number;
  joinedPlayersCount: number;
  hasVoted: boolean;
}> = React.memo(({ phase, isHost, liveVoteCount, joinedPlayersCount, hasVoted }) => {
  return (
    <div className="relative flex flex-col items-center justify-center min-w-[56px] sm:min-w-[70px] h-11 sm:h-13 rounded-xl bg-[#0d1018]/95 border border-[#2b314a] px-2 shrink-0">
      {phase === 'lobby' && (
        <>
          {isHost ? (
            <>
              <div className="flex items-center gap-1 text-[#F59E0B] font-mono text-sm font-black tabular-nums leading-none">
                <Users className="w-3.5 h-3.5 shrink-0" />
                <span>{joinedPlayersCount}</span>
              </div>
              <span className="text-[8.5px] font-bold text-[#94A3B8] leading-tight">منضمون</span>
            </>
          ) : (
            <>
              <Swords className="w-4 h-4 text-[#F59E0B]" />
              <span className="text-[8.5px] font-black text-[#F59E0B] leading-tight">استعداد</span>
            </>
          )}
        </>
      )}
      {phase === 'voting' && (
        <>
          {isHost ? (
            <>
              <div className="flex items-center gap-1 text-[#38BDF8] font-mono text-sm sm:text-base font-black tabular-nums leading-none">
                <Users className="w-3.5 h-3.5 shrink-0" />
                <span>{liveVoteCount}</span>
              </div>
              <span className="text-[8.5px] font-bold text-[#94A3B8] leading-tight">تصويت حي</span>
            </>
          ) : hasVoted ? (
            <>
              <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
              <span className="text-[8.5px] font-black text-[#10B981] leading-tight">تم صوتك</span>
            </>
          ) : (
            <>
              <Zap className="w-4 h-4 text-[#38BDF8]" />
              <span className="text-[8.5px] font-black text-[#38BDF8] leading-tight">صوّت الآن</span>
            </>
          )}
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
});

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

  // HOST-ONLY real-time session players (`sessions/{sessionId}/players`) — NEVER subscribed by students!
  const [sessionPlayers, setSessionPlayers] = useState<SessionPlayersSnapshot>({
    playersMap: {},
    playersList: [],
  });
  // Student's own registration state (verified from sessionStorage or single-leaf one-shot check — 0 live listeners!)
  const [studentSelfProfile, setStudentSelfProfile] = useState<BattlePlayerProfile | null>(null);
  const [studentSelfCheckedSessionId, setStudentSelfCheckedSessionId] = useState<string>('');
  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  const [registrationError, setRegistrationError] = useState<string | null>(null);

  // HOST-ONLY live wave votes (`sessions/{sessionId}/votes/wave_{waveIndex}`) — NEVER subscribed by students!
  const [liveVotes, setLiveVotes] = useState<WaveVotesSnapshot>({
    voterMap: {},
    voteDetailsMap: {},
    counts: { A: 0, B: 0, C: 0 },
    totalVotes: 0,
    percentages: { A: 0, B: 0, C: 0 },
  });

  // Student's local locked choice for current (sessionId + waveIndex) backed by sessionStorage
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
  const fxCleanupTimerRef = useRef<number | null>(null);
  const isMountedRef = useRef<boolean>(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (fxCleanupTimerRef.current !== null) {
        window.clearTimeout(fxCleanupTimerRef.current);
        fxCleanupTimerRef.current = null;
      }
    };
  }, []);

  // 1. ALL CLIENTS (1 single DB listener!): Subscribe to `.info/connected` and Single Source of Truth `battleState`
  useEffect(() => {
    if (!isRealtimeDbReady()) {
      setDbReady(false);
      setIsBooting(false);
      setSyncError('قاعدة البيانات اللحظية غير مهيأة في متغيرات البيئة.');
      return;
    }

    setDbReady(true);

    const unsubConn = subscribeConnectionStatus((connected) => {
      if (isMountedRef.current) setIsConnected(connected);
    });

    const unsubState = subscribeBattleState(
      (nextState) => {
        if (!isMountedRef.current) return;
        setBattle(nextState);
        setSyncError(null);
        setIsBooting(false);
      },
      (err) => {
        if (!isMountedRef.current) return;
        setSyncError(err.message || 'تعذر الاتصال بقاعدة البيانات اللحظية.');
        setIsBooting(false);
      }
    );

    return () => {
      unsubConn();
      unsubState();
    };
  }, []);

  // 2. HOST-ONLY: Subscribe to registered players (`sessions/{sessionId}/players`) ONLY in `lobby` & `voting`!
  // Students NEVER subscribe to the `players` collection (eliminates 40x40 fan-out reads!).
  const shouldHostSubscribePlayers =
    dbReady &&
    isPresenterUnlocked &&
    Boolean(battle.sessionId) &&
    battle.sessionId !== 'boot' &&
    (battle.phase === 'lobby' || battle.phase === 'voting');

  useEffect(() => {
    if (!shouldHostSubscribePlayers) {
      setSessionPlayers({ playersMap: {}, playersList: [] });
      return;
    }

    const activeSid = battle.sessionId;
    const unsubPlayers = subscribeSessionPlayers(activeSid, (snap) => {
      if (isMountedRef.current) {
        setSessionPlayers(snap);
      }
    });

    return () => {
      unsubPlayers();
    };
  }, [shouldHostSubscribePlayers, battle.sessionId]);

  // 2B. STUDENT-ONLY (Zero live listeners!): Resolve own registration from `sessionStorage`
  // or a single one-shot leaf read of `sessions/{sessionId}/players/{voterId}` on reload.
  useEffect(() => {
    if (isPresenterUnlocked || !battle.sessionId || battle.sessionId === 'boot') {
      return;
    }

    const activeSid = battle.sessionId;
    const localProfile = getSavedPlayerProfile();

    if (localProfile && localProfile.lastSessionId === activeSid) {
      setStudentSelfProfile({
        voterId: localProfile.voterId,
        name: localProfile.name,
        avatarId: localProfile.avatarId,
        joinedAt: 0,
      });
      setStudentSelfCheckedSessionId(activeSid);
      return;
    }

    if (!dbReady) {
      setStudentSelfProfile(null);
      setStudentSelfCheckedSessionId(activeSid);
      return;
    }

    let cancelled = false;
    fetchSinglePlayerProfile(activeSid, voterId)
      .then((profile) => {
        if (cancelled || !isMountedRef.current) return;
        if (profile) {
          savePlayerProfile({
            voterId: profile.voterId,
            name: profile.name,
            avatarId: profile.avatarId,
            lastSessionId: activeSid,
          });
          setSavedLocalProfile({
            voterId: profile.voterId,
            name: profile.name,
            avatarId: profile.avatarId,
            lastSessionId: activeSid,
          });
        }
        setStudentSelfProfile(profile);
        setStudentSelfCheckedSessionId(activeSid);
      })
      .catch(() => {
        if (cancelled || !isMountedRef.current) return;
        setStudentSelfProfile(null);
        setStudentSelfCheckedSessionId(activeSid);
      });

    return () => {
      cancelled = true;
    };
  }, [dbReady, isPresenterUnlocked, battle.sessionId, voterId]);

  // 3. HOST-ONLY: Subscribe to live wave votes (`sessions/{sessionId}/votes/wave_{waveIndex}`) ONLY during `voting`!
  // Students NEVER subscribe to `votes` (eliminates 40x10x40 fan-out reads!).
  const shouldHostSubscribeVotes =
    dbReady &&
    isPresenterUnlocked &&
    Boolean(battle.sessionId) &&
    battle.sessionId !== 'boot' &&
    battle.phase === 'voting';

  useEffect(() => {
    if (!shouldHostSubscribeVotes) {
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
      if (isMountedRef.current) {
        setLiveVotes(snap);
      }
    });

    return () => {
      unsubVotes();
    };
  }, [shouldHostSubscribeVotes, battle.sessionId, battle.waveIndex]);

  // 4. Sync student's local locked choice from `sessionStorage` whenever session or wave changes
  const currentWaveKey = `${battle.sessionId}_${battle.waveIndex}`;
  useEffect(() => {
    const restored =
      battle.sessionId && battle.sessionId !== 'boot'
        ? getSavedStudentWaveVote(battle.sessionId, battle.waveIndex)
        : null;
    setPendingVote(restored ? { key: currentWaveKey, choice: restored } : null);
    setIsSubmittingVote(false);
    if (battle.phase === 'lobby' || battle.phase === 'voting') {
      setKnightDamagePopup(null);
      setBookDamagePopup(null);
    }
  }, [currentWaveKey, battle.sessionId, battle.waveIndex, battle.phase]);

  // 5. Fire synchronized combat animation ONCE per unique `attackEventId` (leak-free timer ref)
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

    if (fxCleanupTimerRef.current !== null) {
      window.clearTimeout(fxCleanupTimerRef.current);
    }
    fxCleanupTimerRef.current = window.setTimeout(() => {
      fxCleanupTimerRef.current = null;
      if (!isMountedRef.current) return;
      setShakeMode('none');
      setKnightAnim('idle');
      setBookAnim('idle');
      setShowCjStrike(null);
      setShowSmokeShockwave(null);
    }, 1120);

    return () => {
      if (fxCleanupTimerRef.current !== null) {
        window.clearTimeout(fxCleanupTimerRef.current);
        fxCleanupTimerRef.current = null;
      }
    };
  }, [latestAttackId, battle.lastResolution]);

  // Leaderboard comes directly from Host-aggregated `battle.finalLeaderboard` (ZERO extra reads!)
  const leaderboard = battle.phase === 'finished' ? battle.finalLeaderboard : [];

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
      if (!isMountedRef.current) return;
      setStudentSelfProfile(registered);
      setStudentSelfCheckedSessionId(battle.sessionId);
      setSavedLocalProfile({
        voterId: registered.voterId,
        name: registered.name,
        avatarId: registered.avatarId,
        lastSessionId: battle.sessionId,
      });
    } catch (err) {
      if (!isMountedRef.current) return;
      setRegistrationError(
        err instanceof Error ? err.message : 'تعذر تسجيل اللاعب، حاول مرة أخرى.'
      );
    } finally {
      if (isMountedRef.current) setIsRegistering(false);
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
      if (fxCleanupTimerRef.current !== null) {
        window.clearTimeout(fxCleanupTimerRef.current);
        fxCleanupTimerRef.current = null;
      }
      lastAnimatedAttackIdRef.current = '';
      setShakeMode('none');
      setKnightAnim('idle');
      setBookAnim('idle');
      setShowCjStrike(null);
      setShowSmokeShockwave(null);
      setKnightDamagePopup(null);
      setBookDamagePopup(null);
      setPendingVote(null);
      await presenterResetBattle(PRESENTER_PIN);
      if (isMountedRef.current) setResetConfirmOpen(false);
    } catch (err) {
      if (isMountedRef.current) {
        setSyncError(err instanceof Error ? err.message : 'تعذر إعادة تعيين اللعبة.');
      }
    } finally {
      if (isMountedRef.current) setIsActionBusy(false);
    }
  };

  // Student Vote Action (isolated path + strictly one vote per wave + local sessionStorage lock)
  const savedVoteFromHostOrLocal: VoteOptionKey | null = isPresenterUnlocked
    ? liveVotes.voterMap[voterId] ?? null
    : pendingVote?.key === currentWaveKey
    ? pendingVote.choice
    : null;
  const lockedChoice: VoteOptionKey | null =
    savedVoteFromHostOrLocal ?? (pendingVote?.key === currentWaveKey ? pendingVote.choice : null);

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
      if (!isMountedRef.current) return;
      if (res.savedChoice) {
        saveStudentWaveVote(battle.sessionId, battle.waveIndex, res.savedChoice);
        setPendingVote({ key: currentWaveKey, choice: res.savedChoice });
      }
    } catch {
      if (isMountedRef.current) setPendingVote(null);
    } finally {
      if (isMountedRef.current) setIsSubmittingVote(false);
    }
  };

  const registeredPlayer: BattlePlayerProfile | null = isPresenterUnlocked
    ? sessionPlayers.playersMap[voterId] ?? null
    : studentSelfProfile;
  const isStudentRegistrationReady =
    isPresenterUnlocked ||
    (battle.sessionId !== 'boot' && studentSelfCheckedSessionId === battle.sessionId);
  const needsRegistration =
    !isBooting &&
    !isPresenterUnlocked &&
    battle.phase !== 'finished' &&
    isStudentRegistrationReady &&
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
      ? isPresenterUnlocked
        ? `تم تسجيل إجابتك (${lockedChoice}) — عدد المصوتين الآن: ${liveVotes.totalVotes}`
        : `تم تسجيل إجابتك (${lockedChoice}) بنجاح — بانتظار حسم المُقدّم للسؤال...`
      : isFinalWave
      ? 'السؤال العاشر الحاسم مفتوح الآن! ساعد CJ قبل حسم المُقدّم.'
      : isPresenterUnlocked
      ? `التصويت مفتوح الآن — عدد المصوتين حتى الآن: ${liveVotes.totalVotes}`
      : 'التصويت مفتوح الآن — اختر إجابتك باللمس (A / B / C)'
    : battle.phase === 'finished'
    ? 'انتهت جميع الأسئلة العشرة — لوحة الترتيب النهائية ثابتة حتى إعادة التعيين من المُقدّم.'
    : 'ساحة معركة المعايير — CJ (بطل المعايير) ضد Big Smoke (زعيم الفوضى)';

  // DEV-ONLY visual preview hook (100% stripped from production builds via import.meta.env.DEV)
  const devPreviewMode =
    import.meta.env.DEV && typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('arenaTest')
      : null;

  const isDevPreview = Boolean(devPreviewMode);
  const effectiveNeedsRegistration = isDevPreview ? false : needsRegistration;
  const effectivePhase = isDevPreview ? 'voting' : battle.phase;

  const resolvedCjState: FighterPoseState =
    devPreviewMode === 'cj-attack'
      ? 'attack'
      : devPreviewMode === 'smoke-attack'
      ? 'hit'
      : devPreviewMode === 'ko-smoke'
      ? 'victory'
      : devPreviewMode === 'ko-cj'
      ? 'ko'
      : knightAnim === 'attack'
      ? 'attack'
      : knightAnim === 'hurt'
      ? 'hit'
      : battle.knightHp === 0
      ? 'ko'
      : battle.bookHp === 0 && battle.knightHp > 0
      ? 'victory'
      : 'idle';

  const resolvedSmokeState: FighterPoseState =
    devPreviewMode === 'cj-attack'
      ? 'hit'
      : devPreviewMode === 'smoke-attack'
      ? 'attack'
      : devPreviewMode === 'ko-smoke'
      ? 'ko'
      : devPreviewMode === 'ko-cj'
      ? 'victory'
      : bookAnim === 'attack'
      ? 'attack'
      : bookAnim === 'hurt'
      ? 'hit'
      : battle.bookHp === 0
      ? 'ko'
      : battle.knightHp === 0 && battle.bookHp > 0
      ? 'victory'
      : 'idle';

  const effectiveKnightDominance =
    devPreviewMode === 'cj-attack' || devPreviewMode === 'ko-smoke' ? 0.85 : knightDominance;
  const effectiveBookDominance =
    devPreviewMode === 'smoke-attack' || devPreviewMode === 'ko-cj' ? 0.85 : bookDominance;
  const effectiveShowCjStrike =
    devPreviewMode === 'cj-attack' ? 'dev-cj-attack' : showCjStrike;
  const effectiveShowSmokeShockwave =
    devPreviewMode === 'smoke-attack' ? 'dev-smoke-attack' : showSmokeShockwave;
  const effectiveBookDamagePopup =
    devPreviewMode === 'cj-attack'
      ? { label: '-11 HP', key: 'dev-cj' }
      : devPreviewMode === 'ko-smoke'
      ? { label: '-34 HP KO!', key: 'dev-ko-s' }
      : bookDamagePopup;
  const effectiveKnightDamagePopup =
    devPreviewMode === 'smoke-attack'
      ? { label: '-10 HP', key: 'dev-smoke' }
      : devPreviewMode === 'ko-cj'
      ? { label: '-28 HP KO!', key: 'dev-ko-c' }
      : knightDamagePopup;
  const effectiveShakeMode: 'none' | 'light' | 'heavy' =
    devPreviewMode === 'cj-attack'
      ? 'light'
      : devPreviewMode === 'smoke-attack'
      ? 'heavy'
      : shakeMode;

  const activeListenerPaths = useMemo(() => {
    const paths: string[] = [];
    if (dbReady) paths.push('battleState');
    if (shouldHostSubscribePlayers) paths.push(`sessions/${battle.sessionId}/players`);
    if (shouldHostSubscribeVotes) {
      paths.push(`sessions/${battle.sessionId}/votes/wave_${battle.waveIndex}`);
    }
    return paths;
  }, [dbReady, shouldHostSubscribePlayers, shouldHostSubscribeVotes, battle.sessionId, battle.waveIndex]);

  const avgAccuracy =
    battle.history.length > 0
      ? Math.round(
          battle.history.reduce((acc, h) => acc + h.correctPercentage, 0) / battle.history.length
        )
      : 0;

  return (
    <div
      dir="rtl"
      data-role={isPresenterUnlocked ? 'host' : 'student'}
      data-firebase-listener-count={activeListenerPaths.length}
      data-firebase-listeners={activeListenerPaths.join(',')}
      className="relative w-screen max-w-[100vw] h-[100dvh] max-h-[100dvh] overflow-hidden bg-[#08090d] text-[#F8FAFC] flex flex-col p-1.5 sm:p-2.5 lg:px-5 lg:py-2.5 gap-1.5 sm:gap-2 select-none animate-fadeIn"
    >
      {/* LIGHTWEIGHT STATIC RADIAL BACKDROP (Zero full-screen animated blur-3xl for 60fps mobile!) */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 0%, rgba(30,41,59,0.45) 0%, rgba(8,9,13,0.98) 65%), radial-gradient(circle at 20% 22%, rgba(147,51,234,0.12) 0%, transparent 45%), radial-gradient(circle at 80% 22%, rgba(56,189,248,0.12) 0%, transparent 45%)',
        }}
      />

      {/* =================================================================
          MODE A: PLAYER REGISTRATION GATE (BEFORE ENTERING BATTLE)
         ================================================================= */}
      {effectiveNeedsRegistration ? (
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
            joinedCount={isPresenterUnlocked ? sessionPlayers.playersList.length : null}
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
      ) : effectivePhase === 'finished' ? (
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
           Tight Fighting-Game Camera Framing (max-w-4xl mx-auto) & Zero Bottom Clipping
           ================================================================= */
        <div className="relative z-10 flex-1 min-h-0 w-full max-w-4xl mx-auto flex flex-col gap-1.5 sm:gap-2 overflow-hidden">
          {/* TOP SECTION (FLEX-1): HUD + HP BARS + GROVE STREET FIGHTING STAGE + NARRATION */}
          <section className="relative flex-1 min-h-0 w-full rounded-2xl bg-[#0d101b]/95 border border-[#252b44] px-2 sm:px-3.5 py-1.5 sm:py-2 shadow-[0_0_40px_rgba(0,0,0,0.85)] flex flex-col gap-1 sm:gap-1.5 overflow-hidden">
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
            <div className="relative z-20 flex flex-wrap items-center justify-between gap-1.5 bg-[#121626]/95 border border-[#272f4d] rounded-xl px-2.5 py-1 shrink-0 text-[10.5px] sm:text-xs font-bold">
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
            <div className="relative z-20 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-4 w-full shrink-0">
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
                isHost={isPresenterUnlocked}
                liveVoteCount={liveVotes.totalVotes}
                joinedPlayersCount={sessionPlayers.playersList.length}
                hasVoted={lockedChoice !== null}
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

            {/* ROW 4: GROVE STREET NIGHT STAGE + ARTICULATED CJ & BIG SMOKE VECTOR RIGS */}
            <BattleArenaStage
              cjState={resolvedCjState}
              smokeState={resolvedSmokeState}
              cjDominance={effectiveKnightDominance}
              smokeDominance={effectiveBookDominance}
              attackEventKey={devPreviewMode || latestAttackId || 'idle'}
              showCjComboVfx={effectiveShowCjStrike}
              showSmokeSlamVfx={effectiveShowSmokeShockwave}
              cjDamagePopup={effectiveKnightDamagePopup}
              smokeDamagePopup={effectiveBookDamagePopup}
              shakeMode={effectiveShakeMode}
            />

            {/* ROW 5: ARENA COMBAT NARRATION STRIP */}
            <div className="relative z-20 w-full rounded-lg bg-[#131727]/95 border border-[#2a3150] px-2.5 py-1 text-center shrink-0 truncate">
              <span className="text-[11px] sm:text-xs font-bold text-[#E2E8F0]">
                <BidiText text={syncError ? `⚠️ ${syncError}` : combatBannerText} />
              </span>
            </div>
          </section>

          {/* BOTTOM SECTION (ZERO-CLIPPING ADAPTIVE PANEL): LOBBY ROSTER OR ACTIVE QUESTION */}
          <section className="relative z-10 shrink-0 w-full min-h-[214px] sm:min-h-[238px] max-h-[46%] rounded-2xl bg-[#0e111b]/95 border border-[#252b44] px-2.5 py-2 sm:px-3.5 sm:py-2.5 shadow-[0_-4px_24px_rgba(0,0,0,0.6)] flex flex-col justify-between gap-1.5 sm:gap-2 overflow-hidden">
            {!isDevPreview && (isBooting || (!isPresenterUnlocked && !isStudentRegistrationReady)) ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center">
                <Wifi className="w-6 h-6 text-[#38BDF8] animate-pulse" />
                <p className="text-xs sm:text-sm font-bold text-[#CBD5E1]">
                  جاري الاتصال بقاعدة البيانات اللحظية ومزامنة ساحة المعركة...
                </p>
              </div>
            ) : effectivePhase === 'lobby' ? (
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
                      أنت جاهز في الساحة عبر التزامن اللحظي — أبقِ هذه الشاشة مفتوحة وسيبدأ السؤال الأول فور ضغط المُقدّم!
                    </p>
                  </div>
                )}
              </div>
            ) : (
              /* ACTIVE WAVE (`voting` OR `result`) */
              <>
                <div className="shrink-0 py-0.5">
                  <h2
                    className="font-black text-[#F8FAFC] leading-normal line-clamp-2"
                    style={{ fontSize: 'clamp(12px, 2.7vw, 15px)' }}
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
                        <span className="text-[#E2E8F0] font-semibold flex items-start gap-1.5 min-w-0 flex-1 leading-tight">
                          <Sparkles className="w-3 h-3 text-[#10B981] shrink-0 mt-0.5" />
                          <span className="line-clamp-2 break-words">
                            <BidiText text={currentQuestion.explanation} />
                          </span>
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}
          </section>
        </div>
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
