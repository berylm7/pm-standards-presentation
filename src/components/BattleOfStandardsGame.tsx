import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Swords,
  Shield,
  RotateCcw,
  Trophy,
  Skull,
  Play,
  Users,
  Sparkles,
  Flame,
  Zap,
  Wifi,
  WifiOff,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { BATTLE_QUESTIONS, VoteOptionKey } from '../data/battleQuestions';
import {
  UnifiedBattleState,
  WAVE_DURATION_MS,
  RESOLVE_DURATION_MS,
  KNIGHT_MAX_HP,
  ZOMBIE_MAX_HP,
  createLocalInitialState,
  fetchLiveBattleState,
  getOrCreateVoterId,
  resolveWaveLocally,
  sendBattleAction,
  subscribeBroadcastBattle,
} from '../services/battleVoteService';
import { BidiText } from './BidiText';

/**
 * High-Precision Transparent Layered SVG: Pale-Masked Horned Knight
 * Preserves exact silhouette from reference:
 * - White horned mask with forked tips & deep round black eyes
 * - Separate dark slate-gray tattered cloak layer (continuous sway)
 * - Separate silver nail-sword layer (idle bob + rapid multi-slash combo)
 * - Dynamic glowing soul aura & sword energy flames when Knight leads in HP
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
      ? 'animate-hit-recoil'
      : state === 'defeated'
      ? 'opacity-40 translate-y-5 rotate-12 grayscale transition-all duration-500'
      : 'animate-knight-idle';

  const glowStrength = 10 + Math.round(dominance * 22);

  return (
    <div className="relative flex items-center justify-center h-full">
      {isLeading && (
        <div
          className="pointer-events-none absolute inset-0 rounded-full animate-soul-aura"
          style={{
            background: `radial-gradient(circle, rgba(224,242,254,${
              0.24 + dominance * 0.32
            }) 0%, rgba(56,189,248,${0.18 + dominance * 0.25}) 42%, transparent 72%)`,
            transform: `scale(${1.15 + dominance * 0.25})`,
          }}
        />
      )}

      <svg
        viewBox="0 0 210 250"
        className={`relative z-10 h-[92%] max-h-[235px] w-auto select-none overflow-visible ${animClass}`}
        style={{
          filter: isLeading
            ? `drop-shadow(0 0 ${glowStrength}px rgba(56, 189, 248, ${0.45 + dominance * 0.45}))`
            : 'drop-shadow(0 10px 16px rgba(0,0,0,0.55))',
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

        <ellipse cx="105" cy="238" rx="46" ry="8" fill="#09090B" fillOpacity="0.65" />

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
            <g className="animate-sword-flame" opacity={0.55 + dominance * 0.45}>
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
          fill="#09090B"
          stroke="#09090B"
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
          <ellipse cx="86" cy="112" rx="13.5" ry="15.5" fill="#09090B" />
          <ellipse cx="124" cy="112" rx="13.5" ry="15.5" fill="#09090B" />
          {isLeading && (
            <>
              <circle cx="83" cy="107" r={2 + dominance * 1.6} fill="#E0F2FE" opacity={0.45 + dominance * 0.55} />
              <circle cx="121" cy="107" r={2 + dominance * 1.6} fill="#E0F2FE" opacity={0.45 + dominance * 0.55} />
            </>
          )}
        </g>
      </svg>
    </div>
  );
};

/**
 * Animated SVG: Book Zombie Monster with Dominance Scale-Up & Crimson Aura
 */
