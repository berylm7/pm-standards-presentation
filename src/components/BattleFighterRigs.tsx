import React from 'react';
import { motion } from 'motion/react';

export type FighterPoseState = 'idle' | 'attack' | 'hit' | 'ko' | 'victory';

export interface FighterRigProps {
  state: FighterPoseState;
  dominance: number; // 0..1 leading strength
  attackKey?: string;
}

const ATTACK_DURATION = 1.08;
const HIT_DURATION = 1.08;

/**
 * Helper to lock SVG <motion.g> joint pivots strictly to exact viewBox coordinates
 * (prevents SVG fill-box pivot offset that causes floating/detached limbs).
 */
const jointPivot = (x: number, y: number): React.CSSProperties => ({
  transformOrigin: `${x}px ${y}px`,
  transformBox: 'view-box',
});

/**
 * ============================================================================
 * 1. CJ — ARTICULATED 2D STREET-FIGHTER VECTOR RIG (RIGHT SIDE, FACING LEFT)
 * ============================================================================
 * Separate <motion.g> joint hierarchy anchored via `transformBox: 'view-box'`:
 * - root (240x280, heels anchored at 120,256)
 *   - groundShadow (pure GPU x / scaleX / scaleY — zero SVG attribute errors)
 *   - backLeg (hip 138,166)
 *   - frontLeg (hip 106,166)
 *   - torso (pelvis 122,166 — white tank top, cel shading, belt)
 *     - backArm (shoulder 102,106) -> backForearm (elbow 88,134) -> jab fist
 *     - head (neck 122,90 — dynamic expressions: idle / attack / hit / ko / victory)
 *     - frontArm (shoulder 142,108) -> frontForearm (elbow 134,140) -> cross/uppercut fist
 */
