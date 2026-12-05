import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Swords,
  Shield,
  RotateCcw,
  Trophy,
  Skull,
  Scale,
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
  SkipForward,
  ArrowRight,
  X,
  Grid,
} from 'lucide-react';
import { BATTLE_QUESTIONS, VoteOptionKey } from '../data/battleQuestions';
import {
  UnifiedBattleState,
  PRESENTER_PIN,
  WAVE_DURATION_MS,
  computeRemainingWaveSeconds,
  createLocalInitialState,
  fetchLiveBattleState,
  getOrCreateSessionVoterId,
  getSavedPresenterUnlocked,
  resolveWaveLocally,
  savePresenterUnlocked,
  sendBattleAction,
  subscribeBroadcastBattle,
} from '../services/battleVoteService';
import { BidiText } from './BidiText';

interface BattleOfStandardsGameProps {
  onExitBattle?: () => void;
  onOpenOverview?: () => void;
}

/**
 * High-Precision Transparent Layered SVG: Pale-Masked Horned Knight
 */
const PaleKnightSvg: React.FC<{
  state: 'idle' | 'attack' | 'hurt' | 'defeated';
  dominance: number;
}> = ({ state, dominance }) => {
  const isLeading = dominance > 0 && state !== 'defeated';
  const animClass =
    state === 'attack'
      ? 'animate-knight-attack'
      : state === 'hurt'
      ? 'animate-knight-knockback'
      : state === 'defeated'
      ? 'opacity-35 translate-y-5 rotate-12 grayscale transition-all duration-500'
      : 'animate-knight-idle';

  const glowStrength = 12 + Math.round(dominance * 22);

  return (
    <div className="relative flex items-center justify-center w-full h-full">
      {isLeading && (
        <div
          className="pointer-events-none absolute inset-0 rounded-full animate-soul-aura"
          style={{
            background: `radial-gradient(circle, rgba(224,242,254,${
              0.24 + dominance * 0.34
            }) 0%, rgba(56,189,248,${0.2 + dominance * 0.28}) 44%, transparent 72%)`,
            transform: `scale(${1.12 + dominance * 0.25})`,
          }}
        />
      )}

      <svg
        viewBox="0 0 210 250"
        className={`relative z-10 w-[clamp(118px,36vw,235px)] max-h-[94%] h-auto select-none overflow-visible ${animClass}`}
        style={{
          filter: isLeading
            ? `drop-shadow(0 0 ${glowStrength}px rgba(56, 189, 248, ${0.5 + dominance * 0.45}))`
            : 'drop-shadow(0 12px 18px rgba(0,0,0,0.75))',
        }}
        role="img"
        aria-label="فارس المعايير المقنّع"
      >
        <defs>
          <linearGradient id="maskShade" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="72%" stopColor="#F1F5F9" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>
          <linearGradient id="cloakMain" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="52%" stopColor="#334155" />
            <stop offset="100%" stopColor="#1E293B" />
          </linearGradient>
          <linearGradient id="cloakDark" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#334155" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
          <linearGradient id="silverBlade" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="50%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>
          <linearGradient id="swordEnergyFlame" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#E0F2FE" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
        </defs>

        <ellipse cx="105" cy="238" rx="46" ry="8" fill="#020308" fillOpacity="0.78" />

        {isLeading && (
          <g className="pointer-events-none">
            <circle cx="52" cy="175" r={2.5 + dominance * 2} fill="#E0F2FE" className="animate-ember-1" />
            <circle cx="158" cy="155" r={2.5 + dominance * 2.2} fill="#38BDF8" className="animate-ember-2" />
            <circle cx="105" cy="190" r={2 + dominance * 1.8} fill="#FFFFFF" className="animate-ember-3" />
          </g>
        )}

        {/* Separate Sword Layer */}
        <g className={state === 'attack' ? 'animate-sword-combo' : 'animate-sword-idle'}>
          {isLeading && (
            <g className="animate-sword-flame" opacity={0.6 + dominance * 0.4}>
              <path
                d="M 48 134 Q 32 118 46 106 Q 68 122 158 206 Q 176 220 162 228 Q 140 218 52 146 Z"
                fill="url(#swordEnergyFlame)"
                filter="blur(2px)"
              />
              <path
                d="M 142 194 Q 172 198 178 224 Q 154 222 132 204 Z"
                fill="#E0F2FE"
                opacity="0.85"
              />
            </g>
          )}

          <path
            d="M 48 134 L 58 124 L 84 148 L 74 158 Z"
            fill="#94A3B8"
            stroke="#0F172A"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <line x1="56" y1="138" x2="65" y2="129" stroke="#1E293B" strokeWidth="2.4" />
          <line x1="64" y1="145" x2="73" y2="136" stroke="#1E293B" strokeWidth="2.4" />
          <path
            d="M 66 158 L 86 138 L 93 145 L 73 165 Z"
            fill="#CBD5E1"
            stroke="#0F172A"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M 80 156 L 91 145 L 166 218 L 159 221 L 80 156 Z"
            fill="url(#silverBlade)"
            stroke="#0F172A"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <line
            x1="92"
            y1="156"
            x2="158"
            y2="214"
            stroke={isLeading ? '#FFFFFF' : '#E2E8F0'}
            strokeWidth={isLeading ? '2.6' : '1.6'}
            strokeLinecap="round"
          />
        </g>

        {/* Void Body & Legs */}
        <path
          d="M 84 184 L 126 184 L 124 214 L 116 232 Q 112 238 109 230 L 106 214 L 102 214 L 99 230 Q 96 238 92 232 L 86 214 Z"
          fill="#05060A"
          stroke="#05060A"
          strokeWidth="2"
        />

        {/* Separate Cloak Layer */}
        <g className="animate-cloak-sway">
          <path
            d="M 96 142 C 74 150 64 182 64 218 L 72 223 L 77 215 L 84 224 L 91 214 L 104 198 Z"
            fill="url(#cloakDark)"
            stroke="#0F172A"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path d="M 92 148 C 80 166 74 188 73 214" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 96 154 C 86 174 82 194 83 216" fill="none" stroke="#475569" strokeWidth="1.6" strokeLinecap="round" />
          <path
            d="M 98 142 C 122 144 143 166 146 214 L 138 224 L 130 214 L 122 221 L 113 206 C 102 190 95 168 98 142 Z"
            fill="url(#cloakMain)"
            stroke="#0F172A"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path d="M 108 148 C 118 168 128 190 135 215" fill="none" stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M 118 150 C 130 168 138 188 141 208" fill="none" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M 103 152 C 110 172 118 190 124 210" fill="none" stroke="#64748B" strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />
          <path d="M 94 142 Q 105 147 116 142" fill="none" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
        </g>

        {/* Horned Pale Mask */}
        <g>
          <path
            d="
              M 66 78
              C 46 66 44 36 62 19
              C 70 12 81 10 89 14
              C 84 18 79 20 84 23
              C 78 24 72 28 69 36
              C 63 50 67 66 80 71
              C 96 74 114 74 130 71
              C 143 66 147 50 141 36
              C 138 28 132 24 126 23
              C 131 20 126 18 121 14
              C 129 10 140 12 148 19
              C 166 36 164 66 144 78
              C 145 104 142 126 134 136
              C 126 145 116 146 105 146
              C 94 146 84 145 76 136
              C 68 126 65 104 66 78
              Z
            "
            fill="url(#maskShade)"
            stroke="#0F172A"
            strokeWidth="4.2"
            strokeLinejoin="round"
          />
          <path
            d="M 74 128 C 82 138 94 140 105 140 C 118 140 128 136 134 124 C 138 112 139 94 138 80"
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.7"
          />
          <ellipse cx="86" cy="112" rx="13.5" ry="15.5" fill="#05060A" />
          <ellipse cx="124" cy="112" rx="13.5" ry="15.5" fill="#05060A" />
          {isLeading && (
            <>
              <circle cx="83" cy="107" r={2 + dominance * 1.6} fill="#E0F2FE" opacity={0.5 + dominance * 0.5} />
              <circle cx="121" cy="107" r={2 + dominance * 1.6} fill="#E0F2FE" opacity={0.5 + dominance * 0.5} />
            </>
          )}
        </g>
      </svg>
    </div>
  );
};

