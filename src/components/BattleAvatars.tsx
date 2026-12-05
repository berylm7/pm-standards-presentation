import React from 'react';

export type BattleAvatarId =
  | 'pale-knight'
  | 'digital-mage'
  | 'armored-guardian'
  | 'smart-scout'
  | 'standards-hunter';

export interface BattleAvatarOption {
  id: BattleAvatarId;
  label: string;
  accent: string;
  bg: string;
}

export const BATTLE_AVATARS: BattleAvatarOption[] = [
  {
    id: 'pale-knight',
    label: 'الفارس المقنّع',
    accent: '#38BDF8',
    bg: '#0f1b2e',
  },
  {
    id: 'digital-mage',
    label: 'الساحر الرقمي',
    accent: '#A855F7',
    bg: '#1c102e',
  },
  {
    id: 'armored-guardian',
    label: 'الحارس المدرّع',
    accent: '#10B981',
    bg: '#0c221c',
  },
  {
    id: 'smart-scout',
    label: 'الكشّاف الذكي',
    accent: '#F59E0B',
    bg: '#261b0b',
  },
  {
    id: 'standards-hunter',
    label: 'صائد المعايير',
    accent: '#F43F5E',
    bg: '#290f18',
  },
];

export const VALID_AVATAR_IDS = new Set<BattleAvatarId>(
  BATTLE_AVATARS.map((a) => a.id)
);

export function isValidAvatarId(val: unknown): val is BattleAvatarId {
  return typeof val === 'string' && VALID_AVATAR_IDS.has(val as BattleAvatarId);
}

export function pickRandomAvatarId(): BattleAvatarId {
  const idx = Math.floor(Math.random() * BATTLE_AVATARS.length);
  return BATTLE_AVATARS[idx]?.id ?? 'pale-knight';
}

export function getAvatarMeta(id: BattleAvatarId): BattleAvatarOption {
  return BATTLE_AVATARS.find((a) => a.id === id) ?? BATTLE_AVATARS[0];
}

