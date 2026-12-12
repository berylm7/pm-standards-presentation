import React from 'react';
import { motion } from 'motion/react';
import {
  BigSmokeFighterRig,
  CjFighterRig,
  FighterPoseState,
} from './BattleFighterRigs';

export interface DamagePopupState {
  label: string;
  key: string;
}

export interface BattleArenaStageProps {
  cjState: FighterPoseState;
  smokeState: FighterPoseState;
  cjDominance: number;
  smokeDominance: number;
  attackEventKey: string;
  showCjComboVfx: string | null;
  showSmokeSlamVfx: string | null;
  cjDamagePopup: DamagePopupState | null;
  smokeDamagePopup: DamagePopupState | null;
  shakeMode: 'none' | 'light' | 'heavy';
}

/**
 * Grove Street Night Backdrop — Pure Lightweight SVG (60fps GPU friendly)
 * Features: Los Santos night sky, moon, distant palm silhouettes, streetlamps with warm light cones,
 * cul-de-sac rooftops, perspective asphalt street, concrete curbs, and dashed center line.
 */
const GroveStreetNightBackdrop: React.FC<{
  cjDominance: number;
  smokeDominance: number;
}> = React.memo(({ cjDominance, smokeDominance }) => (
  <svg
    viewBox="0 0 960 320"
    preserveAspectRatio="xMidYMax slice"
    className="pointer-events-none absolute inset-0 w-full h-full select-none"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="gsSky" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#050811" />
        <stop offset="48%" stopColor="#0f172a" />
        <stop offset="76%" stopColor="#1e1b38" />
        <stop offset="100%" stopColor="#141320" />
      </linearGradient>
      <linearGradient id="gsRoad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#1e2230" />
        <stop offset="45%" stopColor="#141722" />
        <stop offset="100%" stopColor="#0a0c12" />
      </linearGradient>
      <radialGradient id="gsLampGlow" cx="50%" cy="15%" r="85%">
        <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.45" />
        <stop offset="45%" stopColor="#F59E0B" stopOpacity="0.14" />
        <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="gsAmbientLeft" cx="25%" cy="68%" r="48%">
        <stop
          offset="0%"
          stopColor="#EF4444"
          stopOpacity={smokeDominance > 0 ? 0.24 + smokeDominance * 0.2 : 0.09}
        />
        <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="gsAmbientRight" cx="75%" cy="68%" r="48%">
        <stop
          offset="0%"
          stopColor="#10B981"
          stopOpacity={cjDominance > 0 ? 0.24 + cjDominance * 0.22 : 0.1}
        />
        <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Night Sky */}
    <rect x="0" y="0" width="960" height="320" fill="url(#gsSky)" />

    {/* Subtle Night Stars & Crescent Moon */}
    <g fill="#E2E8F0" opacity="0.55">
      <circle cx="96" cy="34" r="1.3" />
      <circle cx="182" cy="52" r="1.1" />
      <circle cx="318" cy="28" r="1.4" />
      <circle cx="468" cy="40" r="1.1" />
      <circle cx="624" cy="30" r="1.3" />
      <circle cx="772" cy="48" r="1.2" />
      <circle cx="888" cy="32" r="1.4" />
    </g>
    {/* Clean Vector Crescent Moon (zero overlapping dark disc artifact!) */}
    <path
      d="M 606 36 A 16 16 0 1 0 622 60 A 13 13 0 1 1 606 36 Z"
      fill="#FEF3C7"
      opacity="0.88"
    />

    {/* Distant Grove Street Neighborhood Rooflines & Horizon */}
    <path
      d="M 0 218 L 0 182 L 72 174 L 118 188 L 195 168 L 258 184 L 348 184 L 392 166 L 456 178 L 538 178 L 592 162 L 664 178 L 760 172 L 832 184 L 910 168 L 960 178 L 960 218 Z"
      fill="#0b1020"
      opacity="0.92"
    />
    {/* Warm tiny house windows */}
    <g fill="#F59E0B" opacity="0.32">
      <rect x="208" y="184" width="12" height="9" rx="1" />
      <rect x="226" y="184" width="12" height="9" rx="1" />
      <rect x="606" y="178" width="12" height="9" rx="1" />
      <rect x="624" y="178" width="10" height="9" rx="1" />
      <rect x="782" y="186" width="11" height="8" rx="1" />
    </g>

    {/* Distant California Palm Tree Silhouettes */}
    <g fill="#070b14" opacity="0.9">
      {/* Left Palm */}
      <path d="M 118 216 Q 124 152 138 96 L 144 98 Q 132 154 128 216 Z" />
      <path d="M 141 96 Q 108 76 80 94 Q 110 92 138 102 Z" />
      <path d="M 141 96 Q 112 60 94 64 Q 118 76 138 98 Z" />
      <path d="M 141 96 Q 168 62 194 74 Q 168 82 144 100 Z" />
      <path d="M 141 96 Q 174 88 198 112 Q 168 102 142 102 Z" />

      {/* Center-Left & Center-Right Palms (visible even on narrow 390px mobile screens!) */}
      <path d="M 358 216 Q 354 162 342 114 L 348 115 Q 358 164 364 216 Z" opacity="0.78" />
      <path d="M 345 114 Q 316 98 296 114 Q 320 110 343 119 Z" opacity="0.78" />
      <path d="M 345 114 Q 372 96 394 110 Q 372 112 346 119 Z" opacity="0.78" />

      <path d="M 612 216 Q 618 160 630 112 L 624 113 Q 614 162 606 216 Z" opacity="0.78" />
      <path d="M 627 112 Q 600 96 578 110 Q 602 108 625 117 Z" opacity="0.78" />
      <path d="M 627 112 Q 656 98 676 114 Q 652 112 628 118 Z" opacity="0.78" />

      {/* Right Palm */}
      <path d="M 852 216 Q 842 150 826 92 L 820 94 Q 834 152 842 216 Z" />
      <path d="M 823 92 Q 792 74 764 92 Q 794 90 822 98 Z" />
      <path d="M 823 92 Q 802 58 780 64 Q 804 76 823 95 Z" />
      <path d="M 823 92 Q 854 64 882 78 Q 854 84 826 97 Z" />
      <path d="M 823 92 Q 860 90 884 114 Q 854 102 825 99 Z" />
    </g>

    {/* Two Streetlamps + Soft Golden Cones */}
    <g>
      {/* Left Streetlamp (framed closer for both desktop & 390px mobile!) */}
      <rect x="282" y="96" width="5" height="126" fill="#272f42" />
      <path d="M 284 98 L 312 94 L 314 99 L 284 102 Z" fill="#334155" />
      <ellipse cx="308" cy="100" rx="9" ry="3.5" fill="#FEF08A" />
      <polygon points="300,102 316,102 390,238 226,238" fill="url(#gsLampGlow)" />

      {/* Right Streetlamp */}
      <rect x="673" y="96" width="5" height="126" fill="#272f42" />
      <path d="M 676 98 L 648 94 L 646 99 L 676 102 Z" fill="#334155" />
      <ellipse cx="652" cy="100" rx="9" ry="3.5" fill="#FEF08A" />
      <polygon points="644,102 660,102 734,238 570,238" fill="url(#gsLampGlow)" />
    </g>

    {/* Concrete Sidewalk + Perspective Curb */}
    <rect x="0" y="216" width="960" height="18" fill="#282f42" />
    <line x1="0" y1="216" x2="960" y2="216" stroke="#475569" strokeWidth="1.5" />
    <line x1="0" y1="234" x2="960" y2="234" stroke="#64748B" strokeWidth="2.5" />
    <line x1="0" y1="238" x2="960" y2="238" stroke="#0f172a" strokeWidth="3" />

    {/* Perspective Asphalt Road Floor */}
    <rect x="0" y="238" width="960" height="82" fill="url(#gsRoad)" />
    {/* Subtle Perspective Paving & Lane Lines */}
    <g stroke="#334155" strokeWidth="1.2" opacity="0.35">
      <line x1="160" y1="238" x2="40" y2="320" />
      <line x1="340" y1="238" x2="290" y2="320" />
      <line x1="620" y1="238" x2="670" y2="320" />
      <line x1="800" y1="238" x2="920" y2="320" />
    </g>
    {/* Dashed Grove Street Road Center Markings */}
    <line
      x1="80"
      y1="286"
      x2="880"
      y2="286"
      stroke="#F59E0B"
      strokeOpacity="0.24"
      strokeWidth="3"
      strokeDasharray="34 26"
    />

    {/* Ambient Fighter Dominance Stage Wash */}
    <rect x="0" y="0" width="960" height="320" fill="url(#gsAmbientLeft)" />
    <rect x="0" y="0" width="960" height="320" fill="url(#gsAmbientRight)" />
  </svg>
));