/**
 * Animated SVG: Book Zombie Monster
 */
const BookZombieSvg: React.FC<{
  tag: string;
  state: 'idle' | 'attack' | 'hurt' | 'defeated';
  dominance: number;
  hitBurstKey: number | null;
}> = ({ tag, state, dominance, hitBurstKey }) => {
  const isDominating = dominance > 0 && state !== 'defeated';
  const scaleUp = state === 'defeated' ? 0.9 : 1 + dominance * 0.22;

  const animClass =
    state === 'attack'
      ? 'animate-zombie-attack'
      : state === 'hurt'
      ? 'animate-zombie-knockback'
      : state === 'defeated'
      ? 'opacity-35 translate-y-5 -rotate-12 grayscale transition-all duration-500'
      : isDominating
      ? 'animate-zombie-enraged'
      : 'animate-zombie-idle';

  return (
    <div
      className="relative flex items-center justify-center w-full h-full transition-transform duration-500 ease-out"
      style={{ transform: `scale(${scaleUp})` }}
    >
      {isDominating && (
        <div
          className="pointer-events-none absolute inset-0 rounded-full animate-soul-aura"
          style={{
            background: `radial-gradient(circle, rgba(239,68,68,${
              0.26 + dominance * 0.34
            }) 0%, rgba(147,51,234,${0.26 + dominance * 0.3}) 46%, transparent 74%)`,
            transform: `scale(${1.15 + dominance * 0.24})`,
          }}
        />
      )}

      {/* Flying Torn Paper Shards Burst on Hit */}
      {hitBurstKey !== null && (
        <svg
          key={hitBurstKey}
          viewBox="-90 -90 180 180"
          className="pointer-events-none absolute inset-0 m-auto w-44 h-44 sm:w-60 sm:h-60 z-30 overflow-visible"
        >
          <polygon points="-8,-6 10,-9 12,5 -5,8" fill="#FEF3C7" stroke="#B45309" strokeWidth="1.5" className="animate-paper-1" />
          <polygon points="-6,-8 11,-4 7,9 -9,4" fill="#FDE68A" stroke="#92400E" strokeWidth="1.5" className="animate-paper-2" />
          <polygon points="-10,-4 8,-8 10,6 -7,9" fill="#FEF9C3" stroke="#B45309" strokeWidth="1.5" className="animate-paper-3" />
          <polygon points="-7,-7 9,-5 6,8 -9,5" fill="#FEF3C7" stroke="#92400E" strokeWidth="1.5" className="animate-paper-4" />
          <polygon points="-5,-9 8,-6 5,7 -8,3" fill="#FFFFFF" stroke="#D97706" strokeWidth="1.5" className="animate-paper-5" />
          <polygon points="-9,-5 7,-9 11,4 -4,8" fill="#FDE68A" stroke="#B45309" strokeWidth="1.5" className="animate-paper-6" />
        </svg>
      )}

      <svg
        viewBox="0 0 210 220"
        className={`relative z-10 w-[clamp(118px,36vw,230px)] max-h-[92%] h-auto select-none overflow-visible ${animClass}`}
        style={{
          filter: isDominating
            ? `drop-shadow(0 0 ${14 + Math.round(dominance * 20)}px rgba(239, 68, 68, ${
                0.55 + dominance * 0.42
              }))`
            : 'drop-shadow(0 12px 20px rgba(147,51,234,0.38))',
        }}
        role="img"
        aria-label="وحش زومبي كتب المعايير"
      >
        <ellipse cx="105" cy="206" rx="58" ry="9" fill="#020308" fillOpacity="0.8" />

        <g className="animate-page-flap-left">
          <path
            d="M 48 64 L 10 42 L 20 74 L 6 94 L 48 102 Z"
            fill="#FEF3C7"
            stroke="#92400E"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <line x1="20" y1="60" x2="42" y2="72" stroke="#B45309" strokeWidth="1.6" />
          <line x1="16" y1="84" x2="42" y2="88" stroke="#B45309" strokeWidth="1.6" />
        </g>

        <g className="animate-page-flap-right">
          <path
            d="M 162 64 L 198 42 L 188 74 L 202 96 L 162 102 Z"
            fill="#FEF3C7"
            stroke="#92400E"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <line x1="168" y1="70" x2="190" y2="58" stroke="#B45309" strokeWidth="1.6" />
          <line x1="168" y1="88" x2="192" y2="82" stroke="#B45309" strokeWidth="1.6" />
        </g>

        <path
          d="M 152 114 Q 186 102 198 116 Q 184 126 196 136 Q 178 136 152 134 Z"
          fill="#4ADE80"
          stroke="#14532D"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path
          d="M 54 118 Q 28 110 22 126 Q 36 134 54 136 Z"
          fill="#4ADE80"
          stroke="#14532D"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />

        <rect x="72" y="166" width="16" height="32" rx="6" fill="#3F6212" stroke="#84CC16" strokeWidth="2.2" />
        <rect x="122" y="166" width="16" height="32" rx="6" fill="#3F6212" stroke="#84CC16" strokeWidth="2.2" />

        <rect
          x="48"
          y="36"
          width="114"
          height="136"
          rx="14"
          fill={isDominating ? '#4C0519' : '#4C1D95'}
          stroke={isDominating ? '#EF4444' : '#A855F7'}
          strokeWidth="3.5"
        />
        <rect
          x="48"
          y="36"
          width="24"
          height="136"
          rx="8"
          fill={isDominating ? '#2A0410' : '#2E1065'}
          stroke={isDominating ? '#F87171' : '#C084FC'}
          strokeWidth="2"
        />
        <rect x="150" y="44" width="16" height="120" rx="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
        <line x1="155" y1="50" x2="155" y2="158" stroke="#B45309" strokeWidth="1.5" />
        <line x1="160" y1="50" x2="160" y2="158" stroke="#B45309" strokeWidth="1.5" />

        <path
          d="M 102 134 L 116 184 L 105 174 L 94 186 Z"
          fill="#EF4444"
          stroke="#7F1D1D"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        <rect x="80" y="48" width="62" height="22" rx="6" fill="#090A10" stroke="#F59E0B" strokeWidth="1.8" />
        <text
          x="111"
          y="63"
          textAnchor="middle"
          fill="#F59E0B"
          fontSize="12"
          fontWeight="800"
          fontFamily="IBM Plex Mono, monospace"
        >
          {tag}
        </text>

        <g
          className="animate-zombie-eye"
          style={{
            filter: isDominating ? 'drop-shadow(0 0 11px #EF4444)' : 'drop-shadow(0 0 5px #EF4444)',
          }}
        >
          <ellipse cx="92" cy="94" rx="11" ry="9" fill="#05060A" stroke="#EF4444" strokeWidth="2.2" />
          <circle cx="95" cy="94" r={isDominating ? 5.2 : 4.2} fill={isDominating ? '#FCA5A5' : '#EF4444'} />
          <ellipse cx="130" cy="94" rx="11" ry="9" fill="#05060A" stroke="#EF4444" strokeWidth="2.2" />
          <circle cx="133" cy="94" r={isDominating ? 5.2 : 4.2} fill={isDominating ? '#FCA5A5' : '#EF4444'} />
        </g>

        <line x1="78" y1="81" x2="104" y2="88" stroke="#A3E635" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="144" y1="81" x2="118" y2="88" stroke="#A3E635" strokeWidth="3.5" strokeLinecap="round" />

        <g className="animate-zombie-mouth">
          <path
            d="M 80 122 Q 111 142 142 122 L 139 144 Q 111 156 83 144 Z"
            fill="#05060A"
            stroke={isDominating ? '#EF4444' : '#84CC16'}
            strokeWidth="2.2"
          />
          <polygon points="89,126 96,126 92.5,139" fill="#FFFFFF" />
          <polygon points="107,131 115,131 111,144" fill="#FFFFFF" />
          <polygon points="126,126 133,126 129.5,139" fill="#FFFFFF" />
        </g>
      </svg>
    </div>
  );
};