export const BattleAvatarSvg: React.FC<{
  avatarId: BattleAvatarId;
  className?: string;
}> = ({ avatarId, className = 'w-10 h-10' }) => {
  const meta = getAvatarMeta(avatarId);

  return (
    <svg
      viewBox="0 0 64 64"
      className={`shrink-0 select-none ${className}`}
      role="img"
      aria-label={meta.label}
    >
      <defs>
        <radialGradient id={`av-bg-${avatarId}`} cx="50%" cy="35%" r="65%">
          <stop offset="0%" stopColor={meta.accent} stopOpacity="0.32" />
          <stop offset="100%" stopColor={meta.bg} stopOpacity="1" />
        </radialGradient>
      </defs>

      <circle
        cx="32"
        cy="32"
        r="30"
        fill={`url(#av-bg-${avatarId})`}
        stroke={meta.accent}
        strokeWidth="2.4"
      />

      {avatarId === 'pale-knight' && (
        <g>
          {/* Cloak shoulders */}
          <path d="M16 56 C18 44 24 41 32 41 C40 41 46 44 48 56 Z" fill="#334155" stroke="#0F172A" strokeWidth="2" />
          {/* Horned pale mask */}
          <path
            d="M20 27 C15 22 16 13 23 9 C21 14 23 18 26 20 L38 20 C41 18 43 14 41 9 C48 13 49 22 44 27 C44 37 40 43 32 43 C24 43 20 37 20 27 Z"
            fill="#F8FAFC"
            stroke="#0F172A"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <ellipse cx="26.5" cy="31" rx="3.4" ry="4.2" fill="#05060A" />
          <ellipse cx="37.5" cy="31" rx="3.4" ry="4.2" fill="#05060A" />
          <circle cx="25.5" cy="29.5" r="1.1" fill="#38BDF8" />
          <circle cx="36.5" cy="29.5" r="1.1" fill="#38BDF8" />
        </g>
      )}

      {avatarId === 'digital-mage' && (
        <g>
          {/* Pointed arcane hood */}
          <path
            d="M14 56 L18 32 L32 10 L46 32 L50 56 Z"
            fill="#3B0764"
            stroke="#C084FC"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Shadowed face opening */}
          <ellipse cx="32" cy="34" rx="11" ry="11.5" fill="#090A10" stroke="#A855F7" strokeWidth="1.6" />
          {/* Glowing arcane eyes */}
          <path d="M25 33 L29 34.5 L25 36 Z" fill="#38BDF8" />
          <path d="M39 33 L35 34.5 L39 36 Z" fill="#38BDF8" />
          {/* Floating rune diamond */}
          <polygon points="32,16 35,20 32,24 29,20" fill="#E9D5FF" />
        </g>
      )}

      {avatarId === 'armored-guardian' && (
        <g>
          {/* Heavy armored pauldrons */}
          <path d="M13 56 C15 44 21 41 32 41 C43 41 49 44 51 56 Z" fill="#1E293B" stroke="#10B981" strokeWidth="2" />
          {/* Knight visor helmet */}
          <path
            d="M20 26 C20 17 25 13 32 13 C39 13 44 17 44 26 L43 39 L32 45 L21 39 Z"
            fill="#CBD5E1"
            stroke="#0F172A"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Central crest */}
          <rect x="30" y="10" width="4" height="12" rx="1.5" fill="#10B981" />
          {/* T-visor slit */}
          <path d="M23 28 H41 V32 H34 V40 H30 V32 H23 Z" fill="#05060A" />
          <rect x="25" y="29" width="5" height="2" rx="1" fill="#34D399" />
          <rect x="34" y="29" width="5" height="2" rx="1" fill="#34D399" />
        </g>
      )}

      {avatarId === 'smart-scout' && (
        <g>
          {/* Hood & scarf */}
          <path d="M15 56 C17 44 23 41 32 41 C41 41 47 44 49 56 Z" fill="#451A03" stroke="#F59E0B" strokeWidth="2" />
          <path
            d="M19 30 C19 18 24 12 32 12 C40 12 45 18 45 30 L43 41 L32 45 L21 41 Z"
            fill="#1E293B"
            stroke="#F59E0B"
            strokeWidth="2"
          />
          {/* Tactical goggles */}
          <rect x="21" y="24" width="22" height="10" rx="5" fill="#090A10" stroke="#F59E0B" strokeWidth="2" />
          <circle cx="27" cy="29" r="3.4" fill="#FDE68A" />
          <circle cx="37" cy="29" r="3.4" fill="#F59E0B" />
          <circle cx="28" cy="28" r="1.2" fill="#FFFFFF" />
          {/* Scarf mask */}
          <path d="M22 36 Q32 40 42 36 L40 44 Q32 47 24 44 Z" fill="#78350F" stroke="#F59E0B" strokeWidth="1.4" />
        </g>
      )}

      {avatarId === 'standards-hunter' && (
        <g>
          {/* High collar coat */}
          <path d="M14 56 L20 40 L32 45 L44 40 L50 56 Z" fill="#3F0D1B" stroke="#F43F5E" strokeWidth="2" />
          {/* Hunter wide hat */}
          <path d="M12 24 Q32 17 52 24 Q32 29 12 24 Z" fill="#18181B" stroke="#F43F5E" strokeWidth="2" />
          <path d="M22 22 L26 11 L38 11 L42 22 Z" fill="#27272A" stroke="#F43F5E" strokeWidth="1.8" />
          {/* Pale hunter mask below hat */}
          <path d="M22 26 H42 L40 39 L32 44 L24 39 Z" fill="#F1F5F9" stroke="#0F172A" strokeWidth="2" />
          {/* Sharp crimson eyes + compass badge */}
          <polygon points="25,31 30,32.5 26,34" fill="#E11D48" />
          <polygon points="39,31 34,32.5 38,34" fill="#E11D48" />
          <circle cx="32" cy="17" r="2.2" fill="#F59E0B" />
        </g>
      )}
    </svg>
  );
};