/**
 * CJ Boxing Combo Motion Arcs (Jab Crescent + Uppercut Smear Frame + Hit Sparks)
 * Timed directly to CJ's Jab (t=0.33) and Cross/Uppercut (t=0.58)
 */
const CjComboSmearVfx: React.FC<{ fxKey: string }> = ({ fxKey }) => (
  <svg
    key={`cj-vfx-${fxKey}`}
    viewBox="0 0 220 200"
    className="pointer-events-none absolute inset-0 m-auto w-[165px] h-[165px] sm:w-[215px] sm:h-[200px] z-30 overflow-visible"
    aria-hidden="true"
  >
    {/* Hit 1: Rapid Emerald Jab Arc (t=0.30..0.52) */}
    <motion.g
      initial={{ opacity: 0, scale: 0.55, x: 26 }}
      animate={{ opacity: [0, 0, 1, 0.8, 0], scale: [0.55, 0.65, 1.08, 1.2, 1.25], x: [26, 20, -6, -14, -18] }}
      transition={{ duration: 1.08, times: [0, 0.28, 0.36, 0.46, 0.56], ease: 'easeOut' }}
      style={{ transformOrigin: '110px 95px', transformBox: 'view-box' }}
    >
      <path
        d="M 185 88 Q 112 66 42 86"
        stroke="#10B981"
        strokeOpacity="0.28"
        strokeWidth="22"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M 185 88 Q 112 66 42 86"
        stroke="#34D399"
        strokeWidth="12"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M 176 92 Q 112 76 52 90" stroke="#ECFDF5" strokeWidth="4.5" strokeLinecap="round" fill="none" />
      <polygon
        points="62,56 70,80 96,76 74,94 84,118 62,102 40,118 50,94 28,76 54,80"
        fill="#FEF08A"
        opacity="0.92"
      />
    </motion.g>

    {/* Hit 2: Explosive Gold/Emerald Uppercut Crescent Smear (t=0.54..0.85) */}
    <motion.g
      initial={{ opacity: 0, scale: 0.45, rotate: 24 }}
      animate={{
        opacity: [0, 0, 1, 0.9, 0],
        scale: [0.45, 0.55, 1.18, 1.28, 1.35],
        rotate: [24, 18, -8, -16, -22],
      }}
      transition={{ duration: 1.08, times: [0, 0.52, 0.62, 0.74, 0.88], ease: 'easeOut' }}
      style={{ transformOrigin: '115px 110px', transformBox: 'view-box' }}
    >
      <path
        d="M 156 168 Q 52 132 58 32"
        stroke="#F59E0B"
        strokeOpacity="0.26"
        strokeWidth="28"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M 156 168 Q 52 132 58 32"
        stroke="#F59E0B"
        strokeWidth="16"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M 148 160 Q 66 128 72 44"
        stroke="#10B981"
        strokeWidth="8"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M 140 154 Q 76 126 80 54" stroke="#FFFBEB" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      {/* Impact Burst Sparks */}
      <g stroke="#FDE047" strokeWidth="3.5" strokeLinecap="round">
        <line x1="78" y1="68" x2="42" y2="38" />
        <line x1="94" y1="54" x2="88" y2="16" />
        <line x1="66" y1="92" x2="24" y2="96" />
        <line x1="114" y1="74" x2="146" y2="44" />
      </g>
    </motion.g>
  </svg>
);