/**
 * Compact Mobile-Safe Circular 10s Countdown Ring
 */
const CountdownBadge: React.FC<{
  phase: UnifiedBattleState['phase'];
  secondsLeft: number;
  progressRatio: number;
}> = ({ phase, secondsLeft, progressRatio }) => {
  const radius = 21;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - Math.max(0, Math.min(1, progressRatio)));

  const color =
    phase === 'resolving'
      ? '#10B981'
      : secondsLeft <= 3
      ? '#EF4444'
      : secondsLeft <= 6
      ? '#F59E0B'
      : '#38BDF8';

  return (
    <div
      className={`relative flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#0d1018]/95 border shadow-[0_0_16px_rgba(56,189,248,0.18)] shrink-0 ${
        phase === 'voting' && secondsLeft <= 3
          ? 'border-[#EF4444] animate-pulse'
          : 'border-[#2b314a]'
      }`}
    >
      <svg viewBox="0 0 52 52" className="w-full h-full -rotate-90">
        <circle cx="26" cy="26" r={radius} fill="none" stroke="#1b1f30" strokeWidth="4" />
        <circle
          cx="26"
          cy="26"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{ transition: 'stroke-dashoffset 110ms linear, stroke 200ms ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        {phase === 'lobby' ? (
          <span className="font-mono text-[11px] font-black text-[#F59E0B]">10s</span>
        ) : phase === 'finished' ? (
          <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-[#F59E0B]" />
        ) : (
          <>
            <span
              dir="ltr"
              className="font-mono text-base sm:text-lg font-black tabular-nums"
              style={{ color }}
            >
              {secondsLeft}
            </span>
            <span className="text-[8px] font-bold text-[#94A3B8]">
              {phase === 'resolving' ? 'التالي' : 'ثانية'}
            </span>
          </>
        )}
      </div>
    </div>
  );
};

