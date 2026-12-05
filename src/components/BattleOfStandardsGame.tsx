import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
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
  Flame,
  Zap,
} from 'lucide-react';
import { BATTLE_QUESTIONS, VoteOptionKey } from '../data/battleQuestions';
import {
  calculateBattleOutcome,
  resolveWaveBattleState,
} from '../utils/presentationHelpers';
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
  isFinishingBlow?: boolean;
}

const KNIGHT_MAX_HP = 100;
const ZOMBIE_MAX_HP = 100;

/**
 * Pure SVG QR Code Renderer using offline ISO/IEC 18004 matrix generator
 */
const QrCodeSvg: React.FC<{ value: string; size?: number; className?: string }> = ({
  value,
  size = 86,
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
 * High-Precision Transparent Layered SVG: Pale-Masked Horned Knight
 * Faithfully matches the uploaded reference:
 * - White horned mask with forked horn tips & deep round black eyes
 * - Separate dark slate-gray tattered cloak layer (sways continuously)
 * - Separate silver nail-sword layer (bobs in idle, rapid multi-slash on attack)
 * - Continuous glowing soul energy & sword flames when Knight leads in HP
 */
const PaleKnightSvg: React.FC<{
  state: 'idle' | 'attack' | 'hurt' | 'defeated';
  dominance: number; // 0 to 1 when knight HP > zombie HP
}> = ({ state, dominance }) => {
  const isLeading = dominance > 0 && state !== 'defeated';
  const animClass =
    state === 'attack'
      ? 'animate-knight-attack'
      : state === 'hurt'
      ? 'animate-hit-recoil'
      : state === 'defeated'
      ? 'opacity-40 translate-y-6 rotate-12 grayscale transition-all duration-500'
      : 'animate-knight-idle';

  const glowStrength = 10 + Math.round(dominance * 22);

  return (
    <div className="relative flex items-center justify-center">
      {/* Dynamic Dominance Radiant Soul Aura behind Knight */}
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
        className={`relative z-10 w-36 h-44 sm:w-48 sm:h-56 lg:w-56 lg:h-64 select-none overflow-visible ${animClass}`}
        style={{
          filter: isLeading
            ? `drop-shadow(0 0 ${glowStrength}px rgba(56, 189, 248, ${0.45 + dominance * 0.45}))`
            : 'drop-shadow(0 12px 18px rgba(0,0,0,0.55))',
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

        {/* Ground Shadow */}
        <ellipse cx="105" cy="238" rx="46" ry="8" fill="#09090B" fillOpacity="0.65" />

        {/* Rising Soul Embers when Knight is Leading */}
        {isLeading && (
          <g className="pointer-events-none">
            <circle cx="52" cy="175" r={2.5 + dominance * 2} fill="#E0F2FE" className="animate-ember-1" />
            <circle cx="158" cy="155" r={2.5 + dominance * 2.2} fill="#38BDF8" className="animate-ember-2" />
            <circle cx="105" cy="190" r={2 + dominance * 1.8} fill="#FFFFFF" className="animate-ember-3" />
          </g>
        )}

        {/* SEPARATE LAYER 1: Silver Nail-Sword (behind body in idle, swings forward on attack) */}
        <g className={state === 'attack' ? 'animate-sword-combo' : 'animate-sword-idle'}>
          {/* Continuous Glowing Flame / Energy Aura around Sword when Leading */}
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

          {/* Diagonal Silver Sword (Hilt upper-left, tapered silver point lower-right like reference) */}
          {/* Hilt & Handle */}
          <path
            d="M 48 134 L 58 124 L 84 148 L 74 158 Z"
            fill="#94A3B8"
            stroke="#0F172A"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* Hilt Grip Bands */}
          <line x1="56" y1="138" x2="65" y2="129" stroke="#1E293B" strokeWidth="2.4" />
          <line x1="64" y1="145" x2="73" y2="136" stroke="#1E293B" strokeWidth="2.4" />
          {/* Crossguard */}
          <path
            d="M 66 158 L 86 138 L 93 145 L 73 165 Z"
            fill="#CBD5E1"
            stroke="#0F172A"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Tapered Silver Nail Blade extending behind cloak to bottom-right tip */}
          <path
            d="M 80 156 L 91 145 L 166 218 L 159 221 L 80 156 Z"
            fill="url(#silverBlade)"
            stroke="#0F172A"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Blade Center Sheen */}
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

        {/* LAYER 2: Dark Void Body & Little Legs underneath Cloak */}
        <g>
          <path
            d="M 84 184 L 126 184 L 124 214 L 116 232 Q 112 238 109 230 L 106 214 L 102 214 L 99 230 Q 96 238 92 232 L 86 214 Z"
            fill="#09090B"
            stroke="#09090B"
            strokeWidth="2"
          />
        </g>

        {/* SEPARATE LAYER 3: Dark Charcoal-Gray Tattered Cloak (Continuously Sways) */}
        <g className="animate-cloak-sway">
          {/* Back/Left Wing of Cloak */}
          <path
            d="M 96 142 C 74 150 64 182 64 218 L 72 223 L 77 215 L 84 224 L 91 214 L 104 198 Z"
            fill="url(#cloakDark)"
            stroke="#0F172A"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Fold Lines on Left Cloak */}
          <path d="M 92 148 C 80 166 74 188 73 214" fill="none" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 96 154 C 86 174 82 194 83 216" fill="none" stroke="#475569" strokeWidth="1.6" strokeLinecap="round" />

          {/* Main Overlapping Right/Front Wing of Cloak */}
          <path
            d="M 98 142 C 122 144 143 166 146 214 L 138 224 L 130 214 L 122 221 L 113 206 C 102 190 95 168 98 142 Z"
            fill="url(#cloakMain)"
            stroke="#0F172A"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Flowing Cloak Folds matching Reference */}
          <path d="M 108 148 C 118 168 128 190 135 215" fill="none" stroke="#1E293B" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M 118 150 C 130 168 138 188 141 208" fill="none" stroke="#1E293B" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M 103 152 C 110 172 118 190 124 210" fill="none" stroke="#64748B" strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />

          {/* Center Collar Seam */}
          <path d="M 94 142 Q 105 147 116 142" fill="none" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
        </g>

        {/* LAYER 4: Iconic Pale White Horned Mask & Pitch-Black Eyes */}
        <g>
          {/* Full Sculpted Mask Silhouette with Inward Crescent Forked Horns */}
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

          {/* Subtle Inner Mask Rim Shadow for 3D Depth */}
          <path
            d="M 74 128 C 82 138 94 140 105 140 C 118 140 128 136 134 124 C 138 112 139 94 138 80"
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* Left Eye (Solid Deep Black Oval) */}
          <ellipse cx="86" cy="112" rx="13.5" ry="15.5" fill="#09090B" />
          {/* Right Eye (Solid Deep Black Oval) */}
          <ellipse cx="124" cy="112" rx="13.5" ry="15.5" fill="#09090B" />

          {/* Subtle Soul Glint inside Eyes when Knight is Dominating */}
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
 * High-Detail Animated SVG: Book Zombie Monster
 * - Continuously floats & flaps tattered pages
 * - Scales UP progressively & gains crimson/purple aura + glowing eyes + aggressive jitter when leading in HP!
 */