/**
 * Big Smoke Heavy Bat Swing Arc + Ground Shockwave + Red/Orange Impact Explosion
 * Timed directly to Big Smoke's Bat Slam at t=0.44
 */
const BigSmokeBatSwingVfx: React.FC<{ fxKey: string }> = ({ fxKey }) => (
  <svg
    key={`smoke-vfx-${fxKey}`}
    viewBox="0 0 240 210"
    className="pointer-events-none absolute inset-0 m-auto w-[180px] h-[175px] sm:w-[235px] sm:h-[210px] z-30 overflow-visible"
    aria-hidden="true"
  >
    {/* Wide Glowing Bat Swing Motion Arc (t=0.38..0.72) */}
    <motion.g
      initial={{ opacity: 0, scale: 0.6, rotate: -28 }}
      animate={{
        opacity: [0, 0, 1, 0.85, 0],
        scale: [0.6, 0.7, 1.15, 1.25, 1.32],
        rotate: [-28, -20, 12, 22, 28],
      }}
      transition={{ duration: 1.08, times: [0, 0.36, 0.46, 0.62, 0.78], ease: 'easeOut' }}
      style={{ transformOrigin: '95px 108px', transformBox: 'view-box' }}
    >
      <path
        d="M 46 28 Q 168 38 194 148"
        stroke="#EF4444"
        strokeOpacity="0.26"
        strokeWidth="34"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M 46 28 Q 168 38 194 148"
        stroke="#EF4444"
        strokeWidth="20"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M 56 38 Q 158 48 182 142"
        stroke="#F97316"
        strokeWidth="10"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M 66 46 Q 148 56 172 136" stroke="#FEF08A" strokeWidth="4" strokeLinecap="round" fill="none" />
      {/* Impact Star Flash */}
      <polygon
        points="162,76 172,102 204,96 180,118 196,148 164,132 142,154 148,122 118,112 148,104"
        fill="#FDE047"
        opacity="0.92"
      />
    </motion.g>

    {/* Ground Shockwave Ring expanding across asphalt at impact (t=0.44..0.90) */}
    <motion.g
      initial={{ opacity: 0, scaleX: 0.25, scaleY: 0.4 }}
      animate={{
        opacity: [0, 0, 0.95, 0.55, 0],
        scaleX: [0.25, 0.35, 1.15, 1.55, 1.85],
        scaleY: [0.4, 0.5, 1.05, 1.2, 1.25],
      }}
      transition={{ duration: 1.08, times: [0, 0.42, 0.5, 0.72, 0.94], ease: 'easeOut' }}
      style={{ transformOrigin: '140px 186px', transformBox: 'view-box' }}
    >
      <ellipse
        cx="140"
        cy="186"
        rx="74"
        ry="17"
        fill="none"
        stroke="#EF4444"
        strokeOpacity="0.28"
        strokeWidth="9"
      />
      <ellipse
        cx="140"
        cy="186"
        rx="68"
        ry="14"
        fill="rgba(239,68,68,0.18)"
        stroke="#F97316"
        strokeWidth="4.5"
      />
      <ellipse cx="140" cy="186" rx="44" ry="8" fill="none" stroke="#FDE047" strokeWidth="2.5" />
    </motion.g>
  </svg>
);

