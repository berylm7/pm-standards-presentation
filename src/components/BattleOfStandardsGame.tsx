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
        className={`relative z-10 w-[clamp(112px,34vw,225px)] max-h-[94%] h-auto select-none overflow-visible ${animClass}`}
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

        <path
          d="M 84 184 L 126 184 L 124 214 L 116 232 Q 112 238 109 230 L 106 214 L 102 214 L 99 230 Q 96 238 92 232 L 86 214 Z"
          fill="#05060A"
          stroke="#05060A"
          strokeWidth="2"
        />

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
 * Animated SVG: Book Monster
 */
const BookMonsterSvg: React.FC<{
  tag: string;
  state: 'idle' | 'attack' | 'hurt' | 'defeated';
  dominance: number;
  hitBurstKey: string | null;
}> = ({ tag, state, dominance, hitBurstKey }) => {
  const isDominating = dominance > 0 && state !== 'defeated';
  const scaleUp = state === 'defeated' ? 0.9 : 1 + dominance * 0.2;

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
        className={`relative z-10 w-[clamp(112px,34vw,220px)] max-h-[92%] h-auto select-none overflow-visible ${animClass}`}
        style={{
          filter: isDominating
            ? `drop-shadow(0 0 ${14 + Math.round(dominance * 20)}px rgba(239, 68, 68, ${
                0.55 + dominance * 0.42
              }))`
            : 'drop-shadow(0 12px 20px rgba(147,51,234,0.38))',
        }}
        role="img"
        aria-label="وحش الكتاب"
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
  const [shaking, setShaking] = useState<boolean>(false);
  const [knightAnim, setKnightAnim] = useState<'idle' | 'attack' | 'hurt'>('idle');
  const [bookAnim, setBookAnim] = useState<'idle' | 'attack' | 'hurt'>('idle');
  const [bookHitBurstKey, setBookHitBurstKey] = useState<string | null>(null);
  const [showKnightSlash, setShowKnightSlash] = useState<string | null>(null);
  const [showBookWave, setShowBookWave] = useState<string | null>(null);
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
    setShaking(true);

    if (res.struckTarget === 'both') {
      setKnightAnim('attack');
      setBookAnim('attack');
      setShowKnightSlash(latestAttackId);
      setShowBookWave(latestAttackId);
      setBookHitBurstKey(latestAttackId);
      setKnightDamagePopup({
        label: res.knightDamageTaken > 0 ? `-${res.knightDamageTaken} HP` : '20 HP',
        key: latestAttackId,
      });
      setBookDamagePopup({
        label: res.bookDamageTaken > 0 ? `-${res.bookDamageTaken} HP` : '20 HP',
        key: latestAttackId,
      });
    } else if (res.struckTarget === 'book') {
      setKnightAnim('attack');
      setBookAnim('hurt');
      setShowKnightSlash(latestAttackId);
      setBookHitBurstKey(latestAttackId);
      setBookDamagePopup({
        label:
          res.bookDamageTaken > 0
            ? `-${res.bookDamageTaken} HP${res.isFinishingBlow ? ' KO!' : ''}`
            : 'درع 15 HP!',
        key: latestAttackId,
      });
    } else {
      setBookAnim('attack');
      setKnightAnim('hurt');
      setShowBookWave(latestAttackId);
      setKnightDamagePopup({
        label:
          res.knightDamageTaken > 0
            ? `-${res.knightDamageTaken} HP${res.isFinishingBlow ? ' KO!' : ''}`
            : 'درع 15 HP!',
        key: latestAttackId,
      });
    }

    const fxCleanupTimer = window.setTimeout(() => {
      setShaking(false);
      setKnightAnim('idle');
      setBookAnim('idle');
      setShowKnightSlash(null);
      setShowBookWave(null);
      setBookHitBurstKey(null);
    }, 920);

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
      ? `⚖️ تصادم نهائي متكافئ! (4 فوز للفارس مقابل 4 للكتاب) — تساوي الصحة 20 HP مقابل 20 HP!`
      : activeResolution.finalOutcome === 'knight-win'
      ? `⚡ الضربة القاضية! الفارس يُنهي كامل صحة الكتاب (-${activeResolution.bookDamageTaken} HP) بحصيلة ${battle.knightWins} من 8!`
      : activeResolution.finalOutcome === 'book-win'
      ? `💀 الضربة القاضية! وحش الكتاب يُنهي كامل صحة الفارس (-${activeResolution.knightDamageTaken} HP) بحصيلة ${battle.bookWins} من 8!`
      : activeResolution.struckTarget === 'book'
      ? `⚔️ هجوم الفارس! (${activeResolution.correctPercentage}% صواب من ${activeResolution.totalVotes} صوت) ← الكتاب -${activeResolution.bookDamageTaken} HP`
      : `🔥 هجوم الكتاب! (${activeResolution.correctPercentage}% صواب من ${activeResolution.totalVotes} صوت) ← الفارس -${activeResolution.knightDamageTaken} HP`
    : battle.phase === 'voting'
    ? lockedChoice
      ? `تم تسجيل إجابتك (${lockedChoice}) — عدد المصوتين الآن: ${liveVotes.totalVotes}`
      : isFinalWave
      ? 'السؤال الثامن الحاسم مفتوح الآن! اختر إجابتك قبل حسم المُقدّم.'
      : `التصويت مفتوح الآن — اختر إجابتك (المصوتون حتى الآن: ${liveVotes.totalVotes})`
    : battle.phase === 'finished'
    ? 'انتهت جميع الأسئلة الثمانية — لوحة الترتيب النهائية ثابتة حتى إعادة التعيين من المُقدّم.'
    : 'ساحة معركة المعايير — 8 أسئلة تفاعلية بتحكم مباشر من المُقدّم';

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
                    : bookDominance > 0
                    ? `radial-gradient(circle at 24% 58%, rgba(239,68,68,${
                        0.18 + bookDominance * 0.22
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
                <span className="text-[#38BDF8]">
                  فوز الفارس: <strong className="font-mono text-[#FFFFFF]">{battle.knightWins}</strong>
                </span>
                <span className="text-[#475569]">|</span>
                <span className="text-[#C084FC]">
                  فوز الكتاب: <strong className="font-mono text-[#FFFFFF]">{battle.bookWins}</strong>
                </span>
              </div>
            </div>

            {/* ROW 3: MOBILE-SAFE HP BARS + CENTER PHASE EMBLEM */}
            <div className="relative z-20 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-4 w-full mt-1 shrink-0">
              <div className="min-w-0 w-full space-y-0.5">
                <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs font-black min-w-0">
                  <span className="flex items-center gap-1 text-[#7DD3FC] truncate min-w-0">
                    <Shield className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                    <span className="truncate">الفارس</span>
                    {knightDominance > 0 && <Zap className="w-3 h-3 text-[#38BDF8] shrink-0 animate-pulse" />}
                  </span>
                  <span dir="ltr" className="font-mono text-[#FFFFFF] shrink-0 tabular-nums">
                    {battle.knightHp} HP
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

              <PhaseStatusEmblem
                phase={battle.phase}
                liveVoteCount={liveVotes.totalVotes}
                joinedPlayersCount={sessionPlayers.playersList.length}
              />

              <div className="min-w-0 w-full space-y-0.5">
                <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs font-black min-w-0">
                  <span className="flex items-center gap-1 text-[#D8B4FE] truncate min-w-0">
                    <span className="sm:hidden truncate">وحش الكتاب</span>
                    <span className="hidden sm:inline truncate">{currentQuestion.zombieName}</span>
                    {bookDominance > 0 && <Flame className="w-3 h-3 text-[#EF4444] shrink-0 animate-pulse" />}
                  </span>
                  <span dir="ltr" className="font-mono text-[#FFFFFF] shrink-0 tabular-nums">
                    {battle.bookHp} HP
                  </span>
                </div>
                <div className="w-full h-2.5 sm:h-3 bg-[#15192b] rounded-full overflow-hidden border border-[#3d2552] p-0.5 shadow-inner">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#EF4444] to-[#A855F7] shadow-[0_0_8px_#EF4444] transition-all duration-500"
                    style={{ width: `${battle.bookHp}%` }}
                  />
                </div>
              </div>
            </div>

            {/* ROW 4: CHARACTERS STAGE */}
            <div className="relative z-10 flex-1 min-h-0 w-full flex items-center justify-between px-1 sm:px-8 lg:px-20 overflow-hidden">
              <div className="relative w-[47%] max-w-[240px] h-full flex items-center justify-center">
                {knightDamagePopup && (
                  <div
                    key={knightDamagePopup.key}
                    dir="ltr"
                    className="absolute top-1 left-1/2 z-30 pointer-events-none font-mono text-xl sm:text-3xl font-black text-[#EF4444] drop-shadow-[0_3px_10px_rgba(0,0,0,0.95)] animate-float-damage whitespace-nowrap"
                  >
                    {knightDamagePopup.label}
                  </div>
                )}

                {showBookWave !== null && (
                  <svg
                    key={showBookWave}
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

              <div className="relative w-[47%] max-w-[240px] h-full flex items-center justify-center">
                {bookDamagePopup && (
                  <div
                    key={bookDamagePopup.key}
                    dir="ltr"
                    className="absolute top-1 left-1/2 z-30 pointer-events-none font-mono text-xl sm:text-3xl font-black text-[#38BDF8] drop-shadow-[0_3px_10px_rgba(0,0,0,0.95)] animate-float-damage whitespace-nowrap"
                  >
                    {bookDamagePopup.label}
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

                <BookMonsterSvg
                  tag={currentQuestion.zombieTag}
                  state={battle.bookHp === 0 ? 'defeated' : bookAnim}
                  dominance={bookDominance}
                  hitBurstKey={bookHitBurstKey}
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
                      {isFinalWave ? 'س8 (الحاسمة):' : `س${currentQuestion.id}:`}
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