const BookZombieSvg: React.FC<{
  tag: string;
  state: 'idle' | 'attack' | 'hurt' | 'defeated';
  dominance: number; // 0 to 1 when zombie HP > knight HP
}> = ({ tag, state, dominance }) => {
  const isDominating = dominance > 0 && state !== 'defeated';
  const scaleUp = state === 'defeated' ? 0.92 : 1 + dominance * 0.28;

  const animClass =
    state === 'attack'
      ? 'animate-zombie-attack'
      : state === 'hurt'
      ? 'animate-hit-recoil'
      : state === 'defeated'
      ? 'opacity-35 translate-y-6 -rotate-12 grayscale transition-all duration-500'
      : isDominating
      ? 'animate-zombie-enraged'
      : 'animate-zombie-idle';

  return (
    <div
      className="relative flex items-center justify-center transition-transform duration-500 ease-out"
      style={{ transform: `scale(${scaleUp})` }}
    >
      {/* Menacing Dark Red/Purple Aura when Book Zombie Leads */}
      {isDominating && (
        <div
          className="pointer-events-none absolute inset-0 rounded-full animate-soul-aura"
          style={{
            background: `radial-gradient(circle, rgba(239,68,68,${
              0.25 + dominance * 0.35
            }) 0%, rgba(147,51,234,${0.25 + dominance * 0.3}) 45%, transparent 74%)`,
            transform: `scale(${1.2 + dominance * 0.28})`,
          }}
        />
      )}

      <svg
        viewBox="0 0 210 220"
        className={`relative z-10 w-36 h-44 sm:w-48 sm:h-56 lg:w-56 lg:h-64 select-none overflow-visible ${animClass}`}
        style={{
          filter: isDominating
            ? `drop-shadow(0 0 ${14 + Math.round(dominance * 20)}px rgba(239, 68, 68, ${
                0.5 + dominance * 0.45
              }))`
            : 'drop-shadow(0 12px 20px rgba(168,85,247,0.32))',
        }}
        role="img"
        aria-label="وحش زومبي كتب المعايير"
      >
        {/* Ground Shadow */}
        <ellipse cx="105" cy="206" rx="58" ry="9" fill="#09090B" fillOpacity="0.7" />

        {/* Continuously Flapping Left Torn Pages */}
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

        {/* Continuously Flapping Right Torn Pages */}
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

        {/* Zombie Clawed Arms reaching toward Knight (Right in RTL) */}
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

        {/* Legs */}
        <rect x="72" y="166" width="16" height="32" rx="6" fill="#3F6212" stroke="#84CC16" strokeWidth="2.2" />
        <rect x="122" y="166" width="16" height="32" rx="6" fill="#3F6212" stroke="#84CC16" strokeWidth="2.2" />

        {/* Tattered Hardcover Book Body */}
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
        {/* Book Spine */}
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
        {/* Thick Pages Edge */}
        <rect x="150" y="44" width="16" height="120" rx="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
        <line x1="155" y1="50" x2="155" y2="158" stroke="#B45309" strokeWidth="1.5" />
        <line x1="160" y1="50" x2="160" y2="158" stroke="#B45309" strokeWidth="1.5" />

        {/* Jagged Red Bookmark Tongue */}
        <path
          d="M 102 134 L 116 184 L 105 174 L 94 186 Z"
          fill="#EF4444"
          stroke="#7F1D1D"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Wave Tag Plate on Book Cover */}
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

        {/* Glowing Aggressive Eyes (Brighter & Pulsing when Dominating) */}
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

        {/* Angry Eyebrows */}
        <line x1="78" y1="81" x2="104" y2="88" stroke="#A3E635" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="144" y1="81" x2="118" y2="88" stroke="#A3E635" strokeWidth="3.5" strokeLinecap="round" />

        {/* Snapping Fanged Mouth */}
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

export const BattleOfStandardsGame: React.FC = () => {
  const [mode, setMode] = useState<GameControlMode>('live');
  const [sessionId] = useState<string>(() => generateSessionCode());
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
  const [combatMessage, setCombatMessage] = useState<string>(
    'صوّتوا للخيار الصحيح ليندفع الفارس نحو زومبي الكتب (الضرر: 25–40 HP)!'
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

  const finishTimeoutRef = useRef<number | null>(null);

  const currentQuestion = BATTLE_QUESTIONS[waveIndex] || BATTLE_QUESTIONS[0];
  const isFinalWave = waveIndex === BATTLE_QUESTIONS.length - 1;

  const voteUrl = useMemo(() => {
    const base = customOrigin.trim().replace(/\/+$/, '') || 'http://localhost:3000';
    return `${base}/vote?session=${encodeURIComponent(sessionId)}`;
  }, [customOrigin, sessionId]);

  useEffect(() => {
    return () => {
      if (finishTimeoutRef.current) {
        window.clearTimeout(finishTimeoutRef.current);
      }
    };
  }, []);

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

  const handleManualPickOption = (opt: VoteOptionKey) => {
    setManualMajorityOption(opt);
    if (opt === currentQuestion.correctOption) {
      setManualCorrectPct((prev) => (prev <= 50 ? 80 : prev));
    } else {
      setManualCorrectPct((prev) => (prev > 50 ? 30 : prev));
    }
  };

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

  // Dynamic Dominance Values (0..1)
  const knightDominance =
    knightHp > zombieHp ? Math.min(1, (knightHp - zombieHp) / 55) : 0;
  const zombieDominance =
    zombieHp > knightHp ? Math.min(1, (zombieHp - knightHp) / 55) : 0;

  // Execute Wave Attack with Guaranteed Wave 8 Finishing Blow
  const handleExecuteAttack = useCallback(() => {
    if (waveResolved || battleFinished) return;

    if (mode === 'live' && (liveState?.total ?? 0) === 0) {
      setCombatMessage(
        'لم تصل أصوات بعد! اطلب من القاعة التصويت أو بدّل لوضع "تحكم يدوي (أوفلاين)" في الأعلى.'
      );
      return;
    }

    const resolution = resolveWaveBattleState({
      knightHp,
      zombieHp,
      correctPercentage: effectiveCorrectPct,
      isFinalWave,
    });

    const { outcome, nextKnightHp, nextZombieHp, appliedDamage, isFinishingBlow, finisherLoser } =
      resolution;
    const nowKey = Date.now();

    setWaveResolved(true);
    setShaking(true);
    setKnightHp(nextKnightHp);
    setZombieHp(nextZombieHp);

    // Determine visual attacker & struck target (matches finishing blow loser if Wave 8 flipped)
    const struckTarget: 'knight' | 'zombie' = isFinishingBlow && finisherLoser
      ? finisherLoser
      : outcome.attacker === 'knight'
      ? 'zombie'
      : 'knight';

    if (struckTarget === 'zombie') {
      setKnightAnim('attack');
      setZombieAnim('hurt');
      setAttackEffect({ type: 'knight-slash', key: nowKey });
      setFloatingDamage({
        target: 'zombie',
        amount: appliedDamage,
        critical: outcome.isCritical || isFinishingBlow,
        finishing: isFinishingBlow,
        key: nowKey,
      });
      setCombatMessage(
        isFinishingBlow
          ? `ضربة قاضية من الفارس! سقط زومبي الكتب إلى 0 HP وحُسمت المعركة!`
          : `الفارس يندفع ويلوّح بسيفه (${outcome.correctPercentage}% صواب) ← ${appliedDamage}- ضرر للكتاب!`
      );
    } else {
      setZombieAnim('attack');
      setKnightAnim('hurt');
      setAttackEffect({ type: 'zombie-wave', key: nowKey });
      setFloatingDamage({
        target: 'knight',
        amount: appliedDamage,
        critical: outcome.isCritical || isFinishingBlow,
        finishing: isFinishingBlow,
        key: nowKey,
      });
      setCombatMessage(
        isFinishingBlow
          ? `ضربة قاضية من زومبي الكتب! سقط الفارس إلى 0 HP وحُسمت المعركة!`
          : `زومبي الكتب يطلق موجة طاقة داكنة (${outcome.correctPercentage}% صواب فقط) ← الفارس يخسر ${appliedDamage} HP!`
      );
    }

    setHistory((prev) => [
      ...prev,
      {
        waveId: currentQuestion.id,
        attacker: struckTarget === 'zombie' ? 'knight' : 'zombie',
        damage: appliedDamage,
        correctPercentage: outcome.correctPercentage,
        isFinishingBlow,
      },
    ]);

    window.setTimeout(() => {
      setShaking(false);
      setKnightAnim('idle');
      setZombieAnim('idle');
      setAttackEffect(null);
    }, 860);

    // End the battle directly after Wave 8 is resolved!
    if (isFinalWave) {
      finishTimeoutRef.current = window.setTimeout(() => {
        setBattleFinished(true);
      }, 1550);
    }
  }, [
    waveResolved,
    battleFinished,
    mode,
    liveState,
    knightHp,
    zombieHp,
    effectiveCorrectPct,
    isFinalWave,
    currentQuestion.id,
  ]);

  const handleNextWave = () => {
    if (waveIndex >= BATTLE_QUESTIONS.length - 1) {
      setBattleFinished(true);
      return;
    }
    setWaveIndex((prev) => prev + 1);
    setWaveResolved(false);
    setFloatingDamage(null);
    setCombatMessage(`الموجة ${waveIndex + 2} بدأت! استعدوا لاختيار الإجابة الصحيحة.`);
  };

  const handleResetBattle = () => {
    if (finishTimeoutRef.current) {
      window.clearTimeout(finishTimeoutRef.current);
      finishTimeoutRef.current = null;
    }
    setWaveIndex(0);
    setRoundNonce((n) => n + 1);
    setKnightHp(KNIGHT_MAX_HP);
    setZombieHp(ZOMBIE_MAX_HP);
    setWaveResolved(false);
    setBattleFinished(false);
    setHistory([]);
    setFloatingDamage(null);
    setAttackEffect(null);
    setKnightAnim('idle');
    setZombieAnim('idle');
    setCombatMessage('معركة جديدة بدأت! صوّتوا للخيار الصحيح لهزيمة زومبي الكتب.');
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(voteUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      // Ignore clipboard failure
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
  const knightVictory = knightHp > zombieHp;
  const someoneKnockedOut = knightHp === 0 || zombieHp === 0;

  return (
    <div
      dir="rtl"
      className="w-full max-w-full min-h-full lg:h-full flex flex-col justify-between p-2.5 sm:p-3 lg:px-5 lg:py-2.5 bg-[#18181B] text-[#FFFFFF] gap-2 select-none animate-fadeIn overflow-x-hidden"
    >
      {/* ULTRA-COMPACT TOP BAR */}
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3F3F46] pb-1.5 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#27272A] border border-[#38BDF8]/60 flex items-center justify-center shrink-0">
            <Swords className="w-4 h-4 text-[#38BDF8]" />
          </div>
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <h1 className="text-sm sm:text-base lg:text-lg font-black text-[#FFFFFF] leading-none">
              معركة المعايير
            </h1>
            <span className="text-[11px] font-mono font-black px-2 py-0.5 rounded bg-[#27272A] border border-[#F59E0B]/50 text-[#F59E0B]">
              الموجة {Math.min(waveIndex + 1, BATTLE_QUESTIONS.length)} / {BATTLE_QUESTIONS.length}
            </span>
            <span className="hidden xl:inline text-xs text-[#A1A1AA]">
              فارس المعايير ضد زومبي الكتب (100 HP · ضرر 25–40 HP)
            </span>
          </div>
        </div>

        {/* Instant Mode Toggle + Reset */}
        <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
          <div
            className="inline-flex items-center bg-[#27272A] border border-[#3F3F46] rounded-lg p-0.5 gap-0.5"
            role="group"
            aria-label="تبديل وضع التصويت"
          >
            <button
              type="button"
              onClick={() => setMode('live')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] sm:text-xs font-black transition-all cursor-pointer ${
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
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] sm:text-xs font-black transition-all cursor-pointer ${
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
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#27272A] hover:bg-[#3F3F46] border border-[#3F3F46] text-[11px] font-bold text-[#F4F4F5] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#A855F7]" />
            <span className="hidden sm:inline">إعادة</span>
          </button>
        </div>
      </header>

      {/* DECISIVE VICTORY / DEFEAT SUMMARY SCREEN */}
      {battleFinished ? (
        <div className="flex-1 flex items-center justify-center p-2">
          <div className="w-full max-w-2xl rounded-2xl bg-[#27272A] border border-[#3F3F46] p-5 sm:p-6 text-center space-y-4 shadow-2xl animate-fadeIn">
            <div
              className={`w-16 h-16 mx-auto rounded-2xl bg-[#18181B] border-2 flex items-center justify-center ${
                knightVictory ? 'border-[#10B981]' : 'border-[#EF4444]'
              }`}
            >
              {knightVictory ? (
                <Trophy className="w-9 h-9 text-[#F59E0B]" />
              ) : (
                <Skull className="w-9 h-9 text-[#EF4444]" />
              )}
            </div>

            <div className="space-y-1">
              <h2 className="text-2xl sm:text-3xl font-black text-[#FFFFFF]">
                {knightVictory
                  ? 'انتصار حاسم لفارس المعايير! 🏆'
                  : 'انتصر زومبي كتب الفوضى هذه المرة! 💀'}
              </h2>
              <p className="text-xs sm:text-sm text-[#D4D4D8]">
                النتيجة النهائية للصحة:{' '}
                <span className="font-mono font-black text-[#38BDF8]">الفارس {knightHp} HP</span>{' '}
                مقابل{' '}
                <span className="font-mono font-black text-[#A855F7]">زومبي الكتب {zombieHp} HP</span>
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl bg-[#18181B] border border-[#3F3F46] p-3">
                <div className="text-2xl font-mono font-black text-[#10B981]">
                  {wavesWon} / {history.length}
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

            {/* Last Wave Academic Reinforcement */}
            <div className="rounded-xl bg-[#18181B] border border-[#10B981]/40 p-3 text-right text-xs text-[#F4F4F5]">
              <span className="font-black text-[#10B981] ml-1">خلاصة السؤال الأخير:</span>
              <BidiText text={currentQuestion.explanation} />
            </div>

            <button
              type="button"
              onClick={handleResetBattle}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#10B981] hover:bg-[#059669] text-[#18181B] text-sm font-black shadow-lg transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>إعادة معركة المعايير من جديد</span>
            </button>
          </div>
        </div>
      ) : (
        /* MAIN LAYOUT: ~62% ARENA ON TOP + COMPACT BOTTOM CONTROL BOXES */
        <div className="flex-1 min-h-0 flex flex-col gap-2 overflow-y-auto lg:overflow-hidden">
          {/* 1. ENLARGED 2D SVG BATTLE ARENA (~60–65% OF SCREEN HEIGHT) */}
          <section
            className={`relative flex-1 min-h-[290px] sm:min-h-[340px] lg:min-h-0 rounded-2xl bg-gradient-to-b from-[#1F2028] via-[#17171C] to-[#111115] border border-[#3F3F46] px-3 sm:px-6 py-2.5 shadow-2xl flex flex-col justify-between overflow-hidden ${
              shaking ? 'animate-arena-shake border-[#F59E0B]' : ''
            }`}
          >
            {/* Dynamic Atmospheric Background Glow reflecting who dominates */}
            <div
              className="pointer-events-none absolute inset-0 transition-opacity duration-500"
              style={{
                background:
                  knightDominance > 0
                    ? `radial-gradient(circle at 80% 58%, rgba(56,189,248,${
                        0.12 + knightDominance * 0.16
                      }), transparent 55%)`
                    : zombieDominance > 0
                    ? `radial-gradient(circle at 20% 58%, rgba(239,68,68,${
                        0.14 + zombieDominance * 0.2
                      }), transparent 58%)`
                    : 'radial-gradient(circle at 50% 60%, rgba(168,85,247,0.08), transparent 60%)',
              }}
            />

            {/* Arena Floor Grid */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-20 opacity-25"
              style={{
                backgroundImage:
                  'linear-gradient(to right, #52525B 1px, transparent 1px), linear-gradient(to bottom, #52525B 1px, transparent 1px)',
                backgroundSize: '34px 16px',
              }}
            />

            {/* TOP HP BARS HUD */}
            <div className="relative z-20 grid grid-cols-12 items-center gap-2 sm:gap-4 shrink-0">
              {/* Knight HP (Right in RTL) */}
              <div className="col-span-5 space-y-1">
                <div className="flex items-center justify-between text-xs sm:text-sm font-black">
                  <span className="flex items-center gap-1.5 text-[#E0F2FE]">
                    <Shield className="w-4 h-4 text-[#38BDF8] shrink-0" />
                    <span>فارس المعايير</span>
                    {knightDominance > 0 && (
                      <span className="hidden sm:inline-flex items-center gap-0.5 text-[10px] font-black px-1.5 py-0.5 rounded bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/40">
                        <Zap className="w-3 h-3" />
                        متفوّق
                      </span>
                    )}
                  </span>
                  <span dir="ltr" className="font-mono text-[#FFFFFF]">
                    {knightHp}/{KNIGHT_MAX_HP} HP
                  </span>
                </div>
                <div className="w-full h-3.5 bg-[#27272A] rounded-full overflow-hidden border border-[#3F3F46] p-0.5">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      knightHp > 50
                        ? 'bg-gradient-to-l from-[#10B981] to-[#38BDF8]'
                        : knightHp > 25
                        ? 'bg-[#F59E0B]'
                        : 'bg-[#EF4444]'
                    }`}
                    style={{ width: `${knightHp}%` }}
                  />
                </div>
              </div>

              {/* Center Dominance & VS Indicator */}
              <div className="col-span-2 flex flex-col items-center justify-center">
                <span
                  className={`px-2.5 py-0.5 rounded-lg bg-[#27272A] border font-mono text-xs font-black ${
                    isFinalWave
                      ? 'border-[#EF4444] text-[#EF4444]'
                      : 'border-[#F59E0B]/60 text-[#F59E0B]'
                  }`}
                >
                  {isFinalWave ? 'FINAL' : 'VS'}
                </span>
              </div>

              {/* Book Zombie HP (Left in RTL) */}
              <div className="col-span-5 space-y-1">
                <div className="flex items-center justify-between text-xs sm:text-sm font-black gap-1">
                  <span className="flex items-center gap-1.5 text-[#C084FC] min-w-0">
                    <span className="truncate">{currentQuestion.zombieName}</span>
                    {zombieDominance > 0 && (
                      <span className="hidden sm:inline-flex items-center gap-0.5 text-[10px] font-black px-1.5 py-0.5 rounded bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/40 shrink-0">
                        <Flame className="w-3 h-3" />
                        مهيمن
                      </span>
                    )}
                  </span>
                  <span dir="ltr" className="font-mono text-[#FFFFFF] shrink-0">
                    {zombieHp}/{ZOMBIE_MAX_HP} HP
                  </span>
                </div>
                <div className="w-full h-3.5 bg-[#27272A] rounded-full overflow-hidden border border-[#3F3F46] p-0.5">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#EF4444] to-[#A855F7] transition-all duration-500"
                    style={{ width: `${zombieHp}%` }}
                  />
                </div>
              </div>
            </div>

            {/* LARGE CENTERPIECE 2D CHARACTERS STAGE */}
            <div className="relative z-10 flex-1 flex items-center justify-around sm:justify-between px-2 sm:px-10 lg:px-20 py-1 min-h-0">
              {/* Knight Side (Right in RTL) */}
              <div className="relative flex flex-col items-center justify-center">
                {floatingDamage && floatingDamage.target === 'knight' && (
                  <div
                    key={floatingDamage.key}
                    dir="ltr"
                    className="absolute -top-3 left-1/2 z-30 pointer-events-none font-mono text-3xl sm:text-4xl font-black text-[#EF4444] drop-shadow-[0_3px_10px_rgba(0,0,0,0.95)] animate-float-damage whitespace-nowrap"
                  >
                    -{floatingDamage.amount}
                    {floatingDamage.finishing ? ' KO!' : floatingDamage.critical ? '!' : ''}
                  </div>
                )}

                {/* Zombie Dark Energy Wave Impact on Knight */}
                {attackEffect && attackEffect.type === 'zombie-wave' && (
                  <svg
                    key={attackEffect.key}
                    viewBox="0 0 140 140"
                    className="absolute inset-0 m-auto w-44 h-44 sm:w-52 sm:h-52 z-30 pointer-events-none animate-dark-wave"
                  >
                    <circle cx="70" cy="70" r="46" fill="none" stroke="#EF4444" strokeWidth="7" strokeDasharray="16 10" />
                    <circle cx="70" cy="70" r="28" fill="rgba(168,85,247,0.35)" stroke="#A855F7" strokeWidth="5" />
                    <path d="M 24 40 Q 70 70 24 100" fill="none" stroke="#EF4444" strokeWidth="6" strokeLinecap="round" />
                    <path d="M 116 40 Q 70 70 116 100" fill="none" stroke="#C084FC" strokeWidth="6" strokeLinecap="round" />
                  </svg>
                )}

                <PaleKnightSvg
                  state={knightHp === 0 ? 'defeated' : knightAnim}
                  dominance={knightDominance}
                />
              </div>

              {/* Book Zombie Side (Left in RTL) */}
              <div className="relative flex flex-col items-center justify-center">
                {floatingDamage && floatingDamage.target === 'zombie' && (
                  <div
                    key={floatingDamage.key}
                    dir="ltr"
                    className="absolute -top-3 left-1/2 z-30 pointer-events-none font-mono text-3xl sm:text-4xl font-black text-[#10B981] drop-shadow-[0_3px_10px_rgba(0,0,0,0.95)] animate-float-damage whitespace-nowrap"
                  >
                    -{floatingDamage.amount}
                    {floatingDamage.finishing ? ' KO!' : floatingDamage.critical ? ' CRIT!' : ''}
                  </div>
                )}

                {/* Knight Multi-Slash Glowing Impact Effect on Book Zombie */}
                {attackEffect && attackEffect.type === 'knight-slash' && (
                  <>
                    <svg
                      key={`${attackEffect.key}-1`}
                      viewBox="0 0 140 140"
                      className="absolute inset-0 m-auto w-48 h-48 sm:w-56 sm:h-56 z-30 pointer-events-none animate-slash-one"
                      style={{ filter: 'drop-shadow(0 0 12px #38BDF8)' }}
                    >
                      <path
                        d="M 16 112 Q 66 30 128 18"
                        stroke="#FFFFFF"
                        strokeWidth="10"
                        fill="none"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 24 120 Q 76 44 130 30"
                        stroke="#38BDF8"
                        strokeWidth="6"
                        fill="none"
                        strokeLinecap="round"
                      />
                    </svg>
                    <svg
                      key={`${attackEffect.key}-2`}
                      viewBox="0 0 140 140"
                      className="absolute inset-0 m-auto w-48 h-48 sm:w-56 sm:h-56 z-30 pointer-events-none animate-slash-two"
                      style={{ filter: 'drop-shadow(0 0 14px #E0F2FE)' }}
                    >
                      <path
                        d="M 18 24 Q 72 62 126 116"
                        stroke="#E0F2FE"
                        strokeWidth="9"
                        fill="none"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 12 38 Q 66 76 118 124"
                        stroke="#10B981"
                        strokeWidth="5"
                        fill="none"
                        strokeLinecap="round"
                      />
                    </svg>
                  </>
                )}

                <BookZombieSvg
                  tag={currentQuestion.zombieTag}
                  state={zombieHp === 0 ? 'defeated' : zombieAnim}
                  dominance={zombieDominance}
                />
              </div>
            </div>

            {/* COMPACT COMBAT NARRATION BAR AT BOTTOM OF ARENA */}
            <div className="relative z-20 mx-auto max-w-2xl w-full rounded-lg bg-[#27272A]/85 border border-[#3F3F46] px-3 py-1 text-center backdrop-blur-sm shrink-0">
              <span className="text-[11px] font-black text-[#F59E0B] ml-2">
                {currentQuestion.waveTitle}:
              </span>
              <span className="text-xs font-bold text-[#F4F4F5]">
                <BidiText text={combatMessage} />
              </span>
            </div>
          </section>

          {/* 2. COMPACT BOTTOM BOXES (TIGHT FIT TO CONTENT — ZERO EXTRA WHITESPACE) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 shrink-0 items-stretch">
            {/* RIGHT COLUMN (7 cols): Compact Question + 3 Options A/B/C */}
            <div className="lg:col-span-7 rounded-xl bg-[#27272A] border border-[#3F3F46] p-2.5 sm:p-3 flex flex-col justify-between gap-2 shadow-md">
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-xs sm:text-sm lg:text-[15px] font-black text-[#FFFFFF] leading-snug flex-1">
                  <span className="text-[#38BDF8] ml-1.5 font-mono">س{currentQuestion.id}:</span>
                  <BidiText text={currentQuestion.question} />
                </h2>
                {mode === 'live' && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-[#18181B] border border-[#38BDF8]/40 text-[#38BDF8] shrink-0">
                    <Users className="w-3 h-3" />
                    {liveState?.total ?? 0}
                  </span>
                )}
              </div>

              {/* Compact 3 Options (A, B, C) */}
              <div className="space-y-1.5">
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
                      className={`w-full text-right rounded-lg px-2.5 py-1.5 border transition-all relative overflow-hidden ${borderClass} ${
                        mode === 'manual' && !waveResolved ? 'cursor-pointer' : 'cursor-default'
                      }`}
                    >
                      <div
                        className="absolute inset-y-0 right-0 opacity-20 transition-all duration-300 pointer-events-none"
                        style={{ width: `${pct}%`, backgroundColor: barColor }}
                      />

                      <div className="relative z-10 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <span
                            className="w-6 h-6 rounded-md font-mono text-xs font-black flex items-center justify-center shrink-0 border"
                            style={{
                              backgroundColor: waveResolved && isCorrect ? '#10B981' : '#27272A',
                              color: waveResolved && isCorrect ? '#18181B' : barColor,
                              borderColor: barColor,
                            }}
                          >
                            {key}
                          </span>
                          <span className="text-xs sm:text-[13px] font-bold text-[#FFFFFF] leading-tight">
                            <BidiText text={currentQuestion.options[key]} />
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {waveResolved && isCorrect && (
                            <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-[#10B981] text-[#18181B]">
                              الصحيح
                            </span>
                          )}
                          <span dir="ltr" className="font-mono text-xs font-black text-[#FFFFFF] w-9 text-left">
                            {pct}%
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Compact Post-Resolution Bar */}
              {waveResolved && (
                <div className="rounded-lg bg-[#18181B] border border-[#10B981]/50 px-2.5 py-1.5 flex flex-wrap items-center justify-between gap-2 animate-fadeIn">
                  <p className="text-[11px] sm:text-xs text-[#F4F4F5] flex-1 min-w-[180px] leading-snug">
                    <Sparkles className="w-3.5 h-3.5 text-[#10B981] inline ml-1" />
                    <BidiText text={currentQuestion.explanation} />
                  </p>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {someoneKnockedOut && !isFinalWave && (
                      <button
                        type="button"
                        onClick={() => setBattleFinished(true)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F59E0B] hover:bg-[#D97706] text-[#18181B] text-xs font-black transition-all cursor-pointer"
                      >
                        <Trophy className="w-3.5 h-3.5" />
                        <span>إنهاء وعرض النتيجة</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleNextWave}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#10B981] hover:bg-[#059669] text-[#18181B] text-xs font-black transition-all cursor-pointer"
                    >
                      <span>{isFinalWave ? 'النتيجة النهائية' : 'الموجة التالية'}</span>
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* LEFT COLUMN (5 cols): Ultra-Compact Live QR / Offline Manual Control Box */}
            <div className="lg:col-span-5 rounded-xl bg-[#27272A] border border-[#3F3F46] p-2.5 sm:p-3 flex flex-col justify-between gap-2 shadow-md">
              {mode === 'live' ? (
                <>
                  {/* Tight Header Row (No empty space!) */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-[#38BDF8] flex items-center gap-1.5">
                      <QrCode className="w-3.5 h-3.5" />
                      تصويت القاعة المباشر
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-mono font-black text-[#F59E0B] bg-[#18181B] px-2 py-0.5 rounded border border-[#3F3F46]">
                        {sessionId}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQrModalOpen(true)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#18181B] hover:bg-[#3F3F46] border border-[#3F3F46] text-[10px] font-bold text-[#F59E0B] cursor-pointer"
                      >
                        <Maximize2 className="w-3 h-3" />
                        <span>تكبير QR</span>
                      </button>
                    </div>
                  </div>

                  {/* Tightly Packed QR + Link + Quick Buttons */}
                  <div className="flex items-center gap-2.5 bg-[#18181B] border border-[#3F3F46] rounded-lg p-2">
                    <button
                      type="button"
                      onClick={() => setQrModalOpen(true)}
                      title="انقر لتكبير رمز QR"
                      className="shrink-0 cursor-pointer hover:scale-[1.03] transition-transform"
                    >
                      <QrCodeSvg value={voteUrl} size={82} />
                    </button>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <input
                        type="text"
                        dir="ltr"
                        value={customOrigin}
                        onChange={(e) => setCustomOrigin(e.target.value)}
                        aria-label="رابط الخادم للـ QR"
                        className="w-full bg-[#27272A] border border-[#3F3F46] focus:border-[#38BDF8] rounded-md px-2 py-1 text-[11px] font-mono text-[#38BDF8] outline-none"
                      />
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={handleCopyLink}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#27272A] hover:bg-[#3F3F46] border border-[#3F3F46] text-[11px] font-bold text-[#FFFFFF] cursor-pointer"
                        >
                          {copiedUrl ? (
                            <Check className="w-3 h-3 text-[#10B981]" />
                          ) : (
                            <Copy className="w-3 h-3 text-[#38BDF8]" />
                          )}
                          <span>{copiedUrl ? 'نُسخ' : 'نسخ الرابط'}</span>
                        </button>
                        <a
                          href={voteUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#27272A] hover:bg-[#3F3F46] border border-[#3F3F46] text-[11px] font-bold text-[#10B981]"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>فتح التصويت</span>
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Compact Execute Strike Button */}
                  <button
                    type="button"
                    disabled={waveResolved}
                    onClick={handleExecuteAttack}
                    className="w-full py-2 px-3 rounded-lg bg-[#38BDF8] hover:bg-[#0EA5E9] disabled:opacity-45 disabled:pointer-events-none text-[#18181B] text-xs sm:text-sm font-black flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.98] cursor-pointer min-h-[40px]"
                  >
                    <Swords className="w-4 h-4" />
                    <span>
                      حسم التصويت وتنفيذ الهجمة ({liveState?.total ?? 0} صوت)
                    </span>
                  </button>
                </>
              ) : (
                /* COMPACT OFFLINE MANUAL PRESENTER MODE */
                <>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-[#F59E0B] flex items-center gap-1.5">
                      <WifiOff className="w-3.5 h-3.5" />
                      التحكم اليدوي (أوفلاين)
                    </span>
                    <div className="grid grid-cols-3 gap-1">
                      {(['A', 'B', 'C'] as VoteOptionKey[]).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          disabled={waveResolved}
                          onClick={() => handleManualPickOption(opt)}
                          className={`px-2.5 py-0.5 rounded-md font-mono text-xs font-black border transition-all cursor-pointer disabled:opacity-50 ${
                            manualMajorityOption === opt
                              ? 'bg-[#F59E0B] text-[#18181B] border-[#FFFFFF]'
                              : 'bg-[#18181B] text-[#FFFFFF] border-[#3F3F46] hover:border-[#F59E0B]'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-lg bg-[#18181B] border border-[#3F3F46] p-2 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-[#F4F4F5]">نسبة التصويت الصحيح:</span>
                      <span
                        dir="ltr"
                        className={`font-mono font-black px-1.5 py-0.5 rounded ${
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
                      className="w-full accent-[#F59E0B] cursor-pointer h-1.5"
                    />
                    <div className="grid grid-cols-4 gap-1">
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
                          className="py-1 px-1 rounded bg-[#27272A] hover:bg-[#3F3F46] border border-[#3F3F46] text-[10px] font-bold text-[#F4F4F5] cursor-pointer disabled:opacity-50"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={waveResolved}
                    onClick={handleExecuteAttack}
                    className={`w-full py-2 px-3 rounded-lg text-xs sm:text-sm font-black flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.98] cursor-pointer disabled:opacity-45 disabled:pointer-events-none min-h-[40px] ${
                      previewOutcome.attacker === 'knight'
                        ? 'bg-[#10B981] hover:bg-[#059669] text-[#18181B]'
                        : 'bg-[#EF4444] hover:bg-[#DC2626] text-[#FFFFFF]'
                    }`}
                  >
                    <Swords className="w-4 h-4" />
                    <span>
                      {isFinalWave
                        ? 'تنفيذ الضربة القاضية للموجة الأخيرة!'
                        : previewOutcome.attacker === 'knight'
                        ? `هجوم الفارس (-${previewOutcome.damage} HP للكتاب)`
                        : `هجوم الكتاب (-${previewOutcome.damage} HP للفارس)`}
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
            <div
              dir="ltr"
              className="text-xs font-mono text-[#38BDF8] break-all bg-[#18181B] p-2.5 rounded-lg border border-[#3F3F46]"
            >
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