export const CjFighterRig: React.FC<FighterRigProps> = ({
  state,
  dominance,
  attackKey = 'idle',
}) => {
  const isLeading = dominance > 0 && state !== 'ko';
  const effectiveDom = state === 'victory' ? 1 : dominance;
  const motionKey = state === 'attack' || state === 'hit' ? `${state}-${attackKey}` : state;

  // Root whole-body trajectory (pivoted at heels 120,256)
  const rootAnimate =
    state === 'attack'
      ? {
          x: [0, 10, -104, -118, -96, -30, 0],
          y: [0, 7, -6, 0, -12, -5, 0],
          rotate: [0, 4, -7, -3, -9, -2, 0],
        }
      : state === 'hit'
      ? {
          // Synchronized to Big Smoke's bat slam landing at t=0.45
          x: [0, 0, 34, 22, 7, 0],
          y: [0, 0, -5, 3, 0, 0],
          rotate: [0, 0, 12, 6, 2, 0],
        }
      : state === 'ko'
      ? {
          // Drops CJ's 90°-rotated body squarely onto the street asphalt directly over his shadow!
          x: [0, 8, 24, 28, 26],
          y: [0, 18, 62, 54, 58],
          rotate: [0, 20, 92, 84, 88],
        }
      : state === 'victory'
      ? {
          x: 0,
          y: [0, -8, 0, -5, 0],
          rotate: [0, -2, 0, 2, 0],
        }
      : {
          x: [0, -3, 0, 3, 0],
          y: [0, 3, 0, 1.5, 0],
          rotate: [0, -1.2, 0, 1.2, 0],
        };

  const rootTransition =
    state === 'attack'
      ? { duration: ATTACK_DURATION, times: [0, 0.14, 0.34, 0.48, 0.64, 0.84, 1], ease: 'easeInOut' as const }
      : state === 'hit'
      ? { duration: HIT_DURATION, times: [0, 0.42, 0.54, 0.72, 0.88, 1], ease: 'easeOut' as const }
      : state === 'ko'
      ? { duration: 0.82, times: [0, 0.22, 0.66, 0.82, 1], ease: 'easeOut' as const }
      : state === 'victory'
      ? { duration: 1.15, repeat: Infinity, ease: 'easeInOut' as const }
      : { duration: 1.55, repeat: Infinity, ease: 'easeInOut' as const };

  // Torso breathing, combat torque & hit recoil
  const torsoAnimate =
    state === 'attack'
      ? { rotate: [0, 8, -14, -6, -18, -3, 0], y: [0, 3, -2, 1, -3, 0, 0] }
      : state === 'hit'
      ? { rotate: [0, 0, 20, 10, 0], y: [0, 0, 2, 1, 0] }
      : state === 'ko'
      ? { rotate: [0, 4, 6, 3], y: [0, 2, 2, 1] }
      : state === 'victory'
      ? { rotate: [0, -3, 0, 3, 0], y: [0, -2, 0, -1, 0] }
      : { rotate: [-1.5, 2, -1.5], y: [0, 2, 0] };

  const headAnimate =
    state === 'attack'
      ? { rotate: [0, -4, -9, -5, -10, 0, 0] }
      : state === 'hit'
      ? { rotate: [0, 0, 28, 14, 0] }
      : state === 'ko'
      ? { rotate: [0, 10, 16, 12] }
      : state === 'victory'
      ? { rotate: [0, -5, 0, 4, 0] }
      : { rotate: [1.5, -2.2, 1.5] };

  // Back Arm (Lead jab arm — shoulder 102,106; elbow 88,134)
  // Default pose: upper arm down-left, forearm angled up-left in boxer guard.
  const backArmAnimate =
    state === 'attack'
      ? { rotate: [0, 12, 68, 18, -14, 0, 0] }
      : state === 'hit'
      ? { rotate: [0, 0, -38, -18, 0] }
      : state === 'ko'
      ? { rotate: [0, -26, -54, -48] }
      : state === 'victory'
      ? { rotate: [92, 104, 92] } // Lifts back elbow high up-left above shoulder!
      : { rotate: [-5, 6, -5] };

  const backForearmAnimate =
    state === 'attack'
      ? { rotate: [0, 10, -56, -12, 10, 0, 0] }
      : state === 'hit'
      ? { rotate: [0, 0, -18, -8, 0] }
      : state === 'ko'
      ? { rotate: [0, -12, -24, -20] }
      : state === 'victory'
      ? { rotate: [-62, -74, -62] } // Net angle ~-90°: back fist pumps straight UP above head!
      : { rotate: [4, -6, 4] };

  // Front Arm (Power cross/uppercut arm — shoulder 142,108; elbow 134,140)
  const frontArmAnimate =
    state === 'attack'
      ? { rotate: [0, -22, -28, -14, 82, 16, 0] }
      : state === 'hit'
      ? { rotate: [0, 0, -44, -20, 0] }
      : state === 'ko'
      ? { rotate: [0, -22, -56, -50] }
      : state === 'victory'
      ? { rotate: [-122, -134, -122] } // Swings front elbow high up-right above shoulder!
      : { rotate: [4, -7, 4] };

  const frontForearmAnimate =
    state === 'attack'
      ? { rotate: [0, -10, -8, 14, -74, -10, 0] }
      : state === 'hit'
      ? { rotate: [0, 0, -22, -10, 0] }
      : state === 'ko'
      ? { rotate: [0, -12, -26, -22] }
      : state === 'victory'
      ? { rotate: [-152, -164, -152] } // Net angle ~-78°: front fist pumps straight UP above head!
      : { rotate: [-5, 7, -5] };

  // Legs (fighting stance step, crouch, dash, KO buckle)
  const frontLegAnimate =
    state === 'attack'
      ? { rotate: [0, -10, 16, 10, 18, 5, 0] }
      : state === 'hit'
      ? { rotate: [0, 0, -12, -5, 0] }
      : state === 'ko'
      ? { rotate: [0, 18, 10, 12] }
      : state === 'victory'
      ? { rotate: [0, 4, 0, -3, 0] }
      : { rotate: [0, 2, 0, -1.5, 0] };

  const backLegAnimate =
    state === 'attack'
      ? { rotate: [0, 12, -18, -14, -20, -6, 0] }
      : state === 'hit'
      ? { rotate: [0, 0, 14, 6, 0] }
      : state === 'ko'
      ? { rotate: [0, -14, -6, -8] }
      : state === 'victory'
      ? { rotate: [0, -4, 0, 3, 0] }
      : { rotate: [0, -2, 0, 1.5, 0] };

  const limbTransition =
    state === 'attack'
      ? { duration: ATTACK_DURATION, times: [0, 0.14, 0.34, 0.48, 0.64, 0.84, 1], ease: 'easeInOut' as const }
      : state === 'hit'
      ? { duration: HIT_DURATION, times: [0, 0.42, 0.54, 0.76, 1], ease: 'easeOut' as const }
      : state === 'ko'
      ? { duration: 0.78, ease: 'easeOut' as const }
      : { duration: state === 'victory' ? 1.15 : 1.55, repeat: Infinity, ease: 'easeInOut' as const };

  return (
    <div className="relative w-full h-full flex items-end justify-center select-none pointer-events-none">
      {/* Grove Street Emerald Energy Sparks when CJ Leads or Wins */}
      {(isLeading || state === 'victory') && (
        <div className="pointer-events-none absolute inset-0 overflow-visible z-20">
          <span className="absolute bottom-[22%] right-[24%] w-2 h-2 rounded-full bg-[#34D399] shadow-[0_0_10px_#10B981] animate-ember-1" />
          <span className="absolute bottom-[36%] left-[22%] w-2 h-2 rounded-full bg-[#FBBF24] shadow-[0_0_10px_#F59E0B] animate-ember-2" />
          <span className="absolute bottom-[18%] left-[44%] w-1.5 h-1.5 rounded-full bg-[#A7F3D0] shadow-[0_0_8px_#34D399] animate-ember-3" />
        </div>
      )}

      <svg
        viewBox="0 0 240 280"
        className="w-full h-full max-w-[235px] overflow-visible"
        role="img"
        aria-label="CJ — بطل المعايير"
      >
        <defs>
          <linearGradient id="cjSkin" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9C6444" />
            <stop offset="55%" stopColor="#7A482D" />
            <stop offset="100%" stopColor="#562F1B" />
          </linearGradient>
          <linearGradient id="cjSkinDark" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7C4B30" />
            <stop offset="100%" stopColor="#4A2715" />
          </linearGradient>
          <linearGradient id="cjTank" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="65%" stopColor="#E2E8F0" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>
          <linearGradient id="cjJeans" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4B6A94" />
            <stop offset="55%" stopColor="#2F4668" />
            <stop offset="100%" stopColor="#1B2A42" />
          </linearGradient>
          <radialGradient id="cjAuraGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#10B981" stopOpacity={0.5 + effectiveDom * 0.35} />
            <stop offset="58%" stopColor="#34D399" stopOpacity={0.22 + effectiveDom * 0.2} />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Dynamic Ground Shadow (Pure GPU transform: x, scaleX, scaleY — zero SVG attribute errors!) */}
        <motion.g
          key={`cj-sh-${motionKey}`}
          animate={
            state === 'attack'
              ? { x: [0, 8, -104, -118, -96, -30, 0], scaleX: [1, 1.08, 0.85, 0.96, 0.82, 0.92, 1], scaleY: 1 }
              : state === 'hit'
              ? { x: [0, 0, 34, 22, 0], scaleX: [1, 1, 1.12, 1.05, 1], scaleY: 1 }
              : state === 'ko'
              ? { x: 26, scaleX: 1.75, scaleY: 1.1 }
              : { x: 0, scaleX: [1, 1.06, 1], scaleY: 1 }
          }
          transition={rootTransition}
          style={jointPivot(120, 258)}
        >
          <ellipse cx="120" cy="258" rx="52" ry="11" fill="#03050a" opacity={state === 'ko' ? 0.65 : 0.78} />
        </motion.g>

        {/* Grove Street Dominance Ground Energy Ring */}
        {(isLeading || state === 'victory') && (
          <motion.g
            animate={{ scale: [0.95, 1.08, 0.95], opacity: [0.65, 1, 0.65] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            style={jointPivot(120, 257)}
          >
            <ellipse
              cx="120"
              cy="257"
              rx="68"
              ry="15"
              fill="url(#cjAuraGrad)"
              stroke="#34D399"
              strokeWidth="1.8"
              strokeOpacity={0.6 + effectiveDom * 0.35}
            />
          </motion.g>
        )}

        {/* Foot Dash Dust Cloud on Attack / KO Impact */}
        {(state === 'attack' || state === 'ko') && (
          <motion.g
            key={`cj-dust-${motionKey}`}
            initial={{ opacity: 0, scale: 0.4, x: 0 }}
            animate={
              state === 'attack'
                ? { opacity: [0, 0.85, 0], scale: [0.4, 1.3, 1.7], x: [0, 26, 42] }
                : { opacity: [0, 0, 0.85, 0], scale: [0.4, 0.5, 1.5, 1.9], x: [20, 48, 86, 102] }
            }
            transition={{ duration: state === 'attack' ? 0.5 : 0.9, ease: 'easeOut' }}
            style={jointPivot(132, 254)}
          >
            <circle cx="136" cy="250" r="10" fill="#CBD5E1" opacity="0.55" />
            <circle cx="150" cy="246" r="14" fill="#94A3B8" opacity="0.4" />
            <circle cx="126" cy="254" r="7" fill="#E2E8F0" opacity="0.5" />
          </motion.g>
        )}

        {/* ARTICULATED CJ RIG ROOT (Pivoted at heels 120,256!) */}
        <motion.g
          key={`cj-root-${motionKey}`}
          animate={rootAnimate}
          transition={rootTransition}
          style={{
            ...jointPivot(120, 256),
            filter:
              state === 'ko'
                ? 'grayscale(0.75) brightness(0.78)'
                : isLeading || state === 'victory'
                ? `drop-shadow(0 0 ${8 + Math.round(effectiveDom * 10)}px rgba(16,185,129,0.55))`
                : 'drop-shadow(0 6px 10px rgba(0,0,0,0.65))',
          }}
        >
          {/* BACK LEG (Hip 138,166) */}
          <motion.g
            animate={backLegAnimate}
            transition={limbTransition}
            style={jointPivot(138, 166)}
          >
            <path
              d="M 126 164 L 152 164 L 160 212 L 154 248 L 130 248 L 132 212 Z"
              fill="url(#cjJeans)"
              stroke="#0F172A"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path d="M 136 178 L 146 212 L 142 242" stroke="#6488B8" strokeWidth="2" opacity="0.45" fill="none" />
            <path
              d="M 128 244 L 156 244 L 161 255 Q 162 260 154 260 L 118 260 Q 112 260 116 252 Z"
              fill="#1E293B"
              stroke="#090D16"
              strokeWidth="2.2"
            />
            <path d="M 115 256 L 160 256" stroke="#F8FAFC" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M 136 248 L 146 248" stroke="#94A3B8" strokeWidth="1.6" />
          </motion.g>

          {/* FRONT LEG (Hip 106,166) */}
          <motion.g
            animate={frontLegAnimate}
            transition={limbTransition}
            style={jointPivot(106, 166)}
          >
            <path
              d="M 96 164 L 126 164 L 112 210 L 114 248 L 88 248 L 86 208 Z"
              fill="url(#cjJeans)"
              stroke="#0F172A"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path d="M 96 184 L 93 210 L 96 242" stroke="#6488B8" strokeWidth="2.2" opacity="0.5" fill="none" />
            <path
              d="M 86 244 L 114 244 L 116 256 Q 116 260 108 260 L 72 260 Q 66 259 71 251 Z"
              fill="#1E293B"
              stroke="#090D16"
              strokeWidth="2.2"
            />
            <path d="M 70 256 L 115 256" stroke="#F8FAFC" strokeWidth="3.2" strokeLinecap="round" />
            <path d="M 84 248 L 95 248" stroke="#94A3B8" strokeWidth="1.6" />
          </motion.g>

          {/* TORSO (Pelvis 122,166 — houses backArm, head, frontArm) */}
          <motion.g
            animate={torsoAnimate}
            transition={limbTransition}
            style={jointPivot(122, 166)}
          >
            {/* BACK ARM (Shoulder 102,106 -> Elbow 88,134) */}
            <motion.g
              animate={backArmAnimate}
              transition={limbTransition}
              style={jointPivot(102, 106)}
            >
              <path
                d="M 94 102 Q 86 118 82 136 L 98 138 Q 106 120 110 106 Z"
                fill="url(#cjSkinDark)"
                stroke="#29140A"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              {/* Round elbow cap so joint stays 100% seamless at any angle */}
              <circle cx="88" cy="134" r="8" fill="url(#cjSkinDark)" />
              <motion.g
                animate={backForearmAnimate}
                transition={limbTransition}
                style={jointPivot(88, 134)}
              >
                <path
                  d="M 82 132 L 66 106 L 80 100 L 96 130 Z"
                  fill="url(#cjSkin)"
                  stroke="#29140A"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <g>
                  {(isLeading || state === 'victory') && (
                    <circle cx="69" cy="100" r="15" fill="#10B981" opacity="0.38" />
                  )}
                  <rect
                    x="57"
                    y="90"
                    width="22"
                    height="19"
                    rx="7"
                    fill="url(#cjSkin)"
                    stroke="#29140A"
                    strokeWidth="2.2"
                  />
                  <path d="M 63 96 L 74 96 M 63 102 L 73 102" stroke="#3B1D0E" strokeWidth="1.6" strokeLinecap="round" />
                </g>
              </motion.g>
            </motion.g>

            {/* WHITE ATHLETIC TANK TOP + BELT */}
            <path
              d="M 98 98 Q 122 92 146 100 L 152 164 L 96 164 Z"
              fill="url(#cjTank)"
              stroke="#0F172A"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d="M 107 97 Q 120 115 135 98"
              fill="url(#cjSkin)"
              stroke="#0F172A"
              strokeWidth="2"
            />
            <path d="M 110 124 Q 122 130 138 122" stroke="#CBD5E1" strokeWidth="2.2" fill="none" />
            <path d="M 134 106 L 142 158 L 150 158 L 144 104 Z" fill="#94A3B8" opacity="0.35" />
            <rect x="96" y="156" width="56" height="6" rx="2" fill="#E2E8F0" stroke="#0F172A" strokeWidth="1.6" />
            <rect x="95" y="161" width="58" height="9" rx="2.5" fill="#451A03" stroke="#0F172A" strokeWidth="2" />
            <rect x="108" y="161.5" width="12" height="8" rx="1.5" fill="#CBD5E1" stroke="#334155" strokeWidth="1.6" />

            {/* HEAD (Neck Pivot 122,90) */}
            <motion.g
              animate={headAnimate}
              transition={limbTransition}
              style={jointPivot(122, 90)}
            >
              <rect x="114" y="84" width="18" height="16" rx="5" fill="url(#cjSkinDark)" stroke="#29140A" strokeWidth="2" />
              <path
                d="M 103 62 Q 103 44 123 44 Q 142 45 142 64 Q 142 82 128 89 Q 112 92 105 81 Q 102 74 103 62 Z"
                fill="url(#cjSkin)"
                stroke="#29140A"
                strokeWidth="2.4"
              />
              <path
                d="M 105 58 Q 105 42 124 42 Q 143 43 143 60 Q 140 53 132 54 Q 124 51 112 54 Z"
                fill="#181210"
                stroke="#090707"
                strokeWidth="1.8"
              />
              <ellipse cx="141" cy="68" rx="4.5" ry="6.5" fill="url(#cjSkin)" stroke="#29140A" strokeWidth="2" />

              {/* DYNAMIC FACIAL EXPRESSIONS */}
              {state === 'ko' ? (
                <g stroke="#111827" strokeWidth="2.4" strokeLinecap="round">
                  <path d="M 108 63 L 114 69 M 114 63 L 108 69" />
                  <path d="M 121 63 L 127 69 M 127 63 L 121 69" />
                  <ellipse cx="115" cy="80" rx="5" ry="3.5" fill="#3B0D0C" stroke="#111827" strokeWidth="1.6" />
                </g>
              ) : state === 'hit' ? (
                <g>
                  <path d="M 108 62 L 114 66 L 108 70" stroke="#111827" strokeWidth="2.3" fill="none" strokeLinecap="round" />
                  <path d="M 127 62 L 121 66 L 127 70" stroke="#111827" strokeWidth="2.3" fill="none" strokeLinecap="round" />
                  <rect x="109" y="76" width="13" height="6" rx="2" fill="#FFFFFF" stroke="#29140A" strokeWidth="1.8" />
                </g>
              ) : state === 'attack' ? (
                <g>
                  <path d="M 106 59 L 116 63 M 129 60 L 120 63" stroke="#111827" strokeWidth="2.6" strokeLinecap="round" />
                  <circle cx="111" cy="66" r="2.4" fill="#090707" />
                  <circle cx="123" cy="66" r="2.4" fill="#090707" />
                  <path d="M 108 76 Q 115 84 123 76 Z" fill="#450A0A" stroke="#111827" strokeWidth="1.8" />
                  <path d="M 110 77 L 121 77" stroke="#FFFFFF" strokeWidth="2" />
                </g>
              ) : state === 'victory' ? (
                <g>
                  <path d="M 106 60 Q 111 58 115 60 M 120 60 Q 125 58 129 60" stroke="#111827" strokeWidth="2.2" fill="none" strokeLinecap="round" />
                  <circle cx="111" cy="66" r="2.3" fill="#090707" />
                  <circle cx="124" cy="66" r="2.3" fill="#090707" />
                  <path d="M 108 76 Q 116 84 125 76 Z" fill="#FFFFFF" stroke="#29140A" strokeWidth="1.8" />
                </g>
              ) : (
                <g>
                  <path d="M 106 61 L 115 62.5 M 120 62.5 L 129 61" stroke="#111827" strokeWidth="2.3" strokeLinecap="round" />
                  <circle cx="111" cy="66.5" r="2.3" fill="#090707" />
                  <circle cx="123" cy="66.5" r="2.3" fill="#090707" />
                  <path d="M 110 78 Q 116 79 122 77" stroke="#29140A" strokeWidth="2.2" fill="none" strokeLinecap="round" />
                </g>
              )}
            </motion.g>

            {/* FRONT ARM (Shoulder 142,108 -> Elbow 134,140) */}
            <motion.g
              animate={frontArmAnimate}
              transition={limbTransition}
              style={jointPivot(142, 108)}
            >
              <path
                d="M 136 102 Q 152 104 156 122 L 146 144 L 128 140 L 134 114 Z"
                fill="url(#cjSkin)"
                stroke="#29140A"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              {/* Round shoulder & elbow caps for seamless rotation */}
              <circle cx="134" cy="140" r="8.5" fill="url(#cjSkin)" />
              <motion.g
                animate={frontForearmAnimate}
                transition={limbTransition}
                style={jointPivot(134, 140)}
              >
                <path
                  d="M 130 134 L 96 118 L 92 132 L 128 148 Z"
                  fill="url(#cjSkin)"
                  stroke="#29140A"
                  strokeWidth="2.3"
                  strokeLinejoin="round"
                />
                <g>
                  {(isLeading || state === 'victory') && (
                    <circle cx="92" cy="122" r="16" fill="#10B981" opacity="0.42" />
                  )}
                  <rect
                    x="78"
                    y="112"
                    width="24"
                    height="21"
                    rx="7.5"
                    fill="url(#cjSkin)"
                    stroke="#29140A"
                    strokeWidth="2.3"
                  />
                  <path d="M 84 119 L 97 119 M 84 125 L 96 125" stroke="#3B1D0E" strokeWidth="1.7" strokeLinecap="round" />
                </g>
              </motion.g>
            </motion.g>
          </motion.g>

          {/* Hit Flash Overlay */}
          {state === 'hit' && (
            <motion.ellipse
              key={`cj-flash-${motionKey}`}
              cx="118"
              cy="128"
              rx="52"
              ry="76"
              fill="#FEF2F2"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0, 0.78, 0.15, 0] }}
              transition={{ duration: HIT_DURATION, times: [0, 0.42, 0.5, 0.68, 1] }}
              style={{ mixBlendMode: 'screen' }}
            />
          )}
        </motion.g>
      </svg>
    </div>
  );
};