const BookZombieSvg: React.FC<{
  tag: string;
  state: 'idle' | 'attack' | 'hurt' | 'defeated';
  dominance: number;
}> = ({ tag, state, dominance }) => {
  const isDominating = dominance > 0 && state !== 'defeated';
  const scaleUp = state === 'defeated' ? 0.9 : 1 + dominance * 0.25;

  const animClass =
    state === 'attack'
      ? 'animate-zombie-attack'
      : state === 'hurt'
      ? 'animate-hit-recoil'
      : state === 'defeated'
      ? 'opacity-35 translate-y-5 -rotate-12 grayscale transition-all duration-500'
      : isDominating
      ? 'animate-zombie-enraged'
      : 'animate-zombie-idle';

  return (
    <div
      className="relative flex items-center justify-center h-full transition-transform duration-500 ease-out"
      style={{ transform: `scale(${scaleUp})` }}
    >
      {isDominating && (
        <div
          className="pointer-events-none absolute inset-0 rounded-full animate-soul-aura"
          style={{
            background: `radial-gradient(circle, rgba(239,68,68,${
              0.25 + dominance * 0.35
            }) 0%, rgba(147,51,234,${0.25 + dominance * 0.3}) 45%, transparent 74%)`,
            transform: `scale(${1.18 + dominance * 0.25})`,
          }}
        />
      )}

      <svg
        viewBox="0 0 210 220"
        className={`relative z-10 h-[90%] max-h-[225px] w-auto select-none overflow-visible ${animClass}`}
        style={{
          filter: isDominating
            ? `drop-shadow(0 0 ${14 + Math.round(dominance * 20)}px rgba(239, 68, 68, ${
                0.5 + dominance * 0.45
              }))`
            : 'drop-shadow(0 10px 18px rgba(168,85,247,0.32))',
        }}
        role="img"
        aria-label="وحش زومبي كتب المعايير"
      >
        <ellipse cx="105" cy="206" rx="58" ry="9" fill="#09090B" fillOpacity="0.7" />

        <g className="animate-page-flap-left">
          <path
            d="M 46 66 L 14 48 L 22 76 L 8 92 L 46 98 Z"
            fill="#FEF3C7"
            stroke="#92400E"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <line x1="22" y1="62" x2="40" y2="72" stroke="#B45309" strokeWidth="1.6" />
          <line x1="18" y1="82" x2="40" y2="86" stroke="#B45309" strokeWidth="1.6" />
        </g>

        <g className="animate-page-flap-right">
          <path
            d="M 162 64 L 194 46 L 186 74 L 200 94 L 162 100 Z"
            fill="#FEF3C7"
            stroke="#92400E"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <line x1="168" y1="70" x2="188" y2="60" stroke="#B45309" strokeWidth="1.6" />
          <line x1="168" y1="86" x2="190" y2="82" stroke="#B45309" strokeWidth="1.6" />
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
          fill={isDominating ? '#4C0519' : '#581C87'}
          stroke={isDominating ? '#EF4444' : '#A855F7'}
          strokeWidth="3.5"
        />
        <rect
          x="48"
          y="36"
          width="24"
          height="136"
          rx="8"
          fill={isDominating ? '#2A0410' : '#3B0764'}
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

        <rect x="80" y="48" width="62" height="22" rx="6" fill="#18181B" stroke="#F59E0B" strokeWidth="1.8" />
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
          style={{
            filter: isDominating ? 'drop-shadow(0 0 10px #EF4444)' : 'drop-shadow(0 0 4px #EF4444)',
          }}
        >
          <ellipse cx="92" cy="94" rx="11" ry="9" fill="#09090B" stroke="#EF4444" strokeWidth="2.2" />
          <circle cx="95" cy="94" r={isDominating ? 5.2 : 4} fill={isDominating ? '#FCA5A5' : '#EF4444'} />
          <ellipse cx="130" cy="94" rx="11" ry="9" fill="#09090B" stroke="#EF4444" strokeWidth="2.2" />
          <circle cx="133" cy="94" r={isDominating ? 5.2 : 4} fill={isDominating ? '#FCA5A5' : '#EF4444'} />
        </g>

        <line x1="78" y1="81" x2="104" y2="88" stroke="#A3E635" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="144" y1="81" x2="118" y2="88" stroke="#A3E635" strokeWidth="3.5" strokeLinecap="round" />

        <path
          d="M 80 122 Q 111 142 142 122 L 139 144 Q 111 156 83 144 Z"
          fill="#09090B"
          stroke={isDominating ? '#EF4444' : '#84CC16'}
          strokeWidth="2.2"
        />
        <polygon points="89,126 96,126 92.5,139" fill="#FFFFFF" />
        <polygon points="107,131 115,131 111,144" fill="#FFFFFF" />
        <polygon points="126,126 133,126 129.5,139" fill="#FFFFFF" />
      </svg>
    </div>
  );
};

/**
 * Compact Circular 10-Second Synchronized Countdown Timer
 */
const CountdownBadge: React.FC<{
  phase: UnifiedBattleState['phase'];
  secondsLeft: number;
  progressRatio: number; // 0..1
}> = ({ phase, secondsLeft, progressRatio }) => {
  const radius = 22;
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
      className={`relative flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#18181B]/95 border shadow-lg shrink-0 ${
        phase === 'voting' && secondsLeft <= 3
          ? 'border-[#EF4444] animate-pulse'
          : 'border-[#3F3F46]'
      }`}
    >
      <svg viewBox="0 0 54 54" className="w-full h-full -rotate-90">
        <circle cx="27" cy="27" r={radius} fill="none" stroke="#27272A" strokeWidth="4" />
        <circle
          cx="27"
          cy="27"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{ transition: 'stroke-dashoffset 120ms linear, stroke 200ms ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        {phase === 'lobby' ? (
          <span className="font-mono text-xs font-black text-[#F59E0B]">10s</span>
        ) : phase === 'finished' ? (
          <Trophy className="w-5 h-5 text-[#F59E0B]" />
        ) : (
          <>
            <span
              dir="ltr"
              className="font-mono text-lg sm:text-xl font-black tabular-nums"
              style={{ color }}
            >
              {secondsLeft}
            </span>
            <span className="text-[8px] font-bold text-[#A1A1AA]">
              {phase === 'resolving' ? 'التالي' : 'ثانية'}
            </span>
          </>
        )}
      </div>
    </div>
  );
};

