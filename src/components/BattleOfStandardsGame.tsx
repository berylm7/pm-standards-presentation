import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Swords,
  Shield,
  Wifi,
  WifiOff,
  QrCode,
  RotateCcw,
  ChevronLeft,
  Trophy,
  Skull,
  Copy,
  Check,
  ExternalLink,
  Maximize2,
  X,
  Users,
  Sparkles,
} from 'lucide-react';
import { BATTLE_QUESTIONS, VoteOptionKey } from '../data/battleQuestions';
import { calculateBattleOutcome } from '../utils/presentationHelpers';
import { generateQrMatrix } from '../utils/qrCode';
import {
  BattleSessionState,
  fetchBattleSession,
  generateSessionCode,
  subscribeLocalBattleUpdates,
  syncPresenterWave,
} from '../services/battleVoteService';
import { BidiText } from './BidiText';

type GameControlMode = 'live' | 'manual';

interface WaveHistoryItem {
  waveId: number;
  attacker: 'knight' | 'zombie';
  damage: number;
  correctPercentage: number;
}

const KNIGHT_MAX_HP = 100;
const ZOMBIE_MAX_HP = 160;

/**
 * Pure SVG QR Code Renderer using offline ISO/IEC 18004 matrix generator
 */
const QrCodeSvg: React.FC<{ value: string; size?: number; className?: string }> = ({
  value,
  size = 132,
  className = '',
}) => {
  const matrix = useMemo(() => generateQrMatrix(value), [value]);
  const count = matrix.length;
  const quiet = 2;
  const viewSize = count + quiet * 2;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${viewSize} ${viewSize}`}
      className={`rounded-lg bg-white shrink-0 ${className}`}
      role="img"
      aria-label="رمز QR للتصويت المباشر"
      shapeRendering="crispEdges"
    >
      <rect width={viewSize} height={viewSize} fill="#FFFFFF" />
      {matrix.map((row, r) =>
        row.map((dark, c) =>
          dark ? (
            <rect
              key={`${r}-${c}`}
              x={c + quiet}
              y={r + quiet}
              width={1}
              height={1}
              fill="#18181B"
            />
          ) : null
        )
      )}
    </svg>
  );
};

/**
 * Custom 2D Vector SVG: Knight of PM Standards
 */
const KnightSvg: React.FC<{
  state: 'idle' | 'attack' | 'hurt' | 'defeated';
}> = ({ state }) => {
  const animClass =
    state === 'attack'
      ? 'animate-knight-attack'
      : state === 'hurt'
      ? 'animate-hit-recoil'
      : state === 'defeated'
      ? 'opacity-45 translate-y-4 rotate-12 transition-all duration-500'
      : 'animate-knight-idle';

  return (
    <svg
      viewBox="0 0 150 150"
      className={`w-28 h-28 sm:w-36 sm:h-36 lg:w-40 lg:h-40 select-none drop-shadow-[0_10px_18px_rgba(56,189,248,0.22)] ${animClass}`}
      role="img"
      aria-label="فارس المعايير"
    >
      {/* Ground Shadow */}
      <ellipse cx="78" cy="138" rx="40" ry="7" fill="#09090B" fillOpacity="0.65" />

      {/* Cape */}
      <path d="M 88 64 Q 124 76 122 126 Q 98 130 82 118 Z" fill="#0284C7" stroke="#38BDF8" strokeWidth="1.5" />

      {/* Glowing Sword (pointing left toward enemy) */}
      <g transform={state === 'attack' ? 'rotate(-26 48 80)' : 'rotate(0 48 80)'}>
        <polygon points="8,44 20,38 56,82 48,89" fill="#E0F2FE" stroke="#38BDF8" strokeWidth="2" />
        <line x1="15" y1="43" x2="50" y2="83" stroke="#38BDF8" strokeWidth="2" />
        {/* Crossguard */}
        <rect x="43" y="79" width="22" height="6" rx="3" transform="rotate(-38 54 82)" fill="#F59E0B" />
        {/* Pommel */}
        <circle cx="62" cy="91" r="4.5" fill="#F59E0B" />
      </g>

      {/* Legs / Greaves */}
      <rect x="64" y="104" width="12" height="28" rx="4" fill="#52525B" stroke="#A1A1AA" strokeWidth="1.5" />
      <rect x="82" y="104" width="12" height="28" rx="4" fill="#52525B" stroke="#A1A1AA" strokeWidth="1.5" />

      {/* Torso Armor */}
      <rect x="58" y="62" width="42" height="46" rx="10" fill="#3F3F46" stroke="#D4D4D8" strokeWidth="2" />
      <path d="M 65 72 L 93 72 L 88 96 L 70 96 Z" fill="#27272A" stroke="#38BDF8" strokeWidth="1.4" />
      {/* Chest Emblem */}
      <polygon points="79,76 83,84 79,91 75,84" fill="#10B981" />

      {/* Shield (Front Protection) */}
      <path
        d="M 46 68 L 72 68 L 72 95 Q 59 112 46 95 Z"
        fill="#18181B"
        stroke="#38BDF8"
        strokeWidth="2.4"
      />
      <path d="M 59 74 L 65 86 L 59 98 L 53 86 Z" fill="#38BDF8" fillOpacity="0.85" />
      <circle cx="59" cy="86" r="3" fill="#18181B" />

      {/* Helmet + Plume */}
      <path d="M 76 26 Q 108 16 106 42 Q 95 36 82 36 Z" fill="#10B981" />
      <rect x="60" y="30" width="38" height="34" rx="12" fill="#52525B" stroke="#E4E4E7" strokeWidth="2" />
      {/* Visor Slit */}
      <rect x="62" y="43" width="24" height="7" rx="3.5" fill="#09090B" />
      <rect x="65" y="45.5" width="7" height="2.4" rx="1" fill="#38BDF8" />
      <rect x="76" y="45.5" width="7" height="2.4" rx="1" fill="#38BDF8" />
    </svg>
  );
};

/**
 * Custom 2D Vector SVG: Book Zombie Monster (وحش زومبي على شكل مجلد كتب)
 */
const BookZombieSvg: React.FC<{
  tag: string;
  state: 'idle' | 'attack' | 'hurt' | 'defeated';
}> = ({ tag, state }) => {
  const animClass =
    state === 'attack'
      ? 'animate-zombie-attack'
      : state === 'hurt'
      ? 'animate-hit-recoil'
      : state === 'defeated'
      ? 'opacity-35 translate-y-5 -rotate-12 grayscale transition-all duration-500'
      : 'animate-zombie-idle';

  return (
    <svg
      viewBox="0 0 160 150"
      className={`w-28 h-28 sm:w-36 sm:h-36 lg:w-40 lg:h-40 select-none drop-shadow-[0_10px_18px_rgba(168,85,247,0.28)] ${animClass}`}
      role="img"
      aria-label="زومبي كتب المعايير"
    >
      {/* Ground Shadow */}
      <ellipse cx="80" cy="138" rx="44" ry="7" fill="#09090B" fillOpacity="0.65" />

      {/* Floating Torn Pages Aura */}
      <rect x="18" y="24" width="16" height="11" rx="2" transform="rotate(-18 26 29)" fill="#F4F4F5" fillOpacity="0.7" />
      <rect x="128" y="34" width="14" height="10" rx="2" transform="rotate(22 135 39)" fill="#E4E4E7" fillOpacity="0.65" />

      {/* Zombie Claws reaching right toward Knight */}
      <path d="M 116 74 Q 140 68 148 76 Q 138 82 146 88 Q 134 88 116 88 Z" fill="#4ADE80" stroke="#166534" strokeWidth="1.8" />
      <path d="M 38 78 Q 20 72 16 84 Q 26 90 38 92 Z" fill="#4ADE80" stroke="#166534" strokeWidth="1.8" />

      {/* Legs */}
      <rect x="56" y="112" width="12" height="22" rx="4" fill="#3F6212" stroke="#84CC16" strokeWidth="1.4" />
      <rect x="92" y="112" width="12" height="22" rx="4" fill="#3F6212" stroke="#84CC16" strokeWidth="1.4" />

      {/* Tattered Book Body (Spine + Thick Cover) */}
      <rect x="38" y="26" width="84" height="90" rx="10" fill="#581C87" stroke="#A855F7" strokeWidth="2.4" />
      {/* Book Spine */}
      <rect x="38" y="26" width="18" height="90" rx="6" fill="#3B0764" stroke="#C084FC" strokeWidth="1.4" />
      {/* Pages Block on Right Edge */}
      <rect x="112" y="32" width="12" height="78" rx="3" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.4" />
      <line x1="115" y1="36" x2="115" y2="106" stroke="#B45309" strokeWidth="1" />
      <line x1="119" y1="36" x2="119" y2="106" stroke="#B45309" strokeWidth="1" />

      {/* Jagged Bookmark Tongue */}
      <path d="M 78 92 L 88 126 L 80 119 L 72 128 Z" fill="#EF4444" stroke="#991B1B" strokeWidth="1.2" />

      {/* Spine / Cover Tag */}
      <rect x="61" y="34" width="46" height="17" rx="4" fill="#18181B" stroke="#F59E0B" strokeWidth="1.2" />
      <text
        x="84"
        y="46"
        textAnchor="middle"
        fill="#F59E0B"
        fontSize="9.5"
        fontWeight="800"
        fontFamily="IBM Plex Mono, monospace"
      >
        {tag}
      </text>

      {/* Glowing Zombie Eyes */}
      <ellipse cx="70" cy="65" rx="8" ry="6.5" fill="#18181B" stroke="#EF4444" strokeWidth="1.5" />
      <circle cx="72" cy="65" r="3.2" fill="#EF4444" />
      <ellipse cx="98" cy="65" rx="8" ry="6.5" fill="#18181B" stroke="#EF4444" strokeWidth="1.5" />
      <circle cx="100" cy="65" r="3.2" fill="#EF4444" />
      {/* Angry Eyebrows */}
      <line x1="61" y1="56" x2="78" y2="61" stroke="#A3E635" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="107" y1="56" x2="90" y2="61" stroke="#A3E635" strokeWidth="2.5" strokeLinecap="round" />

      {/* Jagged Book-Monster Mouth with Fangs */}
      <path d="M 62 84 Q 84 98 106 84 L 104 98 Q 84 106 64 98 Z" fill="#09090B" stroke="#84CC16" strokeWidth="1.4" />
      <polygon points="68,87 73,87 70.5,95" fill="#FFFFFF" />
      <polygon points="81,90 87,90 84,98" fill="#FFFFFF" />
      <polygon points="95,87 100,87 97.5,95" fill="#FFFFFF" />
    </svg>
  );
};

export const BattleOfStandardsGame: React.FC = () => {
  const [mode, setMode] = useState<GameControlMode>('live');
  const [sessionId, setSessionId] = useState<string>(() => generateSessionCode());
  const [waveIndex, setWaveIndex] = useState<number>(0);
  const [roundNonce, setRoundNonce] = useState<number>(1);

  const [knightHp, setKnightHp] = useState<number>(KNIGHT_MAX_HP);
  const [zombieHp, setZombieHp] = useState<number>(ZOMBIE_MAX_HP);

  const [waveResolved, setWaveResolved] = useState<boolean>(false);
  const [battleFinished, setBattleFinished] = useState<boolean>(false);
  const [history, setHistory] = useState<WaveHistoryItem[]>([]);

  // Animation states
  const [shaking, setShaking] = useState<boolean>(false);
  const [knightAnim, setKnightAnim] = useState<'idle' | 'attack' | 'hurt'>('idle');
  const [zombieAnim, setZombieAnim] = useState<'idle' | 'attack' | 'hurt'>('idle');
  const [floatingDamage, setFloatingDamage] = useState<{
    target: 'knight' | 'zombie';
    amount: number;
    critical: boolean;
    key: number;
  } | null>(null);
  const [combatMessage, setCombatMessage] = useState<string>(
    'صوّتوا للخيار الصحيح لتوجيه ضربة سيف نحو زومبي كتب المعايير!'
  );

  // Live voting state
  const [liveState, setLiveState] = useState<BattleSessionState | null>(null);
  const [customOrigin, setCustomOrigin] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'
  );
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);
  const [qrModalOpen, setQrModalOpen] = useState<boolean>(false);

  // Manual (offline emergency) presenter state
  const [manualMajorityOption, setManualMajorityOption] = useState<VoteOptionKey>('A');
  const [manualCorrectPct, setManualCorrectPct] = useState<number>(80);

  const currentQuestion = BATTLE_QUESTIONS[waveIndex] || BATTLE_QUESTIONS[0];

  const voteUrl = useMemo(() => {
    const base = customOrigin.trim().replace(/\/+$/, '') || 'http://localhost:3000';
    return `${base}/vote?session=${encodeURIComponent(sessionId)}`;
  }, [customOrigin, sessionId]);

  // Keep manual majority selector synced with question's correct option on new wave
  useEffect(() => {
    setManualMajorityOption(currentQuestion.correctOption);
    setManualCorrectPct(80);
  }, [waveIndex, currentQuestion.correctOption]);

  // Sync presenter wave state to server & BroadcastChannel whenever wave/session changes
  useEffect(() => {
    if (battleFinished) return;
    let active = true;
    syncPresenterWave({
      sessionId,
      waveIndex,
      roundNonce,
      questionText: currentQuestion.question,
      options: currentQuestion.options,
      status: waveResolved ? 'resolved' : 'open',
      resetCounts: !waveResolved,
    }).then((state) => {
      if (active) setLiveState(state);
    });
    return () => {
      active = false;
    };
  }, [
    sessionId,
    waveIndex,
    roundNonce,
    waveResolved,
    battleFinished,
    currentQuestion.question,
    currentQuestion.options,
  ]);

  // Poll live votes + subscribe to local BroadcastChannel in Live Mode
  useEffect(() => {
    if (mode !== 'live' || waveResolved || battleFinished) return;

    const poll = async () => {
      const latest = await fetchBattleSession(sessionId);
      if (latest && latest.waveIndex === waveIndex) {
        setLiveState(latest);
      }
    };

    const interval = window.setInterval(poll, 1600);
    const unsub = subscribeLocalBattleUpdates(sessionId, (nextState) => {
      if (nextState.waveIndex === waveIndex) {
        setLiveState(nextState);
      }
    });

    return () => {
      window.clearInterval(interval);
      unsub();
    };
  }, [mode, sessionId, waveIndex, waveResolved, battleFinished]);

  // Helper when presenter clicks A/B/C in Manual Mode
  const handleManualPickOption = (opt: VoteOptionKey) => {
    setManualMajorityOption(opt);
    if (opt === currentQuestion.correctOption) {
      setManualCorrectPct((prev) => (prev <= 50 ? 80 : prev));
    } else {
      setManualCorrectPct((prev) => (prev > 50 ? 30 : prev));
    }
  };

  // Compute active vote percentages to display on the 3 option bars
  const displayedPercentages: Record<VoteOptionKey, number> = useMemo(() => {
    if (mode === 'live') {
      return liveState?.percentages || { A: 0, B: 0, C: 0 };
    }
    const correctKey = currentQuestion.correctOption;
    const otherKeys = (['A', 'B', 'C'] as VoteOptionKey[]).filter((k) => k !== correctKey);
    const remaining = Math.max(0, 100 - manualCorrectPct);

    if (manualMajorityOption !== correctKey) {
      const secondKey = otherKeys.find((k) => k !== manualMajorityOption) || otherKeys[0];
      const majorWrong = Math.round(remaining * 0.78);
      const minorWrong = remaining - majorWrong;
      return {
        [correctKey]: manualCorrectPct,
        [manualMajorityOption]: majorWrong,
        [secondKey]: minorWrong,
      } as Record<VoteOptionKey, number>;
    }

    const splitA = Math.round(remaining * 0.6);
    const splitB = remaining - splitA;
    return {
      [correctKey]: manualCorrectPct,
      [otherKeys[0]]: splitA,
      [otherKeys[1]]: splitB,
    } as Record<VoteOptionKey, number>;
  }, [mode, liveState, currentQuestion.correctOption, manualCorrectPct, manualMajorityOption]);

  const effectiveCorrectPct =
    mode === 'live'
      ? liveState?.percentages[currentQuestion.correctOption] ?? 0
      : manualCorrectPct;

  const previewOutcome = useMemo(
    () => calculateBattleOutcome(effectiveCorrectPct),
    [effectiveCorrectPct]
  );

  // Resolve current wave & trigger 2D combat animations!
  const handleExecuteAttack = useCallback(() => {
    if (waveResolved || battleFinished) return;

    if (mode === 'live' && (liveState?.total ?? 0) === 0) {
      setCombatMessage(
        'لم تصل أصوات بعد! اطلب من القاعة التصويت أو بدّل لوضع "تحكم يدوي (أوفلاين)" في الزاوية.'
      );
      return;
    }

    const outcome = calculateBattleOutcome(effectiveCorrectPct);

    setWaveResolved(true);
    setShaking(true);

    if (outcome.attacker === 'knight') {
      setKnightAnim('attack');
      setZombieAnim('hurt');
      setZombieHp((prev) => Math.max(0, prev - outcome.damage));
      setFloatingDamage({
        target: 'zombie',
        amount: outcome.damage,
        critical: outcome.isCritical,
        key: Date.now(),
      });
      setCombatMessage(
        outcome.isCritical
          ? `ضربة حاسمة من الفارس! (${outcome.correctPercentage}% صواب) ← ${outcome.damage}- ضرر لزومبي الكتب!`
          : `الفارس يهاجم بنجاح! (${outcome.correctPercentage}% صواب) ← ${outcome.damage}- ضرر لزومبي الكتب!`
      );
    } else {
      setZombieAnim('attack');
      setKnightAnim('hurt');
      setKnightHp((prev) => Math.max(0, prev - outcome.damage));
      setFloatingDamage({
        target: 'knight',
        amount: outcome.damage,
        critical: outcome.isCritical,
        key: Date.now(),
      });
      setCombatMessage(
        `هجمة مضادة من زومبي الكتب! (${outcome.correctPercentage}% صواب فقط) ← الفارس يخسر ${outcome.damage} صحة!`
      );
    }

    setHistory((prev) => [
      ...prev,
      {
        waveId: currentQuestion.id,
        attacker: outcome.attacker,
        damage: outcome.damage,
        correctPercentage: outcome.correctPercentage,
      },
    ]);

    window.setTimeout(() => {
      setShaking(false);
      setKnightAnim('idle');
      setZombieAnim('idle');
    }, 650);
  }, [waveResolved, battleFinished, mode, liveState, effectiveCorrectPct, currentQuestion.id]);

  const handleNextWave = () => {
    if (waveIndex >= BATTLE_QUESTIONS.length - 1) {
      setBattleFinished(true);
      return;
    }
    setWaveIndex((prev) => prev + 1);
    setWaveResolved(false);
    setFloatingDamage(null);
    setCombatMessage('موجة جديدة بدأت! استعدوا لاختيار الإجابة الصحيحة.');
  };

  const handleResetBattle = () => {
    setWaveIndex(0);
    setRoundNonce((n) => n + 1);
    setKnightHp(KNIGHT_MAX_HP);
    setZombieHp(ZOMBIE_MAX_HP);
    setWaveResolved(false);
    setBattleFinished(false);
    setHistory([]);
    setFloatingDamage(null);
    setKnightAnim('idle');
    setZombieAnim('idle');
    setCombatMessage('بدأت معركة جديدة! صوّتوا للخيار الصحيح لهزيمة زومبي الكتب.');
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(voteUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  // Summary metrics
  const wavesWon = history.filter((h) => h.attacker === 'knight').length;
  const avgAccuracy =
    history.length > 0
      ? Math.round(history.reduce((acc, h) => acc + h.correctPercentage, 0) / history.length)
      : 0;
  const totalDamageDealt = history
    .filter((h) => h.attacker === 'knight')
    .reduce((acc, h) => acc + h.damage, 0);
  const knightVictory = knightHp > 0 && (zombieHp === 0 || wavesWon >= 5);

  const knightHpPct = Math.round((knightHp / KNIGHT_MAX_HP) * 100);
  const zombieHpPct = Math.round((zombieHp / ZOMBIE_MAX_HP) * 100);

  return (
    <div
      dir="rtl"
      className="w-full max-w-full min-h-full lg:h-full flex flex-col justify-between p-3 sm:p-4 lg:px-6 lg:py-4 bg-[#18181B] text-[#FFFFFF] gap-2.5 select-none animate-fadeIn overflow-x-hidden"
    >
      {/* TOP BAR: Title + Wave Counter + Instant Mode Toggle (Live QR vs Offline Manual) */}
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3F3F46] pb-2.5 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#27272A] border border-[#38BDF8]/60 flex items-center justify-center shrink-0">
            <Swords className="w-5 h-5 text-[#38BDF8]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-base sm:text-lg lg:text-xl font-black text-[#FFFFFF] leading-tight">
                معركة المعايير
              </h1>
              <span className="text-[11px] font-mono font-black px-2 py-0.5 rounded-md bg-[#27272A] border border-[#F59E0B]/50 text-[#F59E0B]">
                الموجة {Math.min(waveIndex + 1, BATTLE_QUESTIONS.length)} / {BATTLE_QUESTIONS.length}
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-[#D4D4D8] truncate">
              دراسة الحالة التفاعلية — فارس المعايير ضد زومبي الكتب (أغلبية &gt; 50% = هجوم الفارس)
            </p>
          </div>
        </div>

        {/* Instant Mode Toggle + Reset Button */}
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <div
            className="inline-flex items-center bg-[#27272A] border border-[#3F3F46] rounded-xl p-1 gap-1"
            role="group"
            aria-label="تبديل وضع التصويت"
          >
            <button
              type="button"
              onClick={() => setMode('live')}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                mode === 'live'
                  ? 'bg-[#38BDF8] text-[#18181B] shadow-sm'
                  : 'text-[#D4D4D8] hover:text-[#FFFFFF]'
              }`}
            >
              <Wifi className="w-3.5 h-3.5 shrink-0" />
              <span>تصويت مباشر (QR)</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('manual')}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                mode === 'manual'
                  ? 'bg-[#F59E0B] text-[#18181B] shadow-sm'
                  : 'text-[#D4D4D8] hover:text-[#FFFFFF]'
              }`}
            >
              <WifiOff className="w-3.5 h-3.5 shrink-0" />
              <span>تحكم يدوي (أوفلاين)</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleResetBattle}
            title="إعادة تشغيل المعركة"
            className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-[#27272A] hover:bg-[#3F3F46] border border-[#3F3F46] text-xs font-bold text-[#F4F4F5] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#A855F7]" />
            <span className="hidden sm:inline">إعادة</span>
          </button>
        </div>
      </header>

      {/* VICTORY / END SCREEN */}
      {battleFinished ? (
        <div className="flex-1 flex items-center justify-center p-2">
          <div className="w-full max-w-2xl rounded-2xl bg-[#27272A] border border-[#3F3F46] p-6 text-center space-y-5 shadow-2xl animate-fadeIn">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-[#18181B] border-2 border-[#10B981] flex items-center justify-center">
              {knightVictory ? (
                <Trophy className="w-9 h-9 text-[#F59E0B]" />
              ) : (
                <Skull className="w-9 h-9 text-[#EF4444]" />
              )}
            </div>

            <div className="space-y-1">
              <h2 className="text-2xl sm:text-3xl font-black text-[#FFFFFF]">
                {knightVictory
                  ? 'انتصار فارس المعايير! تم دحر زومبي الفوضى!'
                  : 'زومبي الكتب صمد هذه المرة — جولة إعادة؟'}
              </h2>
              <p className="text-xs sm:text-sm text-[#D4D4D8]">
                أثبتت القاعة إتقانها للمرجعيات الدولية (ISO 21502، PMBOK 7، PRINCE2، IPMA ICB، Scrum).
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-[#18181B] border border-[#3F3F46] p-3">
                <div className="text-2xl font-mono font-black text-[#10B981]">
                  {wavesWon} / {BATTLE_QUESTIONS.length}
                </div>
                <div className="text-xs text-[#D4D4D8] mt-0.5">الموجات الرابحة</div>
              </div>
              <div className="rounded-xl bg-[#18181B] border border-[#3F3F46] p-3">
                <div className="text-2xl font-mono font-black text-[#38BDF8]">{avgAccuracy}%</div>
                <div className="text-xs text-[#D4D4D8] mt-0.5">متوسط دقة الجمهور</div>
              </div>
              <div className="rounded-xl bg-[#18181B] border border-[#3F3F46] p-3">
                <div className="text-2xl font-mono font-black text-[#F59E0B]">
                  {totalDamageDealt}
                </div>
                <div className="text-xs text-[#D4D4D8] mt-0.5">إجمالي الضرر الموجّه</div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleResetBattle}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#10B981] hover:bg-[#059669] text-[#18181B] text-sm font-black shadow-lg transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>إعادة معركة المعايير من جديد</span>
            </button>
          </div>
        </div>
      ) : (
        /* MAIN ARENA + CONTROLS SPLIT */
        <div className="flex-1 min-h-0 flex flex-col gap-2.5 overflow-y-auto lg:overflow-hidden">
          {/* 1. 2D SVG BATTLE ARENA STAGE */}
          <section
            className={`relative rounded-2xl bg-gradient-to-b from-[#202026] via-[#18181B] to-[#141418] border border-[#3F3F46] px-3 sm:px-5 py-3 shadow-xl shrink-0 overflow-hidden ${
              shaking ? 'animate-arena-shake border-[#F59E0B]' : ''
            }`}
          >
            {/* Decorative Subtle Grid Floor */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-14 opacity-25"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #3F3F46 1px, transparent 1px), linear-gradient(to bottom, #3F3F46 1px, transparent 1px)',
                backgroundSize: '26px 14px',
              }}
            />

            {/* Top HP Bars HUD */}
            <div className="relative z-10 grid grid-cols-12 items-center gap-2 sm:gap-4 mb-1">
              {/* Knight HP (Right in RTL) */}
              <div className="col-span-5 space-y-1">
                <div className="flex items-center justify-between text-[11px] sm:text-xs font-black">
                  <span className="flex items-center gap-1 text-[#38BDF8]">
                    <Shield className="w-3.5 h-3.5 shrink-0" />
                    فارس المعايير
                  </span>
                  <span dir="ltr" className="font-mono text-[#FFFFFF]">
                    {knightHp}/{KNIGHT_MAX_HP} HP
                  </span>
                </div>
                <div className="w-full h-3 bg-[#27272A] rounded-full overflow-hidden border border-[#3F3F46] p-0.5">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      knightHpPct > 50
                        ? 'bg-gradient-to-l from-[#10B981] to-[#38BDF8]'
                        : knightHpPct > 25
                        ? 'bg-[#F59E0B]'
                        : 'bg-[#EF4444]'
                    }`}
                    style={{ width: `${knightHpPct}%` }}
                  />
                </div>
              </div>

              {/* Center VS Badge */}
              <div className="col-span-2 flex flex-col items-center justify-center">
                <span className="px-2.5 py-0.5 rounded-lg bg-[#27272A] border border-[#F59E0B]/50 font-mono text-xs font-black text-[#F59E0B]">
                  VS
                </span>
              </div>

              {/* Book Zombie HP (Left in RTL) */}
              <div className="col-span-5 space-y-1">
                <div className="flex items-center justify-between text-[11px] sm:text-xs font-black">
                  <span className="text-[#A855F7] truncate">{currentQuestion.zombieName}</span>
                  <span dir="ltr" className="font-mono text-[#FFFFFF] shrink-0">
                    {zombieHp}/{ZOMBIE_MAX_HP} HP
                  </span>
                </div>
                <div className="w-full h-3 bg-[#27272A] rounded-full overflow-hidden border border-[#3F3F46] p-0.5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#EF4444] to-[#A855F7] transition-all duration-500"
                    style={{ width: `${zombieHpPct}%` }}
                  />
                </div>
              </div>
            </div>

            {/* 2D Characters Stage */}
            <div className="relative z-10 flex items-center justify-between px-2 sm:px-10 lg:px-16 py-0.5 min-h-[120px] sm:min-h-[148px]">
              {/* Knight Side */}
              <div className="relative flex flex-col items-center">
                {floatingDamage && floatingDamage.target === 'knight' && (
                  <div
                    key={floatingDamage.key}
                    dir="ltr"
                    className="absolute -top-2 left-1/2 z-30 pointer-events-none font-mono text-2xl sm:text-3xl font-black text-[#EF4444] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] animate-float-damage"
                  >
                    -{floatingDamage.amount}
                    {floatingDamage.critical ? '!' : ''}
                  </div>
                )}
                {floatingDamage && floatingDamage.target === 'knight' && shaking && (
                  <svg
                    viewBox="0 0 80 80"
                    className="absolute inset-0 m-auto w-24 h-24 z-20 pointer-events-none animate-slash-flash"
                  >
                    <path d="M 14 14 L 66 66 M 66 14 L 14 66" stroke="#EF4444" strokeWidth="6" strokeLinecap="round" />
                  </svg>
                )}
                <KnightSvg state={knightHp === 0 ? 'defeated' : knightAnim} />
              </div>

              {/* Center Combat Banner */}
              <div className="hidden md:flex flex-col items-center text-center max-w-xs px-3 py-2 rounded-xl bg-[#27272A]/85 border border-[#3F3F46] backdrop-blur-sm">
                <span className="text-[11px] font-black text-[#F59E0B] mb-0.5">
                  {currentQuestion.waveTitle}
                </span>
                <p className="text-xs font-bold text-[#F4F4F5] leading-snug">
                  <BidiText text={combatMessage} />
                </p>
              </div>

              {/* Book Zombie Side */}
              <div className="relative flex flex-col items-center">
                {floatingDamage && floatingDamage.target === 'zombie' && (
                  <div
                    key={floatingDamage.key}
                    dir="ltr"
                    className="absolute -top-2 left-1/2 z-30 pointer-events-none font-mono text-2xl sm:text-3xl font-black text-[#10B981] drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] animate-float-damage"
                  >
                    -{floatingDamage.amount}
                    {floatingDamage.critical ? ' CRIT!' : ''}
                  </div>
                )}
                {floatingDamage && floatingDamage.target === 'zombie' && shaking && (
                  <svg
                    viewBox="0 0 90 90"
                    className="absolute inset-0 m-auto w-24 h-24 z-20 pointer-events-none animate-slash-flash"
                  >
                    <path d="M 12 72 Q 45 18 78 14" stroke="#38BDF8" strokeWidth="7" fill="none" strokeLinecap="round" />
                    <path d="M 22 78 Q 52 34 82 26" stroke="#10B981" strokeWidth="4" fill="none" strokeLinecap="round" />
                  </svg>
                )}
                <BookZombieSvg
                  tag={currentQuestion.zombieTag}
                  state={zombieHp === 0 ? 'defeated' : zombieAnim}
                />
              </div>
            </div>

            {/* Mobile Combat Banner */}
            <div className="md:hidden relative z-10 mt-1 text-center rounded-lg bg-[#27272A]/90 border border-[#3F3F46] px-2.5 py-1.5 text-[11px] font-bold text-[#F4F4F5]">
              <BidiText text={combatMessage} />
            </div>
          </section>

          {/* 2. QUESTION + VOTING PANEL (12-COL SPLIT) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 min-h-0 items-stretch">
            {/* RIGHT COLUMN (7 cols): Question & A/B/C Live Vote Bars */}
            <div className="lg:col-span-7 rounded-2xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-4 flex flex-col justify-between gap-2.5 shadow-md">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-[#38BDF8] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    سؤال الموجة {currentQuestion.id} من {BATTLE_QUESTIONS.length}
                  </span>
                  {mode === 'live' && (
                    <span className="inline-flex items-center gap-1 text-xs font-mono font-bold px-2.5 py-0.5 rounded-lg bg-[#18181B] border border-[#38BDF8]/40 text-[#38BDF8]">
                      <Users className="w-3.5 h-3.5" />
                      {liveState?.total ?? 0} مصوّت
                    </span>
                  )}
                </div>

                <h2 className="text-sm sm:text-base lg:text-[17px] font-black text-[#FFFFFF] leading-snug">
                  <BidiText text={currentQuestion.question} />
                </h2>
              </div>

              {/* 3 Options (A, B, C) with Live Percentage Bars */}
              <div className="space-y-2 my-auto">
                {(['A', 'B', 'C'] as VoteOptionKey[]).map((key) => {
                  const pct = displayedPercentages[key];
                  const isCorrect = key === currentQuestion.correctOption;
                  const isManualSelected = mode === 'manual' && manualMajorityOption === key;

                  const borderClass = waveResolved
                    ? isCorrect
                      ? 'border-[#10B981] bg-[#18181B]'
                      : 'border-[#3F3F46] bg-[#18181B]/60 opacity-75'
                    : isManualSelected
                    ? 'border-[#F59E0B] bg-[#18181B]'
                    : 'border-[#3F3F46] bg-[#18181B] hover:border-[#71717A]';

                  const barColor = waveResolved
                    ? isCorrect
                      ? '#10B981'
                      : '#52525B'
                    : key === 'A'
                    ? '#38BDF8'
                    : key === 'B'
                    ? '#10B981'
                    : '#A855F7';

                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={waveResolved || mode === 'live'}
                      onClick={() => mode === 'manual' && handleManualPickOption(key)}
                      className={`w-full text-right rounded-xl p-2.5 border transition-all relative overflow-hidden ${borderClass} ${
                        mode === 'manual' && !waveResolved ? 'cursor-pointer' : 'cursor-default'
                      }`}
                    >
                      {/* Animated Progress Fill */}
                      <div
                        className="absolute inset-y-0 right-0 opacity-20 transition-all duration-300 pointer-events-none"
                        style={{ width: `${pct}%`, backgroundColor: barColor }}
                      />

                      <div className="relative z-10 flex items-center justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <span
                            className="w-7 h-7 rounded-lg font-mono text-sm font-black flex items-center justify-center shrink-0 border"
                            style={{
                              backgroundColor: waveResolved && isCorrect ? '#10B981' : '#27272A',
                              color: waveResolved && isCorrect ? '#18181B' : barColor,
                              borderColor: barColor,
                            }}
                          >
                            {key}
                          </span>
                          <span className="text-xs sm:text-sm font-bold text-[#FFFFFF] leading-snug">
                            <BidiText text={currentQuestion.options[key]} />
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {waveResolved && isCorrect && (
                            <span className="text-[10px] font-black px-2 py-0.5 rounded bg-[#10B981] text-[#18181B]">
                              الصحيح
                            </span>
                          )}
                          <span dir="ltr" className="font-mono text-xs sm:text-sm font-black text-[#FFFFFF] w-10 text-left">
                            {pct}%
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Post-Resolution Explanation OR Action Hint */}
              {waveResolved ? (
                <div className="rounded-xl bg-[#18181B] border border-[#10B981]/50 px-3 py-2 flex flex-wrap items-center justify-between gap-2 animate-fadeIn">
                  <p className="text-xs text-[#F4F4F5] flex-1 min-w-[200px]">
                    <span className="font-black text-[#10B981] ml-1">التفسير الأكاديمي:</span>
                    <BidiText text={currentQuestion.explanation} />
                  </p>
                  <button
                    type="button"
                    onClick={handleNextWave}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#10B981] hover:bg-[#059669] text-[#18181B] text-xs font-black transition-all cursor-pointer shrink-0"
                  >
                    <span>
                      {waveIndex >= BATTLE_QUESTIONS.length - 1
                        ? 'عرض نتيجة المعركة'
                        : 'الموجة التالية'}
                    </span>
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="text-[11px] text-[#A1A1AA] flex items-center justify-between gap-2">
                  <span>
                    {mode === 'live'
                      ? 'تتحدث نسب التصويت لحظياً من هواتف الطلبة.'
                      : 'انقر على خيار الأغلبية أو حرك شريط النسبة على اليسار ثم نفّذ الهجمة.'}
                  </span>
                  <span className="font-mono text-[#38BDF8] shrink-0">
                    الضرر المتوقع: {previewOutcome.damage} HP
                  </span>
                </div>
              )}
            </div>

            {/* LEFT COLUMN (5 cols): Mode-Specific Control Deck (Live QR vs Offline Manual) */}
            <div className="lg:col-span-5 rounded-2xl bg-[#27272A] border border-[#3F3F46] p-3.5 sm:p-4 flex flex-col justify-between gap-2.5 shadow-md">
              {mode === 'live' ? (
                <>
                  <div className="flex items-center justify-between gap-2 border-b border-[#3F3F46] pb-2">
                    <span className="text-xs sm:text-sm font-black text-[#38BDF8] flex items-center gap-1.5">
                      <QrCode className="w-4 h-4" />
                      التصويت المباشر للجمهور
                    </span>
                    <span className="text-[11px] font-mono font-bold text-[#F4F4F5] bg-[#18181B] px-2 py-0.5 rounded border border-[#3F3F46]">
                      {sessionId}
                    </span>
                  </div>

                  {/* QR + Link Row */}
                  <div className="flex items-center gap-3 bg-[#18181B] border border-[#3F3F46] rounded-xl p-2.5 my-auto">
                    <div className="relative group shrink-0">
                      <QrCodeSvg value={voteUrl} size={108} />
                      <button
                        type="button"
                        onClick={() => setQrModalOpen(true)}
                        title="تكبير رمز QR للقاعة"
                        className="absolute bottom-1 left-1 p-1 rounded-md bg-[#18181B]/90 text-[#FFFFFF] border border-[#3F3F46] hover:bg-[#38BDF8] hover:text-[#18181B] transition-colors cursor-pointer"
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="text-[11px] font-bold text-[#F4F4F5]">
                        يمسح الطلبة الرمز لفتح 3 أزرار كبيرة (A · B · C):
                      </div>
                      <input
                        type="text"
                        dir="ltr"
                        value={customOrigin}
                        onChange={(e) => setCustomOrigin(e.target.value)}
                        aria-label="رابط الخادم للـ QR"
                        className="w-full bg-[#27272A] border border-[#3F3F46] focus:border-[#38BDF8] rounded-lg px-2 py-1 text-[11px] font-mono text-[#38BDF8] outline-none"
                      />
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={handleCopyLink}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#27272A] hover:bg-[#3F3F46] border border-[#3F3F46] text-[11px] font-bold text-[#FFFFFF] cursor-pointer"
                        >
                          {copiedUrl ? (
                            <Check className="w-3 h-3 text-[#10B981]" />
                          ) : (
                            <Copy className="w-3 h-3 text-[#38BDF8]" />
                          )}
                          <span>{copiedUrl ? 'تم النسخ' : 'نسخ الرابط'}</span>
                        </button>
                        <a
                          href={voteUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#27272A] hover:bg-[#3F3F46] border border-[#3F3F46] text-[11px] font-bold text-[#10B981]"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>تجربة التصويت</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => setQrModalOpen(true)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#27272A] hover:bg-[#3F3F46] border border-[#3F3F46] text-[11px] font-bold text-[#F59E0B] cursor-pointer"
                        >
                          <Maximize2 className="w-3 h-3" />
                          <span>تكبير QR</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Live Execute Attack Button */}
                  <button
                    type="button"
                    disabled={waveResolved}
                    onClick={handleExecuteAttack}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#38BDF8] hover:bg-[#0EA5E9] disabled:opacity-45 disabled:pointer-events-none text-[#18181B] text-xs sm:text-sm font-black flex items-center justify-center gap-2 shadow-lg transition-all active:scale-[0.98] cursor-pointer min-h-[44px]"
                  >
                    <Swords className="w-4 h-4" />
                    <span>
                      حسم التصويت المباشر وتنفيذ الهجمة ({liveState?.total ?? 0} صوت)
                    </span>
                  </button>
                </>
              ) : (
                /* OFFLINE MANUAL PRESENTER MODE */
                <>
                  <div className="flex items-center justify-between gap-2 border-b border-[#3F3F46] pb-2">
                    <span className="text-xs sm:text-sm font-black text-[#F59E0B] flex items-center gap-1.5">
                      <WifiOff className="w-4 h-4" />
                      التحكم اليدوي للمُقدّم (أوفلاين)
                    </span>
                    <span className="text-[11px] font-bold text-[#10B981] bg-[#18181B] px-2 py-0.5 rounded border border-[#10B981]/40">
                      بدون إنترنت
                    </span>
                  </div>

                  <div className="space-y-2.5 my-auto">
                    {/* Quick Majority Answer Buttons */}
                    <div className="space-y-1">
                      <div className="text-[11px] font-bold text-[#D4D4D8]">
                        1. اختر إجابة أغلبية القاعة (برفع الأيدي):
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {(['A', 'B', 'C'] as VoteOptionKey[]).map((opt) => {
                          const isSelected = manualMajorityOption === opt;
                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={waveResolved}
                              onClick={() => handleManualPickOption(opt)}
                              className={`py-2 rounded-xl font-mono text-sm font-black border transition-all cursor-pointer disabled:opacity-50 ${
                                isSelected
                                  ? 'bg-[#F59E0B] text-[#18181B] border-[#FFFFFF]'
                                  : 'bg-[#18181B] text-[#FFFFFF] border-[#3F3F46] hover:border-[#F59E0B]'
                              }`}
                            >
                              خيار {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Exact Correct Vote Percentage Slider */}
                    <div className="rounded-xl bg-[#18181B] border border-[#3F3F46] p-2.5 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#F4F4F5]">
                          2. نسبة التصويت الصحيح في القاعة:
                        </span>
                        <span
                          dir="ltr"
                          className={`font-mono font-black px-2 py-0.5 rounded ${
                            manualCorrectPct > 50
                              ? 'bg-[#10B981]/20 text-[#10B981]'
                              : 'bg-[#EF4444]/20 text-[#EF4444]'
                          }`}
                        >
                          {manualCorrectPct}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={5}
                        disabled={waveResolved}
                        value={manualCorrectPct}
                        onChange={(e) => setManualCorrectPct(Number(e.target.value))}
                        className="w-full accent-[#F59E0B] cursor-pointer"
                      />
                      <div className="grid grid-cols-4 gap-1.5">
                        {[
                          { label: '90% كاسحة', val: 90 },
                          { label: '75% قوية', val: 75 },
                          { label: '60% ضيقة', val: 60 },
                          { label: '30% خاطئة', val: 30 },
                        ].map((preset) => (
                          <button
                            key={preset.val}
                            type="button"
                            disabled={waveResolved}
                            onClick={() => {
                              setManualCorrectPct(preset.val);
                              if (preset.val > 50) {
                                setManualMajorityOption(currentQuestion.correctOption);
                              } else {
                                const wrongOpt = (['A', 'B', 'C'] as VoteOptionKey[]).find(
                                  (k) => k !== currentQuestion.correctOption
                                )!;
                                setManualMajorityOption(wrongOpt);
                              }
                            }}
                            className="py-1 px-1 rounded-lg bg-[#27272A] hover:bg-[#3F3F46] border border-[#3F3F46] text-[10px] font-bold text-[#F4F4F5] cursor-pointer disabled:opacity-50"
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Manual Execute Button */}
                  <button
                    type="button"
                    disabled={waveResolved}
                    onClick={handleExecuteAttack}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-2 shadow-lg transition-all active:scale-[0.98] cursor-pointer disabled:opacity-45 disabled:pointer-events-none min-h-[44px] ${
                      previewOutcome.attacker === 'knight'
                        ? 'bg-[#10B981] hover:bg-[#059669] text-[#18181B]'
                        : 'bg-[#EF4444] hover:bg-[#DC2626] text-[#FFFFFF]'
                    }`}
                  >
                    <Swords className="w-4 h-4" />
                    <span>
                      {previewOutcome.attacker === 'knight'
                        ? `تنفيذ هجوم الفارس (-${previewOutcome.damage} HP للزومبي)`
                        : `تنفيذ هجوم الزومبي (-${previewOutcome.damage} HP للفارس)`}
                    </span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen QR Modal for Lecture Halls */}
      {qrModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn"
          onClick={() => setQrModalOpen(false)}
        >
          <div
            className="bg-[#27272A] border border-[#3F3F46] rounded-2xl p-6 max-w-sm w-full text-center space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-base font-black text-[#FFFFFF]">
                امسح الرمز للتصويت في معركة المعايير
              </span>
              <button
                type="button"
                onClick={() => setQrModalOpen(false)}
                className="p-1.5 rounded-lg bg-[#18181B] text-[#F4F4F5] hover:text-[#FFFFFF] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex justify-center">
              <QrCodeSvg value={voteUrl} size={256} />
            </div>
            <div dir="ltr" className="text-xs font-mono text-[#38BDF8] break-all bg-[#18181B] p-2.5 rounded-lg border border-[#3F3F46]">
              {voteUrl}
            </div>
            <div className="text-xs text-[#D4D4D8]">
              رمز الجلسة: <span className="font-mono font-black text-[#10B981]">{sessionId}</span> · عدد المصوتين حالياً:{' '}
              <span className="font-mono font-black text-[#FFFFFF]">{liveState?.total ?? 0}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