/**
 * ============================================================================
 * 2. BIG SMOKE — ARTICULATED 2D BOSS VECTOR RIG (LEFT SIDE, FACING RIGHT)
 * ============================================================================
 * Separate <motion.g> joint hierarchy anchored via `transformBox: 'view-box'`:
 * - root (260x290, boots anchored at 126,264)
 *   - groundShadow (pure GPU x / scaleX / scaleY)
 *   - backLeg (hip 102,178)
 *   - frontLeg (hip 142,178)
 *   - torso (pelvis 124,178 — broad Grove Street green button-up shirt)
 *     - backArm (shoulder 158,108)
 *     - head (neck 126,86 — bowler hat, black glasses, goatee, dynamic expressions)
 *     - frontArm (shoulder 92,108) -> frontForearm (elbow 88,144) -> weapon (Baseball Bat @ 142,150)
 */
export const BigSmokeFighterRig: React.FC<FighterRigProps> = ({
  state,
  dominance,
  attackKey = 'idle',
}) => {
  const isDominating = dominance > 0 && state !== 'ko';
  const effectiveDom = state === 'victory' ? 1 : dominance;
  const dominanceScale = state === 'ko' ? 0.96 : 1 + effectiveDom * 0.07;
  const motionKey = state === 'attack' || state === 'hit' ? `${state}-${attackKey}` : state;

  // Root whole-body trajectory (pivoted at boots 126,264)
  const rootAnimate =
    state === 'attack'
      ? {
          x: [0, -14, 98, 114, 92, 34, 0],
          y: [0, 5, -5, 4, 2, 0, 0],
          rotate: [0, -5, 4, 8, 4, 1, 0],
        }
      : state === 'hit'
      ? {
          // Double-hit recoil synced to CJ's Jab (t=0.35) + Uppercut/Cross (t=0.62)
          x: [0, 0, -16, -7, -36, -18, 0],
          y: [0, 0, -3, 1, -7, 2, 0],
          rotate: [0, 0, -7, -3, -13, -6, 0],
        }
      : state === 'ko'
      ? {
          // Drops Big Smoke's heavy 90°-rotated body squarely onto the asphalt & shadow!
          x: [0, -8, -24, -28, -26],
          y: [0, 20, 68, 60, 64],
          rotate: [0, -20, -92, -84, -88],
        }
      : state === 'victory'
      ? {
          x: 0,
          y: [0, -6, 0, -3, 0],
          rotate: [0, 2, 0, -2, 0],
        }
      : {
          x: [0, 2.5, 0, -2.5, 0],
          y: [0, 3, 0, 1.5, 0],
          rotate: [0, 1, 0, -1, 0],
        };

  const rootTransition =
    state === 'attack'
      ? { duration: ATTACK_DURATION, times: [0, 0.24, 0.42, 0.5, 0.66, 0.85, 1], ease: 'easeInOut' as const }
      : state === 'hit'
      ? { duration: HIT_DURATION, times: [0, 0.31, 0.4, 0.54, 0.66, 0.82, 1], ease: 'easeOut' as const }
      : state === 'ko'
      ? { duration: 0.86, times: [0, 0.24, 0.68, 0.84, 1], ease: 'easeOut' as const }
      : state === 'victory'
      ? { duration: 1.3, repeat: Infinity, ease: 'easeInOut' as const }
      : { duration: 2.0, repeat: Infinity, ease: 'easeInOut' as const };

  const torsoAnimate =
    state === 'attack'
      ? { rotate: [0, -16, -20, 18, 12, 4, 0], y: [0, 3, -2, 5, 2, 0, 0] }
      : state === 'hit'
      ? { rotate: [0, 0, -10, -4, -20, -8, 0], y: [0, 0, 2, 0, 3, 1, 0] }
      : state === 'ko'
      ? { rotate: [0, -4, -6, -3], y: [0, 2, 2, 1] }
      : state === 'victory'
      ? { rotate: [0, 3, 0, -3, 0], y: [0, -2, 0, -1, 0] }
      : { rotate: [1.4, -2, 1.4], y: [0, 2.8, 0] };

  const headAnimate =
    state === 'attack'
      ? { rotate: [0, -8, -6, 10, 5, 0, 0] }
      : state === 'hit'
      ? { rotate: [0, 0, -16, -7, -26, -12, 0] }
      : state === 'ko'
      ? { rotate: [0, -12, -18, -14] }
      : state === 'victory'
      ? { rotate: [0, 4, 0, -3, 0] }
      : { rotate: [-1.4, 1.8, -1.4] };

  // Front Arm (Shoulder 92,108) -> Front Forearm (Elbow 88,144) -> Baseball Bat (Grip 142,150)
  // With `transformBox: 'view-box'`, sleeve -> elbow -> forearm -> hand -> bat stay 100% locked together!
  const frontArmAnimate =
    state === 'attack'
      ? { rotate: [0, -46, -64, 42, 26, 8, 0] }
      : state === 'hit'
      ? { rotate: [0, 0, 18, 8, 36, 16, 0] }
      : state === 'ko'
      ? { rotate: [0, 24, 52, 46] }
      : state === 'victory'
      ? { rotate: [-126, -138, -126] } // Lifts upper arm high UP-RIGHT above shoulder!
      : { rotate: [-4, 6, -4] };

  const frontForearmAnimate =
    state === 'attack'
      ? { rotate: [0, -24, -30, 34, 18, 4, 0] }
      : state === 'hit'
      ? { rotate: [0, 0, 12, 4, 22, 10, 0] }
      : state === 'ko'
      ? { rotate: [0, 12, 26, 20] }
      : state === 'victory'
      ? { rotate: [54, 64, 54] } // Net forearm ~-69°: lifts clenched hand high above hat!
      : { rotate: [3, -8, 3] };

  const batWeaponAnimate =
    state === 'attack'
      ? { rotate: [0, -30, -46, 78, 46, 10, 0] }
      : state === 'hit'
      ? { rotate: [0, 0, -12, -4, -22, -8, 0] }
      : state === 'ko'
      ? { rotate: [0, 18, 38, 32] }
      : state === 'victory'
      ? { rotate: [66, 76, 66] } // Net bat ~-72°: hoists baseball bat high above his head!
      : { rotate: [-7, 11, -3, 12, -7] };

  const backArmAnimate =
    state === 'attack'
      ? { rotate: [0, -28, -42, 36, 20, 6, 0] }
      : state === 'hit'
      ? { rotate: [0, 0, 16, 6, 34, 14, 0] }
      : state === 'ko'
      ? { rotate: [0, 26, 54, 48] }
      : state === 'victory'
      ? { rotate: [-16, -24, -16] }
      : { rotate: [3, -5, 3] };

  const frontLegAnimate =
    state === 'attack'
      ? { rotate: [0, 10, -16, -12, -8, -3, 0] }
      : state === 'hit'
      ? { rotate: [0, 0, 8, 4, 14, 6, 0] }
      : state === 'ko'
      ? { rotate: [0, -14, -8, -10] }
      : { rotate: [0, -2, 0, 1.5, 0] };

  const backLegAnimate =
    state === 'attack'
      ? { rotate: [0, -10, 18, 14, 10, 3, 0] }
      : state === 'hit'
      ? { rotate: [0, 0, -8, -4, -14, -6, 0] }
      : state === 'ko'
      ? { rotate: [0, 14, 6, 8] }
      : { rotate: [0, 2, 0, -1.5, 0] };

  const limbTransition =
    state === 'attack'
      ? { duration: ATTACK_DURATION, times: [0, 0.24, 0.42, 0.5, 0.66, 0.85, 1], ease: 'easeInOut' as const }
      : state === 'hit'
      ? { duration: HIT_DURATION, times: [0, 0.31, 0.4, 0.54, 0.66, 0.82, 1], ease: 'easeOut' as const }
      : state === 'ko'
      ? { duration: 0.82, ease: 'easeOut' as const }
      : { duration: state === 'victory' ? 1.3 : 2.0, repeat: Infinity, ease: 'easeInOut' as const };

  return (
    <div
      className="relative w-full h-full flex items-end justify-center select-none pointer-events-none transition-transform duration-500 ease-out origin-bottom"
      style={{ transform: `scale(${dominanceScale})` }}
    >
      {(isDominating || state === 'victory') && (
        <div className="pointer-events-none absolute inset-0 overflow-visible z-20">
          <span className="absolute bottom-[26%] left-[22%] w-2 h-2 rounded-full bg-[#EF4444] shadow-[0_0_10px_#EF4444] animate-ember-1" />
          <span className="absolute bottom-[40%] right-[24%] w-2 h-2 rounded-full bg-[#F97316] shadow-[0_0_10px_#F97316] animate-ember-2" />
          <span className="absolute bottom-[20%] right-[45%] w-1.5 h-1.5 rounded-full bg-[#FCA5A5] shadow-[0_0_8px_#EF4444] animate-ember-3" />
        </div>
      )}

      <svg
        viewBox="0 0 260 290"
        className="w-full h-full max-w-[265px] overflow-visible"
        role="img"
        aria-label="Big Smoke — زعيم الفوضى"
      >
        <defs>
          <linearGradient id="smokeSkin" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8C583B" />
            <stop offset="60%" stopColor="#693C24" />
            <stop offset="100%" stopColor="#462514" />
          </linearGradient>
          <linearGradient id="smokeShirt" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="#2F8546" />
            <stop offset="55%" stopColor="#1E5F30" />
            <stop offset="100%" stopColor="#123C1E" />
          </linearGradient>
          <linearGradient id="smokeJeans" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4F5E78" />
            <stop offset="55%" stopColor="#333E54" />
            <stop offset="100%" stopColor="#1C2333" />
          </linearGradient>
          <linearGradient id="smokeBat" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FEF3C7" />
            <stop offset="55%" stopColor="#E5C089" />
            <stop offset="100%" stopColor="#B8874B" />
          </linearGradient>
          <radialGradient id="smokeAuraGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#EF4444" stopOpacity={0.55 + effectiveDom * 0.35} />
            <stop offset="58%" stopColor="#991B1B" stopOpacity={0.28 + effectiveDom * 0.22} />
            <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Wider Heavy Ground Shadow (Pure GPU transform — zero SVG attribute errors!) */}
        <motion.g
          key={`sm-sh-${motionKey}`}
          animate={
            state === 'attack'
              ? { x: [0, -14, 98, 114, 92, 34, 0], scaleX: [1, 1.06, 0.9, 1.1, 1, 1, 1], scaleY: 1 }
              : state === 'hit'
              ? { x: [0, 0, -16, -7, -36, -18, 0], scaleX: [1, 1, 1.06, 1, 1.12, 1.04, 1], scaleY: 1 }
              : state === 'ko'
              ? { x: -26, scaleX: 1.65, scaleY: 1.1 }
              : { x: 0, scaleX: [1, 1.06, 1], scaleY: 1 }
          }
          transition={rootTransition}
          style={jointPivot(126, 266)}
        >
          <ellipse cx="126" cy="266" rx="68" ry="13" fill="#03050a" opacity={state === 'ko' ? 0.65 : 0.84} />
        </motion.g>

        {/* Dark Crimson Boss Dominance Ground Aura */}
        {(isDominating || state === 'victory') && (
          <motion.g
            animate={{ scale: [0.95, 1.09, 0.95], opacity: [0.65, 1, 0.65] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            style={jointPivot(126, 265)}
          >
            <ellipse
              cx="126"
              cy="265"
              rx="84"
              ry="18"
              fill="url(#smokeAuraGrad)"
              stroke="#EF4444"
              strokeWidth="2"
              strokeOpacity={0.6 + effectiveDom * 0.35}
            />
          </motion.g>
        )}

        {/* Heavy Foot Stomp / KO Collapse Dust Cloud */}
        {(state === 'attack' || state === 'ko') && (
          <motion.g
            key={`sm-dust-${motionKey}`}
            initial={{ opacity: 0, scale: 0.4, x: 0 }}
            animate={
              state === 'attack'
                ? { opacity: [0, 0, 0.9, 0], scale: [0.5, 0.6, 1.5, 2], x: [0, 0, -26, -42] }
                : { opacity: [0, 0, 0.9, 0], scale: [0.4, 0.5, 1.6, 2.1], x: [-20, -48, -86, -104] }
            }
            transition={{ duration: state === 'attack' ? 0.85 : 0.95, ease: 'easeOut' }}
            style={jointPivot(112, 262)}
          >
            <circle cx="106" cy="258" r="12" fill="#CBD5E1" opacity="0.5" />
            <circle cx="90" cy="253" r="16" fill="#94A3B8" opacity="0.4" />
            <circle cx="122" cy="262" r="9" fill="#E2E8F0" opacity="0.45" />
          </motion.g>
        )}

        {/* ARTICULATED BIG SMOKE RIG ROOT (Pivoted at boots 126,264!) */}
        <motion.g
          key={`sm-root-${motionKey}`}
          animate={rootAnimate}
          transition={rootTransition}
          style={{
            ...jointPivot(126, 264),
            filter:
              state === 'ko'
                ? 'grayscale(0.75) brightness(0.78)'
                : isDominating || state === 'victory'
                ? `drop-shadow(0 0 ${10 + Math.round(effectiveDom * 12)}px rgba(239,68,68,0.62))`
                : 'drop-shadow(0 8px 12px rgba(0,0,0,0.72))',
          }}
        >
          {/* BACK LEG (Hip 102,178) */}
          <motion.g
            animate={backLegAnimate}
            transition={limbTransition}
            style={jointPivot(102, 178)}
          >
            <path
              d="M 80 174 L 122 174 L 116 222 L 116 254 L 80 254 L 74 218 Z"
              fill="url(#smokeJeans)"
              stroke="#0F172A"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path d="M 92 192 L 90 246" stroke="#64748B" strokeWidth="2.2" opacity="0.4" />
            <path
              d="M 78 250 L 116 250 L 128 261 Q 130 267 120 267 L 78 267 Q 72 266 75 258 Z"
              fill="#1E242E"
              stroke="#090D16"
              strokeWidth="2.4"
            />
            <path d="M 76 263 L 126 263" stroke="#475569" strokeWidth="2.4" strokeLinecap="round" />
          </motion.g>

          {/* FRONT LEG (Hip 142,178) */}
          <motion.g
            animate={frontLegAnimate}
            transition={limbTransition}
            style={jointPivot(142, 178)}
          >
            <path
              d="M 122 174 L 166 174 L 176 220 L 166 254 L 130 254 L 134 218 Z"
              fill="url(#smokeJeans)"
              stroke="#0F172A"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path d="M 152 190 L 158 220 L 152 246" stroke="#64748B" strokeWidth="2.4" opacity="0.48" fill="none" />
            <path
              d="M 128 250 L 166 250 L 184 260 Q 186 267 174 267 L 130 267 Q 124 266 126 258 Z"
              fill="#1E242E"
              stroke="#090D16"
              strokeWidth="2.4"
            />
            <path d="M 128 263 L 182 263" stroke="#475569" strokeWidth="2.4" strokeLinecap="round" />
          </motion.g>

          {/* TORSO (Pelvis 124,178) */}
          <motion.g
            animate={torsoAnimate}
            transition={limbTransition}
            style={jointPivot(124, 178)}
          >
            {/* BACK ARM (Shoulder 158,108) */}
            <motion.g
              animate={backArmAnimate}
              transition={limbTransition}
              style={jointPivot(158, 108)}
            >
              <path
                d="M 148 100 L 176 112 L 170 134 L 146 126 Z"
                fill="#164B25"
                stroke="#0B2412"
                strokeWidth="2.3"
                strokeLinejoin="round"
              />
              <path d="M 148 124 L 170 132 L 167 139 L 146 131 Z" fill="#F1F5F9" stroke="#0F172A" strokeWidth="1.8" />
              <path
                d="M 152 132 L 174 146 L 164 158 L 142 142 Z"
                fill="url(#smokeSkin)"
                stroke="#29140A"
                strokeWidth="2.2"
              />
              <circle cx="171" cy="151" r="10.5" fill="url(#smokeSkin)" stroke="#29140A" strokeWidth="2.2" />
            </motion.g>

            {/* BROAD GREEN BUTTON-UP SHIRT */}
            <path
              d="M 86 98 Q 126 88 164 102 Q 178 142 174 182 Q 126 192 76 180 Q 74 140 86 98 Z"
              fill="url(#smokeShirt)"
              stroke="#0B2412"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path d="M 110 92 L 128 104 L 144 93" fill="#236F38" stroke="#0B2412" strokeWidth="2.2" strokeLinejoin="round" />
            <line x1="138" y1="102" x2="142" y2="184" stroke="#0E3319" strokeWidth="2.4" />
            <circle cx="139" cy="118" r="2.2" fill="#0B2412" />
            <circle cx="140" cy="136" r="2.2" fill="#0B2412" />
            <circle cx="141" cy="154" r="2.2" fill="#0B2412" />
            <circle cx="141.5" cy="172" r="2.2" fill="#0B2412" />
            <path
              d="M 96 118 Q 112 146 98 174"
              stroke="#4ADE80"
              strokeOpacity="0.22"
              strokeWidth="6"
              strokeLinecap="round"
              fill="none"
            />
            <rect x="102" y="122" width="20" height="18" rx="3" fill="#184F27" stroke="#0E3319" strokeWidth="1.6" />

            {/* HEAD (Neck Pivot 126,86) */}
            <motion.g
              animate={headAnimate}
              transition={limbTransition}
              style={jointPivot(126, 86)}
            >
              <rect x="112" y="78" width="28" height="18" rx="6" fill="#59321D" stroke="#29140A" strokeWidth="2.2" />
              <path
                d="M 102 60 Q 102 40 128 40 Q 152 42 152 64 Q 152 86 132 90 Q 108 90 102 74 Z"
                fill="url(#smokeSkin)"
                stroke="#29140A"
                strokeWidth="2.5"
              />
              <ellipse cx="101" cy="66" rx="5" ry="7" fill="url(#smokeSkin)" stroke="#29140A" strokeWidth="2" />

              {/* Iconic Black Bowler / Trilby Hat */}
              <g transform={state === 'ko' ? 'rotate(-16 126 42) translate(-4 -3)' : undefined}>
                <path
                  d="M 98 46 Q 104 20 128 20 Q 150 20 154 46 Z"
                  fill="#18181B"
                  stroke="#09090B"
                  strokeWidth="2.4"
                />
                <path d="M 102 42 Q 126 38 152 42" stroke="#3F3F46" strokeWidth="3.2" fill="none" />
                <path
                  d="M 90 48 Q 126 40 162 49 Q 160 54 126 51 Q 92 52 90 48 Z"
                  fill="#09090B"
                  stroke="#27272A"
                  strokeWidth="1.6"
                />
              </g>

              {/* Goatee & Mustache */}
              <path
                d="M 122 76 Q 134 72 145 76 Q 146 88 134 89 Q 122 88 122 76 Z"
                fill="#14100E"
                opacity="0.92"
              />

              {/* Black Rectangular Glasses + Expressions */}
              <g transform={state === 'hit' || state === 'ko' ? 'rotate(-8 134 62)' : undefined}>
                <line x1="102" y1="62" x2="117" y2="61" stroke="#09090B" strokeWidth="2.6" />
                <rect x="117" y="55" width="15" height="12" rx="2.5" fill="#111827" fillOpacity="0.82" stroke="#09090B" strokeWidth="2.6" />
                <rect x="135" y="55" width="15" height="12" rx="2.5" fill="#111827" fillOpacity="0.82" stroke="#09090B" strokeWidth="2.6" />
                <line x1="132" y1="60" x2="135" y2="60" stroke="#09090B" strokeWidth="2.6" />
                {state === 'ko' ? (
                  <g stroke="#F8FAFC" strokeWidth="2" strokeLinecap="round">
                    <path d="M 121 58 L 128 64 M 128 58 L 121 64" />
                    <path d="M 139 58 L 146 64 M 146 58 L 139 64" />
                  </g>
                ) : (
                  <>
                    <path d="M 120 58 L 125 64" stroke="#FFFFFF" strokeWidth="1.6" opacity="0.45" />
                    <path d="M 138 58 L 143 64" stroke="#FFFFFF" strokeWidth="1.6" opacity="0.45" />
                    {(isDominating || state === 'attack') && (
                      <>
                        <circle cx="125" cy="61" r="2.2" fill="#EF4444" />
                        <circle cx="143" cy="61" r="2.2" fill="#EF4444" />
                      </>
                    )}
                  </>
                )}
              </g>

              {state === 'attack' ? (
                <path d="M 127 79 Q 135 86 143 79 Z" fill="#7F1D1D" stroke="#09090B" strokeWidth="1.6" />
              ) : state === 'hit' ? (
                <rect x="128" y="78" width="12" height="5" rx="2" fill="#F8FAFC" stroke="#111827" strokeWidth="1.5" />
              ) : state === 'victory' ? (
                <path d="M 126 78 Q 135 85 144 77 Z" fill="#FFFFFF" stroke="#111827" strokeWidth="1.6" />
              ) : (
                <path d="M 128 80 Q 135 78 142 80" stroke="#57311E" strokeWidth="2" fill="none" strokeLinecap="round" />
              )}
            </motion.g>

            {/* FRONT ARM + BASEBALL BAT WEAPON (Shoulder 92,108 -> Elbow 88,144 -> Grip 142,150) */}
            <motion.g
              animate={frontArmAnimate}
              transition={limbTransition}
              style={jointPivot(92, 108)}
            >
              <path
                d="M 80 100 Q 98 96 106 116 L 100 142 L 74 136 Q 72 114 80 100 Z"
                fill="url(#smokeShirt)"
                stroke="#0B2412"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <path d="M 74 134 L 100 140 L 97 148 L 72 142 Z" fill="#F8FAFC" stroke="#0F172A" strokeWidth="2" />
              {/* Round elbow joint cap */}
              <circle cx="88" cy="144" r="9.5" fill="url(#smokeSkin)" />

              {/* FRONT FOREARM (Elbow 88,144) */}
              <motion.g
                animate={frontForearmAnimate}
                transition={limbTransition}
                style={jointPivot(88, 144)}
              >
                <path
                  d="M 82 138 L 138 143 L 136 159 L 80 155 Z"
                  fill="url(#smokeSkin)"
                  stroke="#29140A"
                  strokeWidth="2.4"
                  strokeLinejoin="round"
                />

                {/* BASEBALL BAT WEAPON (Hand grip pivot at 142,150) */}
                <motion.g
                  animate={batWeaponAnimate}
                  transition={limbTransition}
                  style={jointPivot(142, 150)}
                >
                  {(isDominating || state === 'attack' || state === 'victory') && (
                    <path
                      d="M 146 144 L 180 42 L 198 48 L 154 148 Z"
                      fill="#EF4444"
                      opacity={state === 'attack' ? 0.55 : 0.32 + effectiveDom * 0.28}
                      style={{ filter: 'blur(6px)' }}
                    />
                  )}
                  <path
                    d="M 136 164 L 148 138 L 178 46 Q 186 38 195 45 Q 200 52 192 62 L 154 146 L 144 168 Q 138 170 136 164 Z"
                    fill="url(#smokeBat)"
                    stroke="#451A03"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                  />
                  <path d="M 139 158 L 149 138" stroke="#1E293B" strokeWidth="6.5" strokeLinecap="round" />
                  <path d="M 164 102 L 184 52" stroke="#FFFBEB" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
                </motion.g>

                {/* Heavy Clenched Front Hand wrapping the bat handle */}
                <rect
                  x="130"
                  y="139"
                  width="22"
                  height="21"
                  rx="8"
                  fill="url(#smokeSkin)"
                  stroke="#29140A"
                  strokeWidth="2.4"
                />
                <path d="M 136 146 L 147 146 M 136 152 L 146 152" stroke="#29140A" strokeWidth="1.6" strokeLinecap="round" />
              </motion.g>
            </motion.g>
          </motion.g>

          {/* Hit Flash Overlay (Double flash synced to CJ's Jab + Uppercut!) */}
          {state === 'hit' && (
            <motion.ellipse
              key={`sm-flash-${motionKey}`}
              cx="126"
              cy="132"
              rx="62"
              ry="84"
              fill="#FEF2F2"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0, 0.72, 0.08, 0.85, 0.15, 0] }}
              transition={{ duration: HIT_DURATION, times: [0, 0.31, 0.38, 0.52, 0.64, 0.78, 1] }}
              style={{ mixBlendMode: 'screen' }}
            />
          )}
        </motion.g>
      </svg>
    </div>
  );
};