export const BattleOfStandardsGame: React.FC = () => {
  const [voterId] = useState<string>(() => getOrCreateVoterId());
  const [battle, setBattle] = useState<UnifiedBattleState>(() => createLocalInitialState(1));
  const [isOnlineSync, setIsOnlineSync] = useState<boolean>(true);
  const [clockOffsetMs, setClockOffsetMs] = useState<number>(0);

  // Per-wave locked student selection
  const [lockedChoice, setLockedChoice] = useState<VoteOptionKey | null>(null);
  const lockedWaveKeyRef = useRef<string>('');

  // Tick timer display (100ms precision)
  const [remainingMs, setRemainingMs] = useState<number>(WAVE_DURATION_MS);

  // Combat animation triggers
  const [shaking, setShaking] = useState<boolean>(false);
  const [knightAnim, setKnightAnim] = useState<'idle' | 'attack' | 'hurt'>('idle');
  const [zombieAnim, setZombieAnim] = useState<'idle' | 'attack' | 'hurt'>('idle');
  const [attackEffect, setAttackEffect] = useState<{
    type: 'knight-slash' | 'zombie-wave';
    key: number;
  } | null>(null);
  const [floatingDamage, setFloatingDamage] = useState<{
    target: 'knight' | 'zombie';
    amount: number;
    critical: boolean;
    finishing: boolean;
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

    // Unlock student choice when entering a new wave or new round
    const nextWaveKey = `${next.roundId}_${next.waveIndex}`;
    if (lockedWaveKeyRef.current !== nextWaveKey) {
      lockedWaveKeyRef.current = nextWaveKey;
      setLockedChoice(null);
    }
  }, []);

  // Trigger combat animations whenever a new wave resolution arrives (simultaneously across all devices!)
  useEffect(() => {
    if (battle.phase !== 'resolving' || !battle.lastResolution) return;
    const resKey = `${battle.roundId}_${battle.lastResolution.waveIndex}_${battle.resolveStartedAt}`;
    if (lastAnimatedResolutionRef.current === resKey) return;
    lastAnimatedResolutionRef.current = resKey;

    const res = battle.lastResolution;
    const fxKey = Date.now();

    setShaking(true);
    if (res.struckTarget === 'zombie') {
      setKnightAnim('attack');
      setZombieAnim('hurt');
      setAttackEffect({ type: 'knight-slash', key: fxKey });
    } else {
      setZombieAnim('attack');
      setKnightAnim('hurt');
      setAttackEffect({ type: 'zombie-wave', key: fxKey });
    }

    setFloatingDamage({
      target: res.struckTarget,
      amount: res.damage,
      critical: res.isCritical,
      finishing: res.isFinishingBlow,
      key: fxKey,
    });

    const t = window.setTimeout(() => {
      setShaking(false);
      setKnightAnim('idle');
      setZombieAnim('idle');
      setAttackEffect(null);
    }, 900);

    return () => window.clearTimeout(t);
  }, [battle.phase, battle.lastResolution, battle.roundId, battle.resolveStartedAt]);

  // Initial sync + Realtime polling loop + same-device BroadcastChannel
  useEffect(() => {
    let mounted = true;

    const syncNow = async () => {
      const serverState = await fetchLiveBattleState();
      if (!mounted) return;
      if (serverState) {
        // Avoid overwriting an active local offline game with an empty server lobby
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
    const pollMs = battle.phase === 'voting' || battle.phase === 'resolving' ? 750 : 1800;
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

  // Precision 100ms Countdown Ticker + Automatic Offline/Solo Fallback Protection!
  useEffect(() => {
    const tick = window.setInterval(async () => {
      const cur = battleRef.current;
      const syncedNow = Date.now() + (isOnlineRef.current ? clockOffsetRef.current : 0);

      if (cur.phase === 'voting' && cur.waveStartedAt !== null) {
        const left = Math.max(0, cur.waveStartedAt + cur.waveDurationMs - syncedNow);
        setRemainingMs(left);

        if (left === 0 && !resolvingGuardRef.current) {
          resolvingGuardRef.current = true;
          try {
            if (isOnlineRef.current) {
              const updated = await fetchLiveBattleState();
              if (updated && updated.phase !== 'voting') {
                applySyncedState(updated);
                return;
              }
            }
            // Offline or weak internet fallback: resolve locally immediately so game NEVER stalls!
            setIsOnlineSync(false);
            const localNow = Date.now();
            setBattle((prev) =>
              prev.phase === 'voting'
                ? resolveWaveLocally(prev, lockedChoiceRef.current, localNow)
                : prev
            );
          } finally {
            resolvingGuardRef.current = false;
          }
        }
      } else if (cur.phase === 'resolving' && cur.resolveStartedAt !== null) {
        const left = Math.max(0, cur.resolveStartedAt + cur.resolveDurationMs - syncedNow);
        setRemainingMs(left);

        if (left === 0 && !resolvingGuardRef.current) {
          resolvingGuardRef.current = true;
          try {
            if (isOnlineRef.current) {
              const updated = await fetchLiveBattleState();
              if (updated && updated.phase !== 'resolving') {
                applySyncedState(updated);
                return;
              }
            }
            // Local auto-advance after 4s resolve phase
            setIsOnlineSync(false);
            const localNow = Date.now();
            setBattle((prev) => {
              if (prev.phase !== 'resolving') return prev;
              const isOver =
                prev.waveIndex >= BATTLE_QUESTIONS.length - 1 ||
                prev.knightHp <= 0 ||
                prev.zombieHp <= 0;
              if (isOver) {
                return { ...prev, phase: 'finished', updatedAt: localNow };
              }
              const nextWave = prev.waveIndex + 1;
              lockedWaveKeyRef.current = `${prev.roundId}_${nextWave}`;
              setLockedChoice(null);
              return {
                ...prev,
                waveIndex: nextWave,
                phase: 'voting',
                waveStartedAt: localNow,
                resolveStartedAt: null,
                counts: { A: 0, B: 0, C: 0 },
                totalVotes: 0,
                percentages: { A: 0, B: 0, C: 0 },
                updatedAt: localNow,
              };
            });
          } finally {
            resolvingGuardRef.current = false;
          }
        }
      } else {
        setRemainingMs(WAVE_DURATION_MS);
      }
    }, 100);

    return () => window.clearInterval(tick);
  }, [applySyncedState]);

  // Presenter / Player Actions
  const handleStartBattle = async () => {
    lastAnimatedResolutionRef.current = '';
    setFloatingDamage(null);
    setLockedChoice(null);

    const serverState = await sendBattleAction({ action: 'start' });
    if (serverState) {
      applySyncedState(serverState);
    } else {
      // Seamless offline local start
      setIsOnlineSync(false);
      const now = Date.now();
      const nextRound = battle.roundId + 1;
      lockedWaveKeyRef.current = `${nextRound}_0`;
      setBattle({
        ...createLocalInitialState(nextRound),
        phase: 'voting',
        waveIndex: 0,
        waveStartedAt: now,
        serverTime: now,
        updatedAt: now,
      });
    }
  };

  const handleResetBattle = async () => {
    lastAnimatedResolutionRef.current = '';
    setFloatingDamage(null);
    setLockedChoice(null);

    const serverState = await sendBattleAction({ action: 'reset' });
    if (serverState) {
      applySyncedState(serverState);
    } else {
      setIsOnlineSync(false);
      const nextRound = battle.roundId + 1;
      lockedWaveKeyRef.current = `${nextRound}_0`;
      setBattle(createLocalInitialState(nextRound));
    }
  };

  const handleVoteOption = async (choice: VoteOptionKey) => {
    if (battle.phase !== 'voting' || lockedChoice !== null) return;
    // Immediately lock student's choice so they can never double-vote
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
  const secondsLeft = Math.ceil(remainingMs / 1000);
  const timerProgress =
    battle.phase === 'voting'
      ? remainingMs / battle.waveDurationMs
      : battle.phase === 'resolving'
      ? remainingMs / battle.resolveDurationMs
      : 1;

  // Dynamic Dominance Values (0..1)
  const knightDominance =
    battle.knightHp > battle.zombieHp
      ? Math.min(1, (battle.knightHp - battle.zombieHp) / 55)
      : 0;
  const zombieDominance =
    battle.zombieHp > battle.knightHp
      ? Math.min(1, (battle.zombieHp - battle.knightHp) / 55)
      : 0;

  const displayedPercentages: Record<VoteOptionKey, number> =
    battle.phase === 'resolving' && battle.lastResolution
      ? battle.lastResolution.percentages
      : { A: 0, B: 0, C: 0 };

  const activeResolution = battle.phase === 'resolving' ? battle.lastResolution : null;

  const combatBannerText = activeResolution
    ? activeResolution.isFinishingBlow
      ? activeResolution.struckTarget === 'zombie'
        ? `⚡ ضربة قاضية! الفارس يُسقط زومبي الكتب إلى 0 HP!`
        : `⚡ ضربة قاضية! زومبي الكتب يُسقط الفارس إلى 0 HP!`
      : activeResolution.struckTarget === 'zombie'
      ? `⚔️ هجوم الفارس! (${activeResolution.correctPercentage}% صواب) ← ${activeResolution.damage}- HP للكتاب`
      : `🔥 هجمة زومبي الكتب! (${activeResolution.correctPercentage}% صواب) ← ${activeResolution.damage}- HP للفارس`
    : battle.phase === 'voting'
    ? lockedChoice
      ? 'تم تسجيل إجابتك، بانتظار انتهاء الوقت...'
      : 'اضغط على إجابتك بالأسفل قبل انتهاء الـ 10 ثوانٍ!'
    : 'استعدوا لـ 8 موجات متتالية — 10 ثوانٍ لكل موجة!';

  // Final Victory Summary stats
  const wavesWon = battle.history.filter((h) => h.attacker === 'knight').length;
  const avgAccuracy =
    battle.history.length > 0
      ? Math.round(
          battle.history.reduce((acc, h) => acc + h.correctPercentage, 0) / battle.history.length
        )
      : 0;
  const totalDamageDealt = battle.history
    .filter((h) => h.attacker === 'knight')
    .reduce((acc, h) => acc + h.damage, 0);
  const knightVictory = battle.knightHp > battle.zombieHp;

  return (
    <div
      dir="rtl"
      className="w-full h-full max-w-full overflow-hidden bg-[#18181B] text-[#FFFFFF] flex flex-col p-2 sm:p-3 lg:px-5 lg:py-2.5 gap-2 select-none animate-fadeIn"
    >
      {/* UPPER HALF (55% HEIGHT): BATTLE ARENA + CHARACTERS + HP BARS + 10s TIMER */}
      <section
        className={`relative basis-[55%] min-h-0 w-full rounded-2xl bg-gradient-to-b from-[#1F2028] via-[#17171C] to-[#111115] border border-[#3F3F46] px-2.5 sm:px-5 py-2 shadow-2xl flex flex-col justify-between overflow-hidden ${
          shaking ? 'animate-arena-shake border-[#F59E0B]' : ''
        }`}
      >
        {/* Dynamic Dominance Background Glow */}
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-500"
          style={{
            background:
              knightDominance > 0
                ? `radial-gradient(circle at 78% 58%, rgba(56,189,248,${
                    0.12 + knightDominance * 0.16
                  }), transparent 55%)`
                : zombieDominance > 0
                ? `radial-gradient(circle at 22% 58%, rgba(239,68,68,${
                    0.14 + zombieDominance * 0.2
                  }), transparent 58%)`
                : 'radial-gradient(circle at 50% 60%, rgba(168,85,247,0.08), transparent 60%)',
          }}
        />

        {/* Arena Floor Perspective Grid */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 opacity-25"
          style={{
            backgroundImage:
              'linear-gradient(to right, #52525B 1px, transparent 1px), linear-gradient(to bottom, #52525B 1px, transparent 1px)',
            backgroundSize: '30px 14px',
          }}
        />

        {/* ULTRA-COMPACT TOP MICRO-BAR: Wave + Sync Status + Presenter Start/Reset */}
        <div className="relative z-20 flex items-center justify-between gap-1.5 text-[10px] sm:text-xs shrink-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="inline-flex items-center gap-1 font-black text-[#FFFFFF] bg-[#27272A]/90 border border-[#3F3F46] px-2 py-0.5 rounded-md">
              <Swords className="w-3 h-3 text-[#38BDF8] shrink-0" />
              <span>معركة المعايير</span>
            </span>
            <span className="font-mono font-black text-[#F59E0B] bg-[#27272A]/90 border border-[#F59E0B]/40 px-2 py-0.5 rounded-md">
              {Math.min(battle.waveIndex + 1, BATTLE_QUESTIONS.length)}/{BATTLE_QUESTIONS.length}
            </span>
            <span
              className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border font-bold ${
                isOnlineSync
                  ? 'bg-[#10B981]/15 border-[#10B981]/40 text-[#10B981]'
                  : 'bg-[#F59E0B]/15 border-[#F59E0B]/40 text-[#F59E0B]'
              }`}
              title={isOnlineSync ? 'تزامن مباشر مع القاعة' : 'الوضع المحلي التلقائي (أوفلاين)'}
            >
              {isOnlineSync ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
              <span className="hidden sm:inline">{isOnlineSync ? 'مباشر' : 'محلي'}</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {battle.phase === 'voting' && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#27272A]/90 border border-[#38BDF8]/40 font-mono font-bold text-[#38BDF8]">
                <Users className="w-3 h-3" />
                {battle.totalVotes}
              </span>
            )}
            {battle.phase === 'lobby' && (
              <button
                type="button"
                onClick={handleStartBattle}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#10B981] hover:bg-[#059669] text-[#18181B] font-black cursor-pointer"
              >
                <Play className="w-3 h-3" />
                <span>ابدأ</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleResetBattle}
              title="إعادة المعركة"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#27272A]/90 hover:bg-[#3F3F46] border border-[#3F3F46] text-[#F4F4F5] font-bold cursor-pointer"
            >
              <RotateCcw className="w-3 h-3 text-[#A855F7]" />
              <span className="hidden sm:inline">إعادة</span>
            </button>
          </div>
        </div>

        {/* HP BARS + CENTER 10-SECOND COUNTDOWN TIMER */}
        <div className="relative z-20 flex items-center justify-between gap-2 sm:gap-4 mt-1 shrink-0">
          {/* Knight HP (Right in RTL) */}
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center justify-between text-[11px] sm:text-xs font-black gap-1">
              <span className="flex items-center gap-1 text-[#E0F2FE] truncate">
                <Shield className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                <span className="truncate">الفارس</span>
                {knightDominance > 0 && (
                  <Zap className="w-3 h-3 text-[#38BDF8] shrink-0 animate-pulse" />
                )}
              </span>
              <span dir="ltr" className="font-mono text-[#FFFFFF] shrink-0">
                {battle.knightHp}/{KNIGHT_MAX_HP}
              </span>
            </div>
            <div className="w-full h-3 bg-[#27272A] rounded-full overflow-hidden border border-[#3F3F46] p-0.5">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  battle.knightHp > 50
                    ? 'bg-gradient-to-l from-[#10B981] to-[#38BDF8]'
                    : battle.knightHp > 25
                    ? 'bg-[#F59E0B]'
                    : 'bg-[#EF4444]'
                }`}
                style={{ width: `${battle.knightHp}%` }}
              />
            </div>
          </div>

          {/* CENTER 10-SECOND TIMER */}
          <CountdownBadge
            phase={battle.phase}
            secondsLeft={secondsLeft}
            progressRatio={timerProgress}
          />

          {/* Book Zombie HP (Left in RTL) */}
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center justify-between text-[11px] sm:text-xs font-black gap-1">
              <span className="flex items-center gap-1 text-[#C084FC] truncate">
                <span className="truncate">{currentQuestion.zombieName}</span>
                {zombieDominance > 0 && (
                  <Flame className="w-3 h-3 text-[#EF4444] shrink-0 animate-pulse" />
                )}
              </span>
              <span dir="ltr" className="font-mono text-[#FFFFFF] shrink-0">
                {battle.zombieHp}/{ZOMBIE_MAX_HP}
              </span>
            </div>
            <div className="w-full h-3 bg-[#27272A] rounded-full overflow-hidden border border-[#3F3F46] p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#EF4444] to-[#A855F7] transition-all duration-500"
                style={{ width: `${battle.zombieHp}%` }}
              />
            </div>
          </div>
        </div>

        {/* CENTERPIECE CHARACTERS STAGE (LARGE & CLEAR ON BOTH MOBILE & DESKTOP) */}
        <div className="relative z-10 flex-1 min-h-0 flex items-center justify-around sm:justify-between px-1 sm:px-10 lg:px-24 py-1">
          {/* Pale-Masked Horned Knight */}
          <div className="relative h-full flex items-center justify-center">
            {floatingDamage && floatingDamage.target === 'knight' && (
              <div
                key={floatingDamage.key}
                dir="ltr"
                className="absolute top-0 left-1/2 z-30 pointer-events-none font-mono text-2xl sm:text-4xl font-black text-[#EF4444] drop-shadow-[0_3px_10px_rgba(0,0,0,0.95)] animate-float-damage whitespace-nowrap"
              >
                -{floatingDamage.amount}
                {floatingDamage.finishing ? ' KO!' : floatingDamage.critical ? '!' : ''}
              </div>
            )}

            {attackEffect && attackEffect.type === 'zombie-wave' && (
              <svg
                key={attackEffect.key}
                viewBox="0 0 140 140"
                className="absolute inset-0 m-auto w-36 h-36 sm:w-48 sm:h-48 z-30 pointer-events-none animate-dark-wave"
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

          {/* Book Zombie Monster */}
          <div className="relative h-full flex items-center justify-center">
            {floatingDamage && floatingDamage.target === 'zombie' && (
              <div
                key={floatingDamage.key}
                dir="ltr"
                className="absolute top-0 left-1/2 z-30 pointer-events-none font-mono text-2xl sm:text-4xl font-black text-[#10B981] drop-shadow-[0_3px_10px_rgba(0,0,0,0.95)] animate-float-damage whitespace-nowrap"
              >
                -{floatingDamage.amount}
                {floatingDamage.finishing ? ' KO!' : floatingDamage.critical ? ' CRIT!' : ''}
              </div>
            )}

            {attackEffect && attackEffect.type === 'knight-slash' && (
              <>
                <svg
                  key={`${attackEffect.key}-1`}
                  viewBox="0 0 140 140"
                  className="absolute inset-0 m-auto w-40 h-40 sm:w-52 sm:h-52 z-30 pointer-events-none animate-slash-one"
                  style={{ filter: 'drop-shadow(0 0 12px #38BDF8)' }}
                >
                  <path d="M 16 112 Q 66 30 128 18" stroke="#FFFFFF" strokeWidth="10" fill="none" strokeLinecap="round" />
                  <path d="M 24 120 Q 76 44 130 30" stroke="#38BDF8" strokeWidth="6" fill="none" strokeLinecap="round" />
                </svg>
                <svg
                  key={`${attackEffect.key}-2`}
                  viewBox="0 0 140 140"
                  className="absolute inset-0 m-auto w-40 h-40 sm:w-52 sm:h-52 z-30 pointer-events-none animate-slash-two"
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
            />
          </div>
        </div>

        {/* BOTTOM ARENA STATUS TOAST */}
        <div className="relative z-20 mx-auto max-w-2xl w-full rounded-lg bg-[#27272A]/90 border border-[#3F3F46] px-2.5 py-1 text-center backdrop-blur-sm shrink-0 truncate">
          <span className="text-[11px] sm:text-xs font-bold text-[#F4F4F5]">
            <BidiText text={combatBannerText} />
          </span>
        </div>
      </section>

      {/* LOWER HALF (45% HEIGHT): UNIFIED QUESTION CARD + 3 BIG TOUCH BUTTONS (NO SCROLLING!) */}
      <section className="basis-[45%] min-h-0 w-full rounded-2xl bg-[#27272A] border border-[#3F3F46] p-2.5 sm:p-3.5 shadow-xl flex flex-col justify-between gap-2 overflow-hidden">
        {battle.phase === 'lobby' ? (
          /* LOBBY START PANEL */
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 px-2">
            <div className="space-y-1 max-w-xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-black text-[#38BDF8] bg-[#18181B] px-3 py-1 rounded-full border border-[#38BDF8]/40">
                <Clock className="w-3.5 h-3.5" />
                <span>8 موجات · 10 ثوانٍ لكل موجة · تصويت مباشر موحّد</span>
              </div>
              <h2 className="text-base sm:text-xl font-black text-[#FFFFFF]">
                اضغط "ابدأ المعركة" لتنطلق الأسئلة المتزامنة على جميع الشاشات!
              </h2>
              <p className="text-xs text-[#D4D4D8]">
                أغلبية الإجابات الصحيحة (&gt; 50%) تُطلق هجوم الفارس بضرر 25–40 HP، وإلا يهاجم وحش الكتاب.
              </p>
            </div>

            <button
              type="button"
              onClick={handleStartBattle}
              className="w-full max-w-sm py-3.5 px-6 rounded-xl bg-[#10B981] hover:bg-[#059669] active:scale-[0.98] text-[#18181B] text-sm sm:text-base font-black flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer min-h-[50px]"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>ابدأ معركة المعايير الآن</span>
            </button>
          </div>
        ) : battle.phase === 'finished' ? (
          /* DECISIVE VICTORY / DEFEAT PANEL */
          <div className="flex-1 flex flex-col justify-between gap-2 text-center animate-fadeIn">
            <div className="flex flex-wrap items-center justify-center gap-2">
              {knightVictory ? (
                <Trophy className="w-6 h-6 text-[#F59E0B] shrink-0" />
              ) : (
                <Skull className="w-6 h-6 text-[#EF4444] shrink-0" />
              )}
              <h2 className="text-base sm:text-xl font-black text-[#FFFFFF]">
                {knightVictory
                  ? 'انتصار حاسم لفارس المعايير!'
                  : 'انتصر وحش زومبي الكتب هذه المرة!'}
              </h2>
              <span className="text-xs font-mono font-bold bg-[#18181B] px-2.5 py-0.5 rounded border border-[#3F3F46] text-[#38BDF8]">
                الفارس {battle.knightHp} HP — الكتاب {battle.zombieHp} HP
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl bg-[#18181B] border border-[#3F3F46] p-2">
                <div className="text-lg sm:text-xl font-mono font-black text-[#10B981]">
                  {wavesWon}/{battle.history.length}
                </div>
                <div className="text-[10px] sm:text-xs text-[#D4D4D8]">الموجات الرابحة</div>
              </div>
              <div className="rounded-xl bg-[#18181B] border border-[#3F3F46] p-2">
                <div className="text-lg sm:text-xl font-mono font-black text-[#38BDF8]">
                  {avgAccuracy}%
                </div>
                <div className="text-[10px] sm:text-xs text-[#D4D4D8]">متوسط الدقة</div>
              </div>
              <div className="rounded-xl bg-[#18181B] border border-[#3F3F46] p-2">
                <div className="text-lg sm:text-xl font-mono font-black text-[#F59E0B]">
                  {totalDamageDealt}
                </div>
                <div className="text-[10px] sm:text-xs text-[#D4D4D8]">ضرر الفارس</div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleStartBattle}
              className="w-full py-2.5 px-5 rounded-xl bg-[#10B981] hover:bg-[#059669] active:scale-[0.98] text-[#18181B] text-xs sm:text-sm font-black flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer min-h-[44px]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>إعادة المعركة من جديد</span>
            </button>
          </div>
        ) : (
          /* ACTIVE WAVE: QUESTION + 3 BIG TOUCH BUTTONS (A / B / C) */
          <>
            {/* Question Header */}
            <div className="flex items-start justify-between gap-2 shrink-0">
              <h2 className="text-xs sm:text-sm lg:text-base font-black text-[#FFFFFF] leading-snug line-clamp-2 flex-1">
                <span className="text-[#38BDF8] font-mono ml-1.5">
                  {isFinalWave ? 'س8 (قاضية):' : `س${currentQuestion.id}:`}
                </span>
                <BidiText text={currentQuestion.question} />
              </h2>
            </div>

            {/* 3 Large Touch Buttons filling the lower panel evenly with zero scrolling */}
            <div className="flex-1 min-h-0 grid grid-rows-3 gap-1.5 sm:gap-2">
              {(['A', 'B', 'C'] as VoteOptionKey[]).map((key) => {
                const isSelected = lockedChoice === key;
                const isResolving = battle.phase === 'resolving';
                const isCorrect = key === currentQuestion.correctOption;
                const pct = displayedPercentages[key];

                const accentColor = isResolving
                  ? isCorrect
                    ? '#10B981'
                    : '#52525B'
                  : key === 'A'
                  ? '#38BDF8'
                  : key === 'B'
                  ? '#10B981'
                  : '#A855F7';

                const buttonStyle = isResolving
                  ? isCorrect
                    ? 'bg-[#18181B] border-[#10B981] ring-1 ring-[#10B981]/50'
                    : isSelected
                    ? 'bg-[#18181B]/80 border-[#EF4444]/80 opacity-85'
                    : 'bg-[#18181B]/60 border-[#3F3F46] opacity-65'
                  : isSelected
                  ? 'bg-[#18181B] border-[#FFFFFF] ring-2 ring-[#38BDF8]/60 shadow-lg'
                  : 'bg-[#18181B] border-[#3F3F46] hover:border-[#71717A] active:scale-[0.99]';

                return (
                  <button
                    key={key}
                    type="button"
                    disabled={isResolving || lockedChoice !== null}
                    onClick={() => handleVoteOption(key)}
                    className={`w-full h-full min-h-[44px] text-right rounded-xl px-3 py-1.5 border-2 transition-all relative overflow-hidden flex items-center justify-between gap-2 ${buttonStyle} ${
                      !isResolving && lockedChoice === null ? 'cursor-pointer' : 'cursor-default'
                    }`}
                  >
                    {/* Animated Vote Percentage Bar (Revealed immediately when 10s hits 0!) */}
                    {isResolving && (
                      <div
                        className="absolute inset-y-0 right-0 opacity-25 transition-all duration-500 pointer-events-none"
                        style={{ width: `${pct}%`, backgroundColor: accentColor }}
                      />
                    )}

                    <div className="relative z-10 flex items-center gap-2.5 min-w-0 flex-1">
                      <span
                        className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg font-mono text-sm sm:text-base font-black flex items-center justify-center shrink-0 border"
                        style={{
                          backgroundColor:
                            (isResolving && isCorrect) || (!isResolving && isSelected)
                              ? accentColor
                              : '#27272A',
                          color:
                            (isResolving && isCorrect) || (!isResolving && isSelected)
                              ? '#18181B'
                              : accentColor,
                          borderColor: accentColor,
                        }}
                      >
                        {key}
                      </span>
                      <span className="text-xs sm:text-sm lg:text-[15px] font-bold text-[#FFFFFF] leading-tight line-clamp-2">
                        <BidiText text={currentQuestion.options[key]} />
                      </span>
                    </div>

                    <div className="relative z-10 flex items-center gap-1.5 shrink-0">
                      {!isResolving && isSelected && (
                        <CheckCircle2 className="w-5 h-5 text-[#38BDF8] shrink-0" />
                      )}
                      {isResolving && isCorrect && (
                        <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-[#10B981] text-[#18181B]">
                          الصحيح
                        </span>
                      )}
                      {isResolving && (
                        <span
                          dir="ltr"
                          className="font-mono text-xs sm:text-sm font-black text-[#FFFFFF] w-10 text-left"
                        >
                          {pct}%
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Bottom Micro Feedback Strip */}
            <div className="shrink-0 flex items-center justify-between gap-2 text-[11px] sm:text-xs min-h-[22px]">
              {battle.phase === 'voting' ? (
                lockedChoice ? (
                  <span className="font-bold text-[#10B981] flex items-center gap-1.5 truncate">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>تم تسجيل إجابتك، بانتظار انتهاء الوقت...</span>
                  </span>
                ) : (
                  <span className="text-[#A1A1AA] truncate">
                    اختر إجابتك بالضغط على أحد الأزرار قبل انتهاء العداد
                  </span>
                )
              ) : (
                <span className="text-[#F4F4F5] font-semibold flex items-center gap-1 truncate">
                  <Sparkles className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                  <BidiText text={currentQuestion.explanation} />
                </span>
              )}

              {battle.phase === 'resolving' && (
                <span className="font-mono text-[10px] font-bold text-[#38BDF8] shrink-0">
                  الانتقال خلال {secondsLeft}ث
                </span>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
};