/**
 * Fighting-Game Camera Stage — Tight Centered Framing (max-w-4xl mx-auto)
 * Places CJ (Right, facing Left) and Big Smoke (Left, facing Right) close in authentic street-fighting range.
 */
export const BattleArenaStage: React.FC<BattleArenaStageProps> = React.memo(({
  cjState,
  smokeState,
  cjDominance,
  smokeDominance,
  attackEventKey,
  showCjComboVfx,
  showSmokeSlamVfx,
  cjDamagePopup,
  smokeDamagePopup,
  shakeMode,
}) => {
  // Subtle GPU camera impact punch synchronized with attack landing
  const cameraAnimate =
    shakeMode === 'heavy'
      ? {
          x: [0, 0, -9, 9, -7, 6, -3, 0],
          y: [0, 0, 5, -5, 4, -2, 0, 0],
          scale: [1, 1, 1.03, 1.015, 1, 1, 1, 1],
        }
      : shakeMode === 'light'
      ? {
          x: [0, 0, -6, 6, -4, 4, 0],
          y: [0, 0, 3, -3, 2, 0, 0],
          scale: [1, 1, 1.02, 1.01, 1, 1, 1],
        }
      : { x: 0, y: 0, scale: 1 };

  const cameraTransition =
    shakeMode === 'heavy'
      ? { duration: 0.95, times: [0, 0.38, 0.46, 0.54, 0.62, 0.72, 0.84, 1], ease: 'easeOut' as const }
      : shakeMode === 'light'
      ? { duration: 0.95, times: [0, 0.3, 0.38, 0.56, 0.66, 0.78, 1], ease: 'easeOut' as const }
      : { duration: 0.25 };

  return (
    <motion.div
      key={`cam-${shakeMode}-${attackEventKey}`}
      animate={cameraAnimate}
      transition={cameraTransition}
      className="relative flex-1 min-h-0 w-full rounded-xl overflow-hidden border border-[#28314d]/80 bg-[#080b14]"
    >
      {/* Grove Street Night Street Backdrop */}
      <GroveStreetNightBackdrop
        cjDominance={cjDominance}
        smokeDominance={smokeDominance}
      />

      {/* Tight Fighting-Game Camera Framing Container (Eliminates huge empty center void!) */}
      <div className="relative z-10 h-full w-full max-w-[680px] lg:max-w-[760px] mx-auto flex items-end justify-between px-1 sm:px-6 md:px-10 pb-1 sm:pb-2">
        {/* RIGHT IN RTL: CJ — Standards Champion (Facing LEFT toward Big Smoke) */}
        <div
          className={`relative w-[47%] max-w-[235px] h-[94%] flex items-end justify-center ${
            cjState === 'attack' ? 'z-20' : 'z-10'
          }`}
        >
          {cjDamagePopup && (
            <div
              key={cjDamagePopup.key}
              dir="ltr"
              className="absolute top-[22%] sm:top-[20%] left-1/2 z-40 pointer-events-none font-mono text-lg sm:text-2xl font-black text-[#EF4444] [text-shadow:0_3px_8px_rgba(0,0,0,0.95)] animate-float-damage whitespace-nowrap"
            >
              {cjDamagePopup.label}
            </div>
          )}

          {showSmokeSlamVfx && <BigSmokeBatSwingVfx fxKey={showSmokeSlamVfx} />}

          <CjFighterRig
            state={cjState}
            dominance={cjDominance}
            attackKey={attackEventKey}
          />
        </div>

        {/* LEFT IN RTL: Big Smoke — Chaos Boss (Facing RIGHT toward CJ, broader & heavier) */}
        <div
          className={`relative w-[50%] max-w-[265px] h-[98%] flex items-end justify-center ${
            smokeState === 'attack' ? 'z-20' : 'z-10'
          }`}
        >
          {smokeDamagePopup && (
            <div
              key={smokeDamagePopup.key}
              dir="ltr"
              className="absolute top-[22%] sm:top-[20%] left-1/2 z-40 pointer-events-none font-mono text-lg sm:text-2xl font-black text-[#10B981] [text-shadow:0_3px_8px_rgba(0,0,0,0.95)] animate-float-damage whitespace-nowrap"
            >
              {smokeDamagePopup.label}
            </div>
          )}

          {showCjComboVfx && <CjComboSmearVfx fxKey={showCjComboVfx} />}

          <BigSmokeFighterRig
            state={smokeState}
            dominance={smokeDominance}
            attackKey={attackEventKey}
          />
        </div>
      </div>
    </motion.div>
  );
});