export const BattleOfStandardsGame: React.FC<BattleOfStandardsGameProps> = ({
  onExitBattle,
  onOpenOverview,
}) => {
  const [voterId] = useState<string>(() => getOrCreateSessionVoterId());
  const [battle, setBattle] = useState<UnifiedBattleState>(() => createLocalInitialState(1));
  const [isOnlineSync, setIsOnlineSync] = useState<boolean>(true);
  const [clockOffsetMs, setClockOffsetMs] = useState<number>(0);

  // Presenter PIN lock state (5273)
  const [isPresenterUnlocked, setIsPresenterUnlocked] = useState<boolean>(() =>
    getSavedPresenterUnlocked()
  );
  const [pinModalOpen, setPinModalOpen] = useState<boolean>(false);
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<string>('');

  // Per-wave locked student choice
  const [lockedChoice, setLockedChoice] = useState<VoteOptionKey | null>(null);
  const lockedWaveKeyRef = useRef<string>('');

  // Strict per-wave countdown state (10 -> 0 for voting, 4 -> 0 for resolving)
  const [secondsLeft, setSecondsLeft] = useState<number>(10);
  const [timerProgress, setTimerProgress] = useState<number>(1);

  // Combat animations (supports Knight attack, Zombie attack, AND mutual Draw clash!)
  const [shaking, setShaking] = useState<boolean>(false);
  const [knightAnim, setKnightAnim] = useState<'idle' | 'attack' | 'hurt'>('idle');
  const [zombieAnim, setZombieAnim] = useState<'idle' | 'attack' | 'hurt'>('idle');
  const [zombieHitBurstKey, setZombieHitBurstKey] = useState<number | null>(null);
  const [showKnightSlash, setShowKnightSlash] = useState<number | null>(null);
  const [showZombieWave, setShowZombieWave] = useState<number | null>(null);
  const [knightDamagePopup, setKnightDamagePopup] = useState<{
    label: string;
    key: number;
  } | null>(null);
  const [zombieDamagePopup, setZombieDamagePopup] = useState<{
    label: string;
    key: number;
  } | null>(null);

  const lastAnimatedResolutionRef = useRef<string>('');
  const battleRef = useRef<UnifiedBattleState>(battle);
  const lockedChoiceRef = useRef<VoteOptionKey | null>(lockedChoice);
  const isOnlineRef = useRef<boolean>(isOnlineSync);
  const clockOffsetRef = useRef<number>(clockOffsetMs);
  const resolvingGuardRef = useRef<boolean>(false);

  battleRef.current = battle;
  lockedChoiceRef.current = lockedChoice;
  isOnlineRef.current = isOnlineSync;
  clockOffsetRef.current = clockOffsetMs;

  const applySyncedState = useCallback((next: UnifiedBattleState) => {
    const offset = next.serverTime - Date.now();
    setClockOffsetMs(offset);
    setBattle(next);
    setIsOnlineSync(true);

    const nextWaveKey = `${next.roundId}_${next.waveIndex}`;
    if (lockedWaveKeyRef.current !== nextWaveKey) {
      lockedWaveKeyRef.current = nextWaveKey;
      setLockedChoice(null);
    }
  }, []);

  // Trigger synchronized combat animations whenever a wave resolution occurs
  useEffect(() => {
    if (battle.phase !== 'resolving' || !battle.lastResolution) return;
    const resKey = `${battle.roundId}_${battle.lastResolution.waveIndex}_${battle.resolveStartedAt}`;
    if (lastAnimatedResolutionRef.current === resKey) return;
    lastAnimatedResolutionRef.current = resKey;

    const res = battle.lastResolution;
    const fxKey = Date.now();

    setShaking(true);

    if (res.struckTarget === 'both') {
      // Mutual final Draw Clash (4 correct vs 4 wrong)!
      setKnightAnim('attack');
      setZombieAnim('attack');
      setShowKnightSlash(fxKey);
      setShowZombieWave(fxKey);
      setZombieHitBurstKey(fxKey);
      setKnightDamagePopup({
        label: res.knightDamageTaken > 0 ? `-${res.knightDamageTaken}%` : '20%!',
        key: fxKey,
      });
      setZombieDamagePopup({
        label: res.zombieDamageTaken > 0 ? `-${res.zombieDamageTaken}%` : '20%!',
        key: fxKey,
      });
    } else if (res.struckTarget === 'zombie') {
      setKnightAnim('attack');
      setZombieAnim('hurt');
      setShowKnightSlash(fxKey);
      setZombieHitBurstKey(fxKey);
      setZombieDamagePopup({
        label:
          res.zombieDamageTaken > 0
            ? `-${res.zombieDamageTaken}%${res.isFinishingBlow ? ' KO!' : ''}`
            : 'درع 15%!',
        key: fxKey,
      });
    } else {
      setZombieAnim('attack');
      setKnightAnim('hurt');
      setShowZombieWave(fxKey);
      setKnightDamagePopup({
        label:
          res.knightDamageTaken > 0
            ? `-${res.knightDamageTaken}%${res.isFinishingBlow ? ' KO!' : ''}`
            : 'درع 15%!',
        key: fxKey,
      });
    }

    const t = window.setTimeout(() => {
      setShaking(false);
      setKnightAnim('idle');
      setZombieAnim('idle');
      setShowKnightSlash(null);
      setShowZombieWave(null);
      setZombieHitBurstKey(null);
    }, 920);

    return () => window.clearTimeout(t);
  }, [battle.phase, battle.lastResolution, battle.roundId, battle.resolveStartedAt]);

  // Realtime polling + BroadcastChannel
  useEffect(() => {
    let mounted = true;

    const syncNow = async () => {
      const serverState = await fetchLiveBattleState();
      if (!mounted) return;
      if (serverState) {
        const cur = battleRef.current;
        if (!isOnlineRef.current && cur.phase !== 'lobby' && serverState.phase === 'lobby') {
          return;
        }
        applySyncedState(serverState);
      } else {
        setIsOnlineSync(false);
      }
    };

    syncNow();
    const pollMs = battle.phase === 'voting' || battle.phase === 'resolving' ? 950 : 1800;
    const interval = window.setInterval(syncNow, pollMs);
    const unsub = subscribeBroadcastBattle((broadcastState) => {
      if (mounted) applySyncedState(broadcastState);
    });

    return () => {
      mounted = false;
      window.clearInterval(interval);
      unsub();
    };
  }, [battle.phase, applySyncedState]);

  /**
   * STRICT 10-SECOND PER-WAVE TIMER (with guaranteed clearInterval on every wave/phase change)
   * Computes remaining seconds strictly from the current wave's `waveStartTimestamp`:
   * Math.max(0, 10 - Math.floor((syncedNow - waveStartTimestamp) / 1000))
   */
  useEffect(() => {
    resolvingGuardRef.current = false;

    if (battle.phase === 'lobby' || battle.phase === 'finished') {
      setSecondsLeft(10);
      setTimerProgress(1);
      return;
    }

    const activeStartTs =
      battle.phase === 'voting' ? battle.waveStartTimestamp : battle.resolveStartedAt;
    const durationMs =
      battle.phase === 'voting' ? battle.waveDurationMs : battle.resolveDurationMs;
    const durationSec = Math.round(durationMs / 1000);

    if (activeStartTs === null) {
      setSecondsLeft(durationSec);
      setTimerProgress(1);
      return;
    }

    const updateTick = async () => {
      const syncedNow = Date.now() + (isOnlineRef.current ? clockOffsetRef.current : 0);
      const elapsedMs = Math.max(0, syncedNow - activeStartTs);
      const remMs = Math.max(0, durationMs - elapsedMs);
      const remSec = computeRemainingWaveSeconds(activeStartTs, syncedNow, durationSec);

      setSecondsLeft(remSec);
      setTimerProgress(remMs / durationMs);

      if (remMs <= 0 && !resolvingGuardRef.current) {
        resolvingGuardRef.current = true;
        try {
          if (isOnlineRef.current) {
            const updated = await fetchLiveBattleState();
            if (updated && updated.phase !== battle.phase) {
              applySyncedState(updated);
              return;
            }
          }

          // Offline / Weak-Internet Automatic Continuation
          setIsOnlineSync(false);
          const localNow = Date.now();
          if (battle.phase === 'voting') {
            setBattle((prev) =>
              prev.phase === 'voting'
                ? resolveWaveLocally(prev, lockedChoiceRef.current, localNow)
                : prev
            );
          } else if (battle.phase === 'resolving') {
            setBattle((prev) => {
              if (prev.phase !== 'resolving') return prev;
              // Mandatory all 8 waves: finish ONLY after Wave 8!
              if (prev.waveIndex >= BATTLE_QUESTIONS.length - 1) {
                return { ...prev, phase: 'finished', updatedAt: localNow };
              }
              const nextWave = prev.waveIndex + 1;
              lockedWaveKeyRef.current = `${prev.roundId}_${nextWave}`;
              setLockedChoice(null);
              return {
                ...prev,
                waveIndex: nextWave,
                phase: 'voting',
                waveStartTimestamp: localNow,
                resolveStartedAt: null,
                counts: { A: 0, B: 0, C: 0 },
                totalVotes: 0,
                percentages: { A: 0, B: 0, C: 0 },
                updatedAt: localNow,
              };
            });
          }
        } finally {
          resolvingGuardRef.current = false;
        }
      }
    };

    // Immediate initial sync on wave entry so 10s displays instantly without delay
    updateTick();
    const intervalId = window.setInterval(updateTick, 100);

    // Strictly clean up previous wave timer on any wave/phase change!
    return () => {
      window.clearInterval(intervalId);
    };
  }, [
    battle.roundId,
    battle.waveIndex,
    battle.phase,
    battle.waveStartTimestamp,
    battle.resolveStartedAt,
    battle.waveDurationMs,
    battle.resolveDurationMs,
    applySyncedState,
  ]);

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
      setPinError('رمز غير صحيح! أدخل رمز المُقدّم الصحيح.');
    }
  };

  // Presenter Actions (PIN 5273)
  const handleStartBattle = async () => {
    if (!isPresenterUnlocked) return;
    lastAnimatedResolutionRef.current = '';
    setKnightDamagePopup(null);
    setZombieDamagePopup(null);
    setLockedChoice(null);

    const serverState = await sendBattleAction({ action: 'start', pin: PRESENTER_PIN });
    if (serverState) {
      applySyncedState(serverState);
    } else {
      setIsOnlineSync(false);
      const now = Date.now();
      const nextRound = battle.roundId + 1;
      lockedWaveKeyRef.current = `${nextRound}_0`;
      setBattle({
        ...createLocalInitialState(nextRound),
        phase: 'voting',
        waveIndex: 0,
        waveStartTimestamp: now,
        serverTime: now,
        updatedAt: now,
      });
    }
  };

  const handleResetBattle = async () => {
    if (!isPresenterUnlocked) return;
    lastAnimatedResolutionRef.current = '';
    setKnightDamagePopup(null);
    setZombieDamagePopup(null);
    setLockedChoice(null);

    const serverState = await sendBattleAction({ action: 'reset', pin: PRESENTER_PIN });
    if (serverState) {
      applySyncedState(serverState);
    } else {
      setIsOnlineSync(false);
      const nextRound = battle.roundId + 1;
      lockedWaveKeyRef.current = `${nextRound}_0`;
      setBattle(createLocalInitialState(nextRound));
    }
  };

  const handleSkipWave = async () => {
    if (!isPresenterUnlocked) return;
    const serverState = await sendBattleAction({ action: 'force-next', pin: PRESENTER_PIN });
    if (serverState) {
      applySyncedState(serverState);
    } else {
      const localNow = Date.now();
      setBattle((prev) => {
        if (prev.phase === 'voting') {
          return resolveWaveLocally(prev, lockedChoiceRef.current, localNow);
        }
        if (prev.phase === 'resolving') {
          if (prev.waveIndex >= BATTLE_QUESTIONS.length - 1) {
            return { ...prev, phase: 'finished', updatedAt: localNow };
          }
          const nextWave = prev.waveIndex + 1;
          lockedWaveKeyRef.current = `${prev.roundId}_${nextWave}`;
          setLockedChoice(null);
          return {
            ...prev,
            waveIndex: nextWave,
            phase: 'voting',
            waveStartTimestamp: localNow,
            resolveStartedAt: null,
            counts: { A: 0, B: 0, C: 0 },
            totalVotes: 0,
            percentages: { A: 0, B: 0, C: 0 },
            updatedAt: localNow,
          };
        }
        return prev;
      });
    }
  };

  // Student Vote Action
  const handleVoteOption = async (choice: VoteOptionKey) => {
    if (battle.phase !== 'voting' || lockedChoice !== null) return;
    lockedWaveKeyRef.current = `${battle.roundId}_${battle.waveIndex}`;
    setLockedChoice(choice);

    const serverState = await sendBattleAction({
      action: 'vote',
      voterId,
      waveIndex: battle.waveIndex,
      roundId: battle.roundId,
      choice,
    });
    if (serverState) {
      applySyncedState(serverState);
    } else {
      setIsOnlineSync(false);
    }
  };

  const currentQuestion = BATTLE_QUESTIONS[battle.waveIndex] || BATTLE_QUESTIONS[0];
  const isFinalWave = battle.waveIndex >= BATTLE_QUESTIONS.length - 1;

  const knightDominance =
    battle.knightHp > battle.zombieHp
      ? Math.min(1, (battle.knightHp - battle.zombieHp) / 45)
      : 0;
  const zombieDominance =
    battle.zombieHp > battle.knightHp
      ? Math.min(1, (battle.zombieHp - battle.knightHp) / 45)
      : 0;

  const displayedPercentages: Record<VoteOptionKey, number> =
    battle.phase === 'resolving' && battle.lastResolution
      ? battle.lastResolution.percentages
      : { A: 0, B: 0, C: 0 };

  const activeResolution = battle.phase === 'resolving' ? battle.lastResolution : null;

  const combatBannerText = activeResolution
    ? activeResolution.finalOutcome === 'draw'
      ? `⚖️ تصادم نهائي متكافئ! (4 صحيحة مقابل 4 خاطئة) — تساوي الصحة 20% مقابل 20%!`
      : activeResolution.finalOutcome === 'knight-win'
      ? `⚡ الضربة القاضية! الفارس يُنهي كامل صحة الكتاب (-${activeResolution.zombieDamageTaken}%)!`
      : activeResolution.finalOutcome === 'zombie-win'
      ? `💀 الضربة القاضية! وحش الكتاب يُنهي كامل صحة الفارس (-${activeResolution.knightDamageTaken}%)!`
      : activeResolution.struckTarget === 'zombie'
      ? `⚔️ هجوم الفارس! (${activeResolution.correctPercentage}% صواب) ← الكتاب -${activeResolution.zombieDamageTaken}%`
      : `🔥 هجوم الكتاب! (${activeResolution.correctPercentage}% صواب) ← الفارس -${activeResolution.knightDamageTaken}%`
    : battle.phase === 'voting'
    ? lockedChoice
      ? 'تم تسجيل إجابتك، بانتظار انتهاء الوقت...'
      : isFinalWave
      ? 'الموجة الثامنة الحاسمة! اختر إجابتك خلال 10 ثوانٍ!'
      : 'اضغط على الإجابة الصحيحة قبل انتهاء الـ 10 ثوانٍ!'
    : 'ساحة معركة المعايير — 8 أسئلة حاسمة (10 ثوانٍ لكل سؤال)';

  // Derive final outcome from correctAnswersCount (strictly matches 5+ win / 4 draw / <=3 loss)
  const resolvedFinalOutcome =
    battle.finalOutcome !== 'ongoing'
      ? battle.finalOutcome
      : battle.correctAnswersCount > 4
      ? 'knight-win'
      : battle.correctAnswersCount < 4
      ? 'zombie-win'
      : 'draw';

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
          TOP SECTION (62% OF 100dvh): DARK FANTASY BATTLE ARENA
         ================================================================= */}
      <section
        className={`relative z-10 h-[62%] min-h-0 w-full rounded-2xl bg-gradient-to-b from-[#111422]/90 via-[#0b0d15]/95 to-[#08090d] border border-[#252b44] px-2 sm:px-5 py-1.5 sm:py-2.5 shadow-[0_0_40px_rgba(0,0,0,0.85)] flex flex-col justify-between overflow-hidden ${
          shaking ? 'animate-arena-shake border-[#F59E0B]' : ''
        }`}
      >
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-500"
          style={{
            background:
              knightDominance > 0
                ? `radial-gradient(circle at 76% 58%, rgba(56,189,248,${
                    0.16 + knightDominance * 0.2
                  }), transparent 55%)`
                : zombieDominance > 0
                ? `radial-gradient(circle at 24% 58%, rgba(239,68,68,${
                    0.18 + zombieDominance * 0.22
                  }), transparent 58%)`
                : 'radial-gradient(circle at 50% 62%, rgba(147,51,234,0.1), transparent 60%)',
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

        {/* COMPACT DARK FANTASY HEADER ROW */}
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
                <span className="truncate">العرض النظري</span>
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
            <span className="font-mono font-black text-[#F59E0B] bg-[#15192b]/90 border border-[#F59E0B]/40 px-1.5 sm:px-2 py-0.5 rounded-md shrink-0">
              {Math.min(battle.waveIndex + 1, BATTLE_QUESTIONS.length)}/{BATTLE_QUESTIONS.length}
            </span>
            {/* Live Correct / Wrong Score Counter */}
            <span className="hidden xs:inline-flex sm:inline-flex items-center gap-1 font-mono font-bold bg-[#15192b]/90 border border-[#2d3554] px-1.5 py-0.5 rounded-md shrink-0">
              <span className="text-[#10B981]">✓{battle.correctAnswersCount}</span>
              <span className="text-[#475569]">|</span>
              <span className="text-[#EF4444]">✗{battle.wrongAnswersCount}</span>
            </span>
            <span
              className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border font-bold shrink-0 ${
                isOnlineSync
                  ? 'bg-[#10B981]/15 border-[#10B981]/40 text-[#10B981]'
                  : 'bg-[#F59E0B]/15 border-[#F59E0B]/40 text-[#F59E0B]'
              }`}
            >
              {isOnlineSync ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
              <span className="hidden md:inline">{isOnlineSync ? 'مباشر' : 'محلي'}</span>
            </span>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {battle.phase === 'voting' && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[#15192b] border border-[#38BDF8]/40 font-mono font-bold text-[#38BDF8]">
                <Users className="w-3 h-3" />
                {battle.totalVotes}
              </span>
            )}

            {isPresenterUnlocked ? (
              <div className="flex items-center gap-1">
                {battle.phase === 'lobby' && (
                  <button
                    type="button"
                    onClick={handleStartBattle}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#10B981] hover:bg-[#059669] text-[#08090d] font-black cursor-pointer"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>ابدأ للجميع</span>
                  </button>
                )}
                {(battle.phase === 'voting' || battle.phase === 'resolving') && (
                  <button
                    type="button"
                    onClick={handleSkipWave}
                    title="تخطي الموجة"
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#1e243d] hover:bg-[#2a3356] border border-[#38BDF8]/40 text-[#38BDF8] font-bold cursor-pointer"
                  >
                    <SkipForward className="w-3 h-3" />
                    <span className="hidden sm:inline">تخطي الموجة</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleResetBattle}
                  title="إعادة ضبط اللعبة"
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#1e243d] hover:bg-[#2a3356] border border-[#A855F7]/40 text-[#C084FC] font-bold cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span className="hidden sm:inline">إعادة ضبط</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsPresenterUnlocked(false);
                    savePresenterUnlocked(false);
                  }}
                  title="قفل وضع المُقدّم"
                  className="inline-flex items-center p-1 rounded-lg bg-[#15192b] border border-[#10B981]/50 text-[#10B981] cursor-pointer"
                >
                  <Unlock className="w-3 h-3" />
                </button>
              </div>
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

        {/* MOBILE-SAFE ZERO-CLIPPING % HP BARS + STRICT 10s TIMER */}
        <div className="relative z-20 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-4 w-full mt-1 shrink-0">
          {/* Knight HP % (Right in RTL) */}
          <div className="min-w-0 w-full space-y-0.5 sm:space-y-1">
            <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs font-black min-w-0">
              <span className="flex items-center gap-1 text-[#7DD3FC] truncate min-w-0">
                <Shield className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                <span className="truncate">الفارس</span>
                {knightDominance > 0 && <Zap className="w-3 h-3 text-[#38BDF8] shrink-0 animate-pulse" />}
              </span>
              <span dir="ltr" className="font-mono text-[#FFFFFF] shrink-0 tabular-nums">
                {battle.knightHp}%
              </span>
            </div>
            <div className="w-full h-2.5 sm:h-3 bg-[#15192b] rounded-full overflow-hidden border border-[#2b3454] p-0.5 shadow-inner">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  battle.knightHp > 50
                    ? 'bg-gradient-to-l from-[#38BDF8] to-[#10B981] shadow-[0_0_8px_#38BDF8]'
                    : battle.knightHp > 25
                    ? 'bg-[#F59E0B]'
                    : 'bg-[#EF4444]'
                }`}
                style={{ width: `${battle.knightHp}%` }}
              />
            </div>
          </div>

          {/* CENTER STRICT 10-SECOND TIMER */}
          <CountdownBadge
            phase={battle.phase}
            secondsLeft={secondsLeft}
            progressRatio={timerProgress}
          />

          {/* Book Zombie HP % (Left in RTL) */}
          <div className="min-w-0 w-full space-y-0.5 sm:space-y-1">
            <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs font-black min-w-0">
              <span className="flex items-center gap-1 text-[#D8B4FE] truncate min-w-0">
                <span className="sm:hidden truncate">وحش الكتاب</span>
                <span className="hidden sm:inline truncate">{currentQuestion.zombieName}</span>
                {zombieDominance > 0 && <Flame className="w-3 h-3 text-[#EF4444] shrink-0 animate-pulse" />}
              </span>
              <span dir="ltr" className="font-mono text-[#FFFFFF] shrink-0 tabular-nums">
                {battle.zombieHp}%
              </span>
            </div>
            <div className="w-full h-2.5 sm:h-3 bg-[#15192b] rounded-full overflow-hidden border border-[#3d2552] p-0.5 shadow-inner">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#EF4444] to-[#A855F7] shadow-[0_0_8px_#EF4444] transition-all duration-500"
                style={{ width: `${battle.zombieHp}%` }}
              />
            </div>
          </div>
        </div>

        {/* CHARACTERS STAGE: SIDE BY SIDE, LARGE, ZERO CLIPPING */}
        <div className="relative z-10 flex-1 min-h-0 w-full flex items-center justify-between px-1 sm:px-8 lg:px-20 overflow-hidden">
          {/* Pale-Masked Knight (Right in RTL) */}
          <div className="relative w-[47%] max-w-[260px] h-full flex items-center justify-center">
            {knightDamagePopup && (
              <div
                key={knightDamagePopup.key}
                dir="ltr"
                className="absolute top-1 left-1/2 z-30 pointer-events-none font-mono text-2xl sm:text-4xl font-black text-[#EF4444] drop-shadow-[0_3px_10px_rgba(0,0,0,0.95)] animate-float-damage whitespace-nowrap"
              >
                {knightDamagePopup.label}
              </div>
            )}

            {showZombieWave !== null && (
              <svg
                key={showZombieWave}
                viewBox="0 0 140 140"
                className="absolute inset-0 m-auto w-32 h-32 sm:w-48 sm:h-48 z-30 pointer-events-none animate-dark-wave"
              >
                <circle cx="70" cy="70" r="46" fill="none" stroke="#EF4444" strokeWidth="7" strokeDasharray="16 10" />
                <circle cx="70" cy="70" r="28" fill="rgba(168,85,247,0.35)" stroke="#A855F7" strokeWidth="5" />
                <path d="M 24 40 Q 70 70 24 100" fill="none" stroke="#EF4444" strokeWidth="6" strokeLinecap="round" />
                <path d="M 116 40 Q 70 70 116 100" fill="none" stroke="#C084FC" strokeWidth="6" strokeLinecap="round" />
              </svg>
            )}

            <PaleKnightSvg
              state={battle.knightHp === 0 ? 'defeated' : knightAnim}
              dominance={knightDominance}
            />
          </div>

          {/* Book Zombie Monster (Left in RTL) */}
          <div className="relative w-[47%] max-w-[260px] h-full flex items-center justify-center">
            {zombieDamagePopup && (
              <div
                key={zombieDamagePopup.key}
                dir="ltr"
                className="absolute top-1 left-1/2 z-30 pointer-events-none font-mono text-2xl sm:text-4xl font-black text-[#38BDF8] drop-shadow-[0_3px_10px_rgba(0,0,0,0.95)] animate-float-damage whitespace-nowrap"
              >
                {zombieDamagePopup.label}
              </div>
            )}

            {showKnightSlash !== null && (
              <>
                <svg
                  key={`${showKnightSlash}-1`}
                  viewBox="0 0 140 140"
                  className="absolute inset-0 m-auto w-36 h-36 sm:w-52 sm:h-52 z-30 pointer-events-none animate-slash-one"
                  style={{ filter: 'drop-shadow(0 0 14px #38BDF8)' }}
                >
                  <path d="M 16 112 Q 66 30 128 18" stroke="#FFFFFF" strokeWidth="10" fill="none" strokeLinecap="round" />
                  <path d="M 24 120 Q 76 44 130 30" stroke="#38BDF8" strokeWidth="6" fill="none" strokeLinecap="round" />
                </svg>
                <svg
                  key={`${showKnightSlash}-2`}
                  viewBox="0 0 140 140"
                  className="absolute inset-0 m-auto w-36 h-36 sm:w-52 sm:h-52 z-30 pointer-events-none animate-slash-two"
                  style={{ filter: 'drop-shadow(0 0 14px #E0F2FE)' }}
                >
                  <path d="M 18 24 Q 72 62 126 116" stroke="#E0F2FE" strokeWidth="9" fill="none" strokeLinecap="round" />
                  <path d="M 12 38 Q 66 76 118 124" stroke="#10B981" strokeWidth="5" fill="none" strokeLinecap="round" />
                </svg>
              </>
            )}

            <BookZombieSvg
              tag={currentQuestion.zombieTag}
              state={battle.zombieHp === 0 ? 'defeated' : zombieAnim}
              dominance={zombieDominance}
              hitBurstKey={zombieHitBurstKey}
            />
          </div>
        </div>

        {/* ARENA COMBAT NARRATION STRIP */}
        <div className="relative z-20 mx-auto max-w-2xl w-full rounded-lg bg-[#131727]/90 border border-[#2a3150] px-2.5 py-1 text-center backdrop-blur-sm shrink-0 truncate">
          <span className="text-[11px] sm:text-xs font-bold text-[#E2E8F0]">
            <BidiText text={combatBannerText} />
          </span>
        </div>
      </section>

      {/* =================================================================
          BOTTOM SECTION (38% OF 100dvh): COMPACT QUESTION + 3 THUMB BUTTONS
         ================================================================= */}
      <section className="relative z-10 h-[38%] min-h-0 w-full rounded-2xl bg-[#0e111b]/95 border border-[#252b44] p-2 sm:p-3 shadow-[0_-4px_24px_rgba(0,0,0,0.6)] flex flex-col justify-between gap-1.5 overflow-hidden">
        {battle.phase === 'lobby' ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-2 px-2">
            {isPresenterUnlocked ? (
              <>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-black text-[#10B981] bg-[#10B981]/10 px-3 py-0.5 rounded-full border border-[#10B981]/40">
                  <Unlock className="w-3.5 h-3.5" />
                  <span>وضع المُقدّم مفعّل — جاهز للإطلاق للجميع</span>
                </div>
                <p className="text-xs text-[#CBD5E1] max-w-md">
                  8 أسئلة متتالية (10 ثوانٍ لكل سؤال) وحسم نهائي مؤكد في السؤال الثامن (فوز 5+ · تعادل 4-4 · خسارة 3-).
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2 w-full max-w-md">
                  <button
                    type="button"
                    onClick={handleStartBattle}
                    className="flex-1 min-w-[180px] py-2.5 px-5 rounded-xl bg-gradient-to-l from-[#10B981] to-[#38BDF8] hover:brightness-110 active:scale-[0.98] text-[#08090d] text-xs sm:text-sm font-black flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(56,189,248,0.35)] cursor-pointer min-h-[44px]"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    <span>ابدأ المعركة للجميع</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="w-9 h-9 rounded-xl bg-[#15192b] border border-[#38BDF8]/40 flex items-center justify-center shadow-[0_0_16px_rgba(56,189,248,0.2)]">
                  <Swords className="w-5 h-5 text-[#38BDF8] animate-pulse" />
                </div>
                <h2 className="text-sm sm:text-base font-black text-[#FFFFFF]">
                  بانتظار بدء المعركة من المُقدّم...
                </h2>
                <p className="text-[11px] sm:text-xs text-[#94A3B8] max-w-md">
                  أبقِ هذه الشاشة مفتوحة؛ ستنطلق الأسئلة الثمانية بعداد 10 ثوانٍ تلقائياً فور البدء!
                </p>
              </>
            )}
          </div>
        ) : battle.phase === 'finished' ? (
          /* 3 FINAL OUTCOME SCREENS: WIN (5+) / DRAW (4-4) / LOSS (3-) */
          <div className="flex-1 flex flex-col justify-between gap-1.5 text-center animate-fadeIn">
            <div className="flex flex-wrap items-center justify-center gap-2">
              {resolvedFinalOutcome === 'knight-win' ? (
                <Trophy className="w-5 h-5 text-[#F59E0B] shrink-0" />
              ) : resolvedFinalOutcome === 'draw' ? (
                <Scale className="w-5 h-5 text-[#38BDF8] shrink-0" />
              ) : (
                <Skull className="w-5 h-5 text-[#EF4444] shrink-0" />
              )}
              <h2 className="text-sm sm:text-lg font-black text-[#FFFFFF]">
                {resolvedFinalOutcome === 'knight-win'
                  ? 'انتصار الفارس! تم القضاء على وحش الكتاب!'
                  : resolvedFinalOutcome === 'draw'
                  ? 'تعادل ملحمي! (4 إجابات صحيحة مقابل 4 خاطئة)'
                  : 'هزيمة الفارس أمام وحش كتب الفوضى!'}
              </h2>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              <div className="rounded-lg bg-[#141828] border border-[#252b44] p-1.5">
                <div className="text-base sm:text-lg font-mono font-black text-[#10B981]">
                  {battle.correctAnswersCount} / 8
                </div>
                <div className="text-[10px] text-[#94A3B8]">إجابات صحيحة</div>
              </div>
              <div className="rounded-lg bg-[#141828] border border-[#252b44] p-1.5">
                <div className="text-base sm:text-lg font-mono font-black text-[#EF4444]">
                  {battle.wrongAnswersCount} / 8
                </div>
                <div className="text-[10px] text-[#94A3B8]">إجابات خاطئة</div>
              </div>
              <div className="rounded-lg bg-[#141828] border border-[#252b44] p-1.5">
                <div className="text-base sm:text-lg font-mono font-black text-[#38BDF8]">
                  {avgAccuracy}%
                </div>
                <div className="text-[10px] text-[#94A3B8]">متوسط الدقة</div>
              </div>
            </div>

            {isPresenterUnlocked ? (
              <button
                type="button"
                onClick={handleStartBattle}
                className="w-full py-2 px-4 rounded-xl bg-gradient-to-l from-[#10B981] to-[#38BDF8] hover:brightness-110 active:scale-[0.98] text-[#08090d] text-xs sm:text-sm font-black flex items-center justify-center gap-2 cursor-pointer min-h-[40px]"
              >
                <RotateCcw className="w-4 h-4" />
                <span>إعادة المعركة للجميع</span>
              </button>
            ) : (
              <p className="text-[11px] text-[#94A3B8]">
                الصحة النهائية: الفارس {battle.knightHp}% مقابل الكتاب {battle.zombieHp}% — بانتظار المُقدّم لإعادة المعركة أو العودة للعرض النظري.
              </p>
            )}
          </div>
        ) : (
          /* ACTIVE WAVE: COMPACT QUESTION + 3 THUMB-FRIENDLY BUTTONS */
          <>
            <div className="shrink-0">
              <h2
                className="font-black text-[#F8FAFC] leading-snug line-clamp-2"
                style={{ fontSize: 'clamp(11.5px, 3vw, 15px)' }}
              >
                <span className="text-[#38BDF8] font-mono ml-1">
                  {isFinalWave ? 'س8 (الحاسمة):' : `س${currentQuestion.id}:`}
                </span>
                <BidiText text={currentQuestion.question} />
              </h2>
            </div>

            <div className="flex-1 min-h-0 grid grid-rows-3 gap-1 sm:gap-1.5">
              {(['A', 'B', 'C'] as VoteOptionKey[]).map((key) => {
                const isSelected = lockedChoice === key;
                const isResolving = battle.phase === 'resolving';
                const isCorrect = key === currentQuestion.correctOption;
                const pct = displayedPercentages[key];

                const accentColor = isResolving
                  ? isCorrect
                    ? '#10B981'
                    : '#475569'
                  : key === 'A'
                  ? '#38BDF8'
                  : key === 'B'
                  ? '#10B981'
                  : '#C084FC';

                const buttonStyle = isResolving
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
                    disabled={isResolving || lockedChoice !== null}
                    onClick={() => handleVoteOption(key)}
                    className={`w-full h-full min-h-[36px] text-right rounded-xl px-2.5 py-1 border transition-all relative overflow-hidden flex items-center justify-between gap-2 ${buttonStyle} ${
                      !isResolving && lockedChoice === null ? 'cursor-pointer' : 'cursor-default'
                    }`}
                  >
                    {isResolving && (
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
                            (isResolving && isCorrect) || (!isResolving && isSelected)
                              ? accentColor
                              : '#0b0e18',
                          color:
                            (isResolving && isCorrect) || (!isResolving && isSelected)
                              ? '#08090d'
                              : accentColor,
                          borderColor: accentColor,
                        }}
                      >
                        {key}
                      </span>
                      <span
                        className="font-bold text-[#F8FAFC] leading-tight line-clamp-1 sm:line-clamp-2"
                        style={{ fontSize: 'clamp(11px, 2.8vw, 14px)' }}
                      >
                        <BidiText text={currentQuestion.options[key]} />
                      </span>
                    </div>

                    <div className="relative z-10 flex items-center gap-1.5 shrink-0">
                      {!isResolving && isSelected && (
                        <CheckCircle2 className="w-4 h-4 text-[#38BDF8] shrink-0" />
                      )}
                      {isResolving && isCorrect && (
                        <span className="text-[9px] sm:text-[10px] font-black px-1.5 py-0.5 rounded bg-[#10B981] text-[#08090d]">
                          الصحيح
                        </span>
                      )}
                      {isResolving && (
                        <span
                          dir="ltr"
                          className="font-mono text-xs font-black text-[#FFFFFF] w-9 text-left tabular-nums"
                        >
                          {pct}%
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="shrink-0 flex items-center justify-between gap-2 text-[10.5px] sm:text-xs min-h-[18px]">
              {battle.phase === 'voting' ? (
                lockedChoice ? (
                  <span className="font-bold text-[#10B981] flex items-center gap-1 truncate">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>تم تسجيل إجابتك، بانتظار انتهاء الوقت...</span>
                  </span>
                ) : (
                  <span className="text-[#94A3B8] truncate">
                    اختر إجابتك باللمس قبل انتهاء العداد
                  </span>
                )
              ) : (
                <span className="text-[#E2E8F0] font-semibold flex items-center gap-1 truncate">
                  <Sparkles className="w-3 h-3 text-[#10B981] shrink-0" />
                  <BidiText text={currentQuestion.explanation} />
                </span>
              )}

              {battle.phase === 'resolving' && (
                <span className="font-mono text-[10px] font-bold text-[#38BDF8] shrink-0">
                  {isFinalWave ? `النتيجة خلال ${secondsLeft}ث` : `التالي خلال ${secondsLeft}ث`}
                </span>
              )}
            </div>
          </>
        )}
      </section>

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
                أدخل رمز المُقدّم لتفعيل أزرار بدء المعركة والتحكم:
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
    </div>
  );
};
