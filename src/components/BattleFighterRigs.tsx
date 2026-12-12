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
 * Hoisted Framer Motion SVG pivot style (`react-best-practices`: zero per-render allocation).
 * Root-cause fix verified in `motion-dom/render/svg/utils/build-attrs.mjs`:
 * Passing `originX: '0px', originY: '0px', originZ: '0px'` + `transformBox: 'view-box'`
 * forces Framer Motion to emit `transform-origin: 0px 0px 0px` in the element's local
 * `<g transform="translate(jx, jy)">` coordinate space rather than overwriting with `"50% 50%"`.
 * Every bone starts at `(0, 0)` and extends along `+Y` to `(0, L)`, making joint separation
 * mathematically impossible at any angle.
 */
const ZERO_PIVOT: React.CSSProperties = {
  originX: '0px',
  originY: '0px',
  originZ: '0px',
  transformBox: 'view-box',
} as React.CSSProperties;

/**
 * Seamless Capsule Bone Primitive (Zero interior seam lines across joints):
 * Draws rounded endcap at (0,0) and (0,length) with outer dark silhouette, inner fill,
 * and subtle directional highlight.
 */
interface CapsuleBoneProps {
  length: number;
  width: number;
  fill: string;
  outline?: string;
  highlight?: string;
  seamlessStartCap?: boolean;
}

const CapsuleBone: React.FC<CapsuleBoneProps> = React.memo(
  ({ length, width, fill, outline = '#1A0F0A', highlight, seamlessStartCap = false }) => (
    <>
      <line
        x1={0}
        y1={seamlessStartCap ? 2 : 0}
        x2={0}
        y2={length}
        stroke={outline}
        strokeWidth={width + 4.4}
        strokeLinecap="round"
      />
      <line
        x1={0}
        y1={0}
        x2={0}
        y2={length}
        stroke={fill}
        strokeWidth={width}
        strokeLinecap="round"
      />
      {/* Seamless joint blend disc hides any outline overlap at (0, 0) */}
      {seamlessStartCap && <circle cx={0} cy={0} r={width * 0.52} fill={fill} />}
      {highlight && (
        <line
          x1={-width * 0.2}
          y1={3}
          x2={-width * 0.2}
          y2={Math.max(4, length - 4)}
          stroke={highlight}
          strokeWidth={Math.max(1.8, width * 0.16)}
          strokeLinecap="round"
          opacity={0.42}
        />
      )}
    </>
  )
);

/**
 * ============================================================================
 * 1. CJ — STRICT (0,0) HIERARCHICAL 2D STREET-FIGHTER RIG (RIGHT SIDE, FACING LEFT)
 * ============================================================================
 * Local coordinate convention:
 * - Root anchored at feet on asphalt: `<g transform="translate(120, 256)">`
 *   -> Standing feet touch y = 0; KO rotate(+87°) lays CJ's back flat ON the street & shadow!
 * - Bone convention: down-axis `+Y` (0,0 -> 0,L).
 *   +deg = clockwise (toward LEFT / opponent); -deg = counter-clockwise (backward).
 * - Z-Order (Back to Front):
 *   1) backArm (child of torso, behind torso) -> 2) backLeg -> 3) torso -> 4) head
 *   -> 5) frontLeg -> 6) frontArm -> 7) fist
 */
export const CjFighterRig: React.FC<FighterRigProps> = React.memo(
  ({ state, dominance, attackKey = 'idle' }) => {
    const isLeading = dominance > 0 && state !== 'ko';
    const effectiveDom = state === 'victory' ? 1 : dominance;
    const motionKey = state === 'attack' || state === 'hit' ? `${state}-${attackKey}` : state;

    // 1. ROOT (Pivoted STRICTLY at heels (0,0) on asphalt y=256!)
    const rootAnimate =
      state === 'attack'
        ? {
            x: [0, 8, -96, -112, -92, -26, 0],
            y: [0, 5, -5, 0, -9, -3, 0],
            rotate: [0, 3, -6, -3, -8, -2, 0],
          }
        : state === 'hit'
        ? {
            x: [0, 0, 30, 18, 5, 0],
            y: [0, 0, -3, 2, 0, 0],
            rotate: [0, 0, 10, 5, 1, 0],
          }
        : state === 'ko'
        ? {
            // Rotates cleanly around heels (0,0) and shifts inward so CJ's full head & X X eyes stay 100% inside 375px mobile!
            x: [0, -18, -86, -96, -92],
            y: [0, 0, 2, -2, 0],
            rotate: [0, 20, 91, 83, 87],
          }
        : state === 'victory'
        ? {
            x: 0,
            y: [0, -7, 0, -4, 0],
            rotate: [0, -1.8, 0, 1.8, 0],
          }
        : {
            x: [0, -2.5, 0, 2.5, 0],
            y: [0, 2.5, 0, 1.5, 0],
            rotate: [0, -1, 0, 1, 0],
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

    const limbTransition =
      state === 'attack'
        ? { duration: ATTACK_DURATION, times: [0, 0.14, 0.34, 0.48, 0.64, 0.84, 1], ease: 'easeInOut' as const }
        : state === 'hit'
        ? { duration: HIT_DURATION, times: [0, 0.42, 0.54, 0.76, 1], ease: 'easeOut' as const }
        : state === 'ko'
        ? { duration: 0.8, ease: 'easeOut' as const }
        : { duration: state === 'victory' ? 1.15 : 1.55, repeat: Infinity, ease: 'easeInOut' as const };

    // 2. TORSO (Pelvis pivot at (0, -86) inside root)
    const torsoAnimate =
      state === 'attack'
        ? { rotate: [0, 7, -14, -6, -18, -3, 0], y: [0, 3, -1, 1, -2, 0, 0] }
        : state === 'hit'
        ? { rotate: [0, 0, 18, 9, 0], y: [0, 0, 2, 1, 0] }
        : state === 'ko'
        ? { rotate: [0, 4, 4, 2], y: [0, 1, 2, 1] }
        : state === 'victory'
        ? { rotate: [0, -3, 0, 3, 0], y: [0, -2, 0, -1, 0] }
        : { rotate: [-1.4, 1.8, -1.4], y: [0, 2.5, 0] };

    // 3. HEAD (Neck pivot at (0, -68) inside torso)
    const headAnimate =
      state === 'attack'
        ? { rotate: [0, -4, -8, -4, -10, 0, 0] }
        : state === 'hit'
        ? { rotate: [0, 0, 22, 10, 0] }
        : state === 'ko'
        ? { rotate: [0, 10, 12, 8] }
        : state === 'victory'
        ? { rotate: [0, -5, 0, 4, 0] }
        : { rotate: [1.5, -2, 1.5] };

    // 4. BACK ARM (Lead jab guard — shoulder (-15, -56) inside torso)
    // Standing boxing guard: shoulder +34° (elbow forward-left), elbow +92° (fist high near chin).
    const backShoulderAnimate =
      state === 'attack'
        ? { rotate: [34, 18, 90, 48, 22, 30, 34] } // Snaps straight left on Jab (t=0.34)!
        : state === 'hit'
        ? { rotate: [34, 34, 62, 46, 34] }
        : state === 'ko'
        ? { rotate: [34, 22, 14, 10] } // Relaxes naturally down on asphalt
        : state === 'victory'
        ? { rotate: [148, 162, 148] } // Raised high UP-LEFT overhead!
        : { rotate: [30, 38, 30] };

    const backElbowAnimate =
      state === 'attack'
        ? { rotate: [92, 104, 6, 74, 96, 92, 92] } // Extends from bent (92°) to straight jab (6°)!
        : state === 'hit'
        ? { rotate: [92, 92, 58, 76, 92] }
        : state === 'ko'
        ? { rotate: [92, 45, 22, 16] }
        : state === 'victory'
        ? { rotate: [16, 8, 16] } // Fist punches straight UP above head!
        : { rotate: [88, 98, 88] };

    // 5. FRONT ARM (Power cross / uppercut — shoulder (+15, -56) inside torso)
    // Standing boxing guard: shoulder -6° (tucked rear elbow), elbow +112° (fist protecting jaw/chest).
    const frontShoulderAnimate =
      state === 'attack'
        ? { rotate: [-6, -24, -18, 12, 104, 24, -6] } // Drives forward-up on Uppercut/Cross (t=0.64)!
        : state === 'hit'
        ? { rotate: [-6, -6, -34, -18, -6] }
        : state === 'ko'
        ? { rotate: [-6, -14, -22, -16] } // Relaxes cleanly beside fallen torso
        : state === 'victory'
        ? { rotate: [-150, -164, -150] } // Raised high UP-RIGHT overhead!
        : { rotate: [-10, -2, -10] };

    const frontElbowAnimate =
      state === 'attack'
        ? { rotate: [112, 122, 118, 88, 10, 82, 112] } // Extends from 112° guard to 10° full punch!
        : state === 'hit'
        ? { rotate: [112, 112, 72, 92, 112] }
        : state === 'ko'
        ? { rotate: [112, 54, 24, 18] }
        : state === 'victory'
        ? { rotate: [-16, -8, -16] } // Fist pumps straight UP above head!
        : { rotate: [108, 118, 108] };

    // 6. LEGS (Hip pivots at (-12, -84) front & (+14, -84) back, knees at (0, 44))
    const frontThighAnimate =
      state === 'attack'
        ? { rotate: [18, 28, 34, 26, 36, 22, 18] }
        : state === 'hit'
        ? { rotate: [18, 18, 6, 12, 18] }
        : state === 'ko'
        ? { rotate: [18, 12, 6, 8] }
        : state === 'victory'
        ? { rotate: [16, 22, 16] }
        : { rotate: [17, 21, 17] };

    const frontKneeAnimate =
      state === 'attack'
        ? { rotate: [-20, -34, -28, -24, -32, -22, -20] }
        : state === 'hit'
        ? { rotate: [-20, -20, -10, -15, -20] }
        : state === 'ko'
        ? { rotate: [-20, -14, -10, -12] }
        : { rotate: [-19, -23, -19] };

    const backThighAnimate =
      state === 'attack'
        ? { rotate: [-16, -24, -32, -24, -34, -20, -16] }
        : state === 'hit'
        ? { rotate: [-16, -16, -6, -12, -16] }
        : state === 'ko'
        ? { rotate: [-16, -10, -4, -6] }
        : { rotate: [-15, -19, -15] };

    const backKneeAnimate =
      state === 'attack'
        ? { rotate: [16, 26, 22, 18, 24, 18, 16] }
        : state === 'hit'
        ? { rotate: [16, 16, 8, 12, 16] }
        : state === 'ko'
        ? { rotate: [16, 10, 6, 8] }
        : { rotate: [15, 19, 15] };

    return (
      <div className="relative w-full h-full flex items-end justify-center select-none pointer-events-none">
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
              <stop offset="0%" stopColor="#A66B49" />
              <stop offset="55%" stopColor="#7E4B2F" />
              <stop offset="100%" stopColor="#59311B" />
            </linearGradient>
            <linearGradient id="cjSkinShade" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#855133" />
              <stop offset="100%" stopColor="#4F2A16" />
            </linearGradient>
            <linearGradient id="cjTank" x1="15%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="68%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
            <linearGradient id="cjJeans" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4F719E" />
              <stop offset="55%" stopColor="#31496B" />
              <stop offset="100%" stopColor="#1D2E48" />
            </linearGradient>
            <radialGradient id="cjAuraGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#10B981" stopOpacity={0.5 + effectiveDom * 0.35} />
              <stop offset="58%" stopColor="#34D399" stopOpacity={0.22 + effectiveDom * 0.2} />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="cjBodyHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#10B981" stopOpacity={0.34 + effectiveDom * 0.22} />
              <stop offset="65%" stopColor="#34D399" stopOpacity={0.12 + effectiveDom * 0.1} />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Ground Shadow anchored at (120, 258) — tracks root X & stretches beneath KO body */}
          <g transform="translate(120, 258)">
            <motion.g
              key={`cj-sh-${motionKey}`}
              animate={
                state === 'attack'
                  ? { x: [0, 8, -96, -112, -92, -26, 0], scaleX: [1, 1.06, 0.86, 0.96, 0.84, 0.92, 1], scaleY: 1 }
                  : state === 'hit'
                  ? { x: [0, 0, 30, 18, 0], scaleX: [1, 1, 1.12, 1.05, 1], scaleY: 1 }
                  : state === 'ko'
                  ? { x: -16, scaleX: 1.75, scaleY: 1.05 }
                  : { x: 0, scaleX: [1, 1.05, 1], scaleY: 1 }
              }
              transition={rootTransition}
              style={ZERO_PIVOT}
            >
              <ellipse cx={0} cy={0} rx={54} ry={11} fill="#03050a" opacity={state === 'ko' ? 0.68 : 0.8} />
            </motion.g>
          </g>

          {/* Grove Street Dominance Ground Energy Ring */}
          {(isLeading || state === 'victory') && (
            <g transform="translate(120, 257)">
              <motion.g
                animate={{ scale: [0.95, 1.08, 0.95], opacity: [0.65, 1, 0.65] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                style={ZERO_PIVOT}
              >
                <ellipse
                  cx={0}
                  cy={0}
                  rx={68}
                  ry={15}
                  fill="url(#cjAuraGrad)"
                  stroke="#34D399"
                  strokeWidth="1.8"
                  strokeOpacity={0.6 + effectiveDom * 0.35}
                />
              </motion.g>
            </g>
          )}

          {/* Foot Dash / KO Landing Dust Cloud */}
          {(state === 'attack' || state === 'ko') && (
            <g transform="translate(132, 254)">
              <motion.g
                key={`cj-dust-${motionKey}`}
                initial={{ opacity: 0, scale: 0.4, x: 0 }}
                animate={
                  state === 'attack'
                    ? { opacity: [0, 0.85, 0], scale: [0.4, 1.3, 1.7], x: [0, 26, 42] }
                    : { opacity: [0, 0, 0.85, 0], scale: [0.4, 0.5, 1.5, 1.9], x: [30, 56, 86, 102] }
                }
                transition={{ duration: state === 'attack' ? 0.5 : 0.9, ease: 'easeOut' }}
                style={ZERO_PIVOT}
              >
                <circle cx={4} cy={-4} r={10} fill="#CBD5E1" opacity={0.55} />
                <circle cx={18} cy={-8} r={14} fill="#94A3B8" opacity={0.4} />
                <circle cx={-6} cy={0} r={7} fill="#E2E8F0" opacity={0.5} />
              </motion.g>
            </g>
          )}

          {/* ===============================================================
              ARTICULATED CJ ROOT — PIVOTED STRICTLY AT FEET (120, 256)
              =============================================================== */}
          <g transform="translate(120, 256)">
            <motion.g
              key={`cj-root-${motionKey}`}
              animate={rootAnimate}
              transition={rootTransition}
              style={{
                ...ZERO_PIVOT,
                opacity: state === 'ko' ? 0.72 : 1,
              }}
            >
              {/* GPU-composited radial dominance halo (replaces expensive CSS filter: drop-shadow) */}
              {(isLeading || state === 'victory') && (
                <ellipse cx={0} cy={-118} rx={68} ry={92} fill="url(#cjBodyHalo)" />
              )}
              {/* LAYER 1: BACK ARM (Rendered behind legs & torso, follows torso breathing/lean!) */}
              <g transform="translate(0, -86)">
                <motion.g animate={torsoAnimate} transition={limbTransition} style={ZERO_PIVOT}>
                  <g transform="translate(-15, -56)">
                    <motion.g animate={backShoulderAnimate} transition={limbTransition} style={ZERO_PIVOT}>
                      <CapsuleBone length={34} width={15} fill="url(#cjSkinShade)" outline="#241209" />
                      {/* Elbow Joint strictly at (0, 34) */}
                      <g transform="translate(0, 34)">
                        <motion.g animate={backElbowAnimate} transition={limbTransition} style={ZERO_PIVOT}>
                          <CapsuleBone
                            length={31}
                            width={13.5}
                            fill="url(#cjSkin)"
                            outline="#241209"
                            seamlessStartCap
                          />
                          {/* Wrist Joint strictly at (0, 31) */}
                          <g transform="translate(0, 31)">
                            {(isLeading || state === 'victory') && (
                              <circle cx={0} cy={3} r={15} fill="#10B981" opacity={0.38} />
                            )}
                            <rect
                              x={-10}
                              y={-6}
                              width={20}
                              height={18}
                              rx={7}
                              fill="url(#cjSkin)"
                              stroke="#241209"
                              strokeWidth="2.2"
                            />
                            <path
                              d="M -5 1 L 5 1 M -5 6 L 5 6"
                              stroke="#3B1D0E"
                              strokeWidth="1.6"
                              strokeLinecap="round"
                            />
                          </g>
                        </motion.g>
                      </g>
                    </motion.g>
                  </g>
                </motion.g>
              </g>

              {/* LAYER 2: BACK LEG (Hip +14, -84 -> Knee 0,44 -> Sneaker 0,40) */}
              <g transform="translate(14, -84)">
                <motion.g animate={backThighAnimate} transition={limbTransition} style={ZERO_PIVOT}>
                  <CapsuleBone length={44} width={22} fill="url(#cjJeans)" outline="#0F172A" highlight="#6488B8" />
                  <g transform="translate(0, 44)">
                    <motion.g animate={backKneeAnimate} transition={limbTransition} style={ZERO_PIVOT}>
                      <CapsuleBone
                        length={38}
                        width={19}
                        fill="url(#cjJeans)"
                        outline="#0F172A"
                        highlight="#6488B8"
                        seamlessStartCap
                      />
                      {/* Rear Sneaker anchored at (0, 38) */}
                      <g transform="translate(0, 36)">
                        <path
                          d="M -12 -4 L 12 -4 L 15 6 Q 16 10 9 10 L -19 10 Q -25 10 -20 2 Z"
                          fill="#1E293B"
                          stroke="#090D16"
                          strokeWidth="2.2"
                        />
                        <path d="M -21 6.5 L 14 6.5" stroke="#F8FAFC" strokeWidth="3.2" strokeLinecap="round" />
                      </g>
                    </motion.g>
                  </g>
                </motion.g>
              </g>

              {/* LAYER 3 & 4: TORSO (Pelvis 0, -86) + HEAD (Neck 0, -68) */}
              <g transform="translate(0, -86)">
                <motion.g animate={torsoAnimate} transition={limbTransition} style={ZERO_PIVOT}>
                  {/* Jeans Pelvis Bridge + White Tank Top + Belt */}
                  <rect x={-26} y={-8} width={52} height={18} rx={7} fill="url(#cjJeans)" stroke="#0F172A" strokeWidth="2.2" />
                  <path
                    d="M -24 -64 Q 0 -70 24 -62 L 28 -4 L -26 -4 Z"
                    fill="url(#cjTank)"
                    stroke="#0F172A"
                    strokeWidth="2.4"
                    strokeLinejoin="round"
                  />
                  {/* Muscular Neckline Scoop + Shoulder Blend */}
                  <path
                    d="M -13 -65 Q 0 -48 13 -64"
                    fill="url(#cjSkin)"
                    stroke="#0F172A"
                    strokeWidth="2"
                  />
                  {/* Tank top shading & folds */}
                  <path d="M -12 -38 Q 0 -33 14 -40" stroke="#CBD5E1" strokeWidth="2.2" fill="none" />
                  <path d="M 11 -58 L 18 -8 L 26 -8 L 21 -59 Z" fill="#94A3B8" opacity="0.34" />
                  {/* Boxer waistband + Brown Belt + Silver Buckle */}
                  <rect x={-26} y={-10} width={52} height={5} rx={2} fill="#E2E8F0" stroke="#0F172A" strokeWidth="1.5" />
                  <rect x={-27} y={-6} width={54} height={8.5} rx={2.5} fill="#451A03" stroke="#0F172A" strokeWidth="2" />
                  <rect x={-12} y={-5.5} width={11} height={7.5} rx={1.5} fill="#CBD5E1" stroke="#334155" strokeWidth="1.5" />

                  {/* LAYER 4: HEAD (Neck pivot 0, -68) */}
                  <g transform="translate(0, -68)">
                    <motion.g animate={headAnimate} transition={limbTransition} style={ZERO_PIVOT}>
                      <rect x={-8} y={-8} width={17} height={15} rx={5} fill="url(#cjSkinShade)" stroke="#241209" strokeWidth="2" />
                      {/* Head 3/4 Profile facing LEFT */}
                      <path
                        d="M -19 -28 Q -19 -46 1 -46 Q 20 -45 20 -26 Q 20 -8 6 -1 Q -10 2 -17 -9 Q -20 -16 -19 -28 Z"
                        fill="url(#cjSkin)"
                        stroke="#241209"
                        strokeWidth="2.4"
                      />
                      {/* Close-cropped iconic fade haircut */}
                      <path
                        d="M -17 -32 Q -17 -48 2 -48 Q 21 -47 21 -30 Q 18 -37 10 -36 Q 2 -39 -10 -36 Z"
                        fill="#181210"
                        stroke="#090707"
                        strokeWidth="1.8"
                      />
                      <ellipse cx={19} cy={-22} rx={4.5} ry={6.5} fill="url(#cjSkin)" stroke="#241209" strokeWidth="2" />

                      {/* Dynamic Facial Expressions */}
                      {state === 'ko' ? (
                        <g stroke="#111827" strokeWidth="2.4" strokeLinecap="round">
                          <path d="M -14 -27 L -8 -21 M -8 -27 L -14 -21" />
                          <path d="M -1 -27 L 5 -21 M 5 -27 L -1 -21" />
                          <ellipse cx={-7} cy={-10} rx={5} ry={3.5} fill="#3B0D0C" stroke="#111827" strokeWidth="1.6" />
                        </g>
                      ) : state === 'hit' ? (
                        <g>
                          <path d="M -14 -28 L -8 -24 L -14 -20" stroke="#111827" strokeWidth="2.3" fill="none" strokeLinecap="round" />
                          <path d="M 5 -28 L -1 -24 L 5 -20" stroke="#111827" strokeWidth="2.3" fill="none" strokeLinecap="round" />
                          <rect x={-13} y={-14} width={13} height={6} rx={2} fill="#FFFFFF" stroke="#241209" strokeWidth="1.8" />
                        </g>
                      ) : state === 'attack' ? (
                        <g>
                          <path d="M -16 -31 L -6 -27 M 7 -30 L -2 -27" stroke="#111827" strokeWidth="2.6" strokeLinecap="round" />
                          <circle cx={-11} cy={-24} r={2.4} fill="#090707" />
                          <circle cx={1} cy={-24} r={2.4} fill="#090707" />
                          <path d="M -14 -14 Q -7 -6 1 -14 Z" fill="#450A0A" stroke="#111827" strokeWidth="1.8" />
                          <path d="M -12 -13 L -1 -13" stroke="#FFFFFF" strokeWidth="2" />
                        </g>
                      ) : state === 'victory' ? (
                        <g>
                          <path d="M -16 -30 Q -11 -32 -7 -30 M -2 -30 Q 3 -32 7 -30" stroke="#111827" strokeWidth="2.2" fill="none" strokeLinecap="round" />
                          <circle cx={-11} cy={-24} r={2.3} fill="#090707" />
                          <circle cx={2} cy={-24} r={2.3} fill="#090707" />
                          <path d="M -14 -14 Q -6 -6 3 -14 Z" fill="#FFFFFF" stroke="#241209" strokeWidth="1.8" />
                        </g>
                      ) : (
                        <g>
                          <path d="M -16 -29 L -7 -27.5 M -2 -27.5 L 7 -29" stroke="#111827" strokeWidth="2.3" strokeLinecap="round" />
                          <circle cx={-11} cy={-23.5} r={2.3} fill="#090707" />
                          <circle cx={1} cy={-23.5} r={2.3} fill="#090707" />
                          <path d="M -12 -12 Q -6 -11 0 -13" stroke="#241209" strokeWidth="2.2" fill="none" strokeLinecap="round" />
                        </g>
                      )}
                    </motion.g>
                  </g>
                </motion.g>
              </g>

              {/* LAYER 5: FRONT LEG (Hip -12, -84 -> Knee 0,44 -> Front Sneaker 0,36) */}
              <g transform="translate(-12, -84)">
                <motion.g animate={frontThighAnimate} transition={limbTransition} style={ZERO_PIVOT}>
                  <CapsuleBone length={44} width={23} fill="url(#cjJeans)" outline="#0F172A" highlight="#6488B8" />
                  <g transform="translate(0, 44)">
                    <motion.g animate={frontKneeAnimate} transition={limbTransition} style={ZERO_PIVOT}>
                      <CapsuleBone
                        length={38}
                        width={20}
                        fill="url(#cjJeans)"
                        outline="#0F172A"
                        highlight="#6488B8"
                        seamlessStartCap
                      />
                      {/* Front Sneaker facing left */}
                      <g transform="translate(0, 36)">
                        <path
                          d="M -12 -4 L 12 -4 L 14 6 Q 14 10 7 10 L -22 10 Q -28 9 -23 1 Z"
                          fill="#1E293B"
                          stroke="#090D16"
                          strokeWidth="2.2"
                        />
                        <path d="M -24 6.5 L 13 6.5" stroke="#F8FAFC" strokeWidth="3.2" strokeLinecap="round" />
                      </g>
                    </motion.g>
                  </g>
                </motion.g>
              </g>

              {/* LAYER 6 & 7: FRONT ARM + FIST (Child of torso motion at shoulder +15, -56 — ZERO gap!) */}
              <g transform="translate(0, -86)">
                <motion.g animate={torsoAnimate} transition={limbTransition} style={ZERO_PIVOT}>
                  <g transform="translate(15, -56)">
                    {/* Muscular Deltoid Bridge connecting Tank Top seamlessly into Shoulder (0,0) */}
                    <circle cx={0} cy={0} r={10.5} fill="url(#cjSkin)" stroke="#241209" strokeWidth="2.2" />
                    <motion.g animate={frontShoulderAnimate} transition={limbTransition} style={ZERO_PIVOT}>
                      <CapsuleBone
                        length={36}
                        width={17}
                        fill="url(#cjSkin)"
                        outline="#241209"
                        highlight="#C58863"
                        seamlessStartCap
                      />
                      {/* Elbow Joint strictly at (0, 36) */}
                      <g transform="translate(0, 36)">
                        <motion.g animate={frontElbowAnimate} transition={limbTransition} style={ZERO_PIVOT}>
                          <CapsuleBone
                            length={33}
                            width={15}
                            fill="url(#cjSkin)"
                            outline="#241209"
                            highlight="#C58863"
                            seamlessStartCap
                          />
                          {/* Wrist Joint strictly at (0, 33) -> Power Boxing Fist */}
                          <g transform="translate(0, 33)">
                            {(isLeading || state === 'victory') && (
                              <circle cx={0} cy={3} r={16} fill="#10B981" opacity={0.42} />
                            )}
                            <rect
                              x={-11}
                              y={-6}
                              width={22}
                              height={19}
                              rx={7.5}
                              fill="url(#cjSkin)"
                              stroke="#241209"
                              strokeWidth="2.3"
                            />
                            <path
                              d="M -6 1 L 6 1 M -6 6 L 6 6"
                              stroke="#3B1D0E"
                              strokeWidth="1.7"
                              strokeLinecap="round"
                            />
                          </g>
                        </motion.g>
                      </g>
                    </motion.g>
                  </g>
                </motion.g>
              </g>

              {/* Hit Flash Overlay */}
              {state === 'hit' && (
                <motion.ellipse
                  key={`cj-flash-${motionKey}`}
                  cx={0}
                  cy={-124}
                  rx={50}
                  ry={74}
                  fill="#FEF2F2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 0, 0.78, 0.15, 0] }}
                  transition={{ duration: HIT_DURATION, times: [0, 0.42, 0.5, 0.68, 1] }}
                  style={{ mixBlendMode: 'screen' }}
                />
              )}
            </motion.g>
          </g>
        </svg>
      </div>
    );
  }
);

/**
 * ============================================================================
 * 2. BIG SMOKE — STRICT (0,0) HIERARCHICAL BOSS VECTOR RIG (LEFT SIDE, FACING RIGHT)
 * ============================================================================
 * Local coordinate convention:
 * - Root anchored at boots on asphalt: `<g transform="translate(130, 264)">`
 *   -> Standing boots touch y = 0; KO rotate(-87°) lays Big Smoke flat ON the street & shadow!
 * - Bone convention: down-axis `+Y` (0,0 -> 0,L).
 *   -deg = counter-clockwise (toward RIGHT / CJ); +deg = clockwise (wind-up behind back).
 * - Strict Arm Hierarchy (ZERO detached sleeves!):
 *   torso -> shoulderJoint(-24,-62) -> upperArm(with fused green sleeve + white cuff!)
 *   -> elbowJoint(0,36) -> forearm(0,34) -> wristJoint(0,34) -> fist + baseballBat(along +X)!
 * - Z-Order (Back to Front):
 *   1) backArm -> 2) backLeg -> 3) torso -> 4) head -> 5) frontLeg -> 6) frontArm -> 7) hand + bat
 */
export const BigSmokeFighterRig: React.FC<FighterRigProps> = React.memo(
  ({ state, dominance, attackKey = 'idle' }) => {
    const isDominating = dominance > 0 && state !== 'ko';
    const effectiveDom = state === 'victory' ? 1 : dominance;
    const dominanceScale = state === 'ko' ? 0.96 : 1 + effectiveDom * 0.06;
    const motionKey = state === 'attack' || state === 'hit' ? `${state}-${attackKey}` : state;

    // 1. ROOT (Pivoted STRICTLY at boots (0,0) on asphalt y=264!)
    const rootAnimate =
      state === 'attack'
        ? {
            x: [0, -14, 92, 108, 88, 30, 0],
            y: [0, 4, -4, 3, 1, 0, 0],
            rotate: [0, -5, 4, 7, 3, 1, 0],
          }
        : state === 'hit'
        ? {
            // Double-hit recoil synced to CJ's Jab (t=0.35) & Uppercut (t=0.62)
            x: [0, 0, -14, -6, -32, -16, 0],
            y: [0, 0, -2, 1, -5, 2, 0],
            rotate: [0, 0, -6, -3, -11, -5, 0],
          }
        : state === 'ko'
        ? {
            // Rotates cleanly around boots (0,0) and shifts inward so Big Smoke's full crooked hat & X X eyes stay 100% inside 375px mobile!
            x: [0, 18, 86, 98, 94],
            y: [0, 0, 2, -2, 0],
            rotate: [0, -20, -91, -83, -87],
          }
        : state === 'victory'
        ? {
            x: 0,
            y: [0, -6, 0, -3, 0],
            rotate: [0, 1.8, 0, -1.8, 0],
          }
        : {
            x: [0, 2, 0, -2, 0],
            y: [0, 2.5, 0, 1.5, 0],
            rotate: [0, 0.9, 0, -0.9, 0],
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

    const limbTransition =
      state === 'attack'
        ? { duration: ATTACK_DURATION, times: [0, 0.24, 0.42, 0.5, 0.66, 0.85, 1], ease: 'easeInOut' as const }
        : state === 'hit'
        ? { duration: HIT_DURATION, times: [0, 0.31, 0.4, 0.54, 0.66, 0.82, 1], ease: 'easeOut' as const }
        : state === 'ko'
        ? { duration: 0.84, ease: 'easeOut' as const }
        : { duration: state === 'victory' ? 1.3 : 2.0, repeat: Infinity, ease: 'easeInOut' as const };

    // 2. TORSO (Pelvis pivot at (0, -88))
    const torsoAnimate =
      state === 'attack'
        ? { rotate: [0, -15, -18, 17, 11, 3, 0], y: [0, 3, -1, 4, 2, 0, 0] }
        : state === 'hit'
        ? { rotate: [0, 0, -9, -4, -18, -8, 0], y: [0, 0, 2, 0, 3, 1, 0] }
        : state === 'ko'
        ? { rotate: [0, -4, -5, -2], y: [0, 1, 2, 1] }
        : state === 'victory'
        ? { rotate: [0, 3, 0, -3, 0], y: [0, -2, 0, -1, 0] }
        : { rotate: [1.3, -1.8, 1.3], y: [0, 2.8, 0] };

    // 3. HEAD (Neck pivot at (0, -76) inside torso)
    const headAnimate =
      state === 'attack'
        ? { rotate: [0, -7, -5, 9, 4, 0, 0] }
        : state === 'hit'
        ? { rotate: [0, 0, -14, -6, -22, -10, 0] }
        : state === 'ko'
        ? { rotate: [0, -10, -14, -10] }
        : state === 'victory'
        ? { rotate: [0, 4, 0, -3, 0] }
        : { rotate: [-1.3, 1.8, -1.3] };

    // 4. FRONT ARM + BAT (Shoulder -26,-62 -> Elbow 0,36 -> Wrist 0,34 -> Fist + Bat along +X!)
    // Exact 2x2 rotation matrix verification:
    // - idle: shoulder -24°, elbow -68° (total -92°, forearm points RIGHT), wrist +10°..+22° (bat upright & tapping!).
    // - attack wind-up (t=0.24..0.42): shoulder +48°, elbow +68° (total +116° cocked behind back), wrist +112° (bat high back!).
    // - attack slam (t=0.50): shoulder -76°, elbow -18° (total -94° extended right), wrist +82° (bat smashes straight RIGHT!).
    // - victory: shoulder -148°..-160°, elbow -14°..-8° (arm HIGH UP-RIGHT!), wrist +78° (bat hoisted straight UP into sky!).
    // - ko: arm & bat slump naturally onto the street beside him!
    const frontShoulderAnimate =
      state === 'attack'
        ? { rotate: [-24, 42, 56, -78, -56, -34, -24] }
        : state === 'hit'
        ? { rotate: [-24, -24, -4, -14, 14, -4, -24] }
        : state === 'ko'
        ? { rotate: [-24, -16, -12, -14] }
        : state === 'victory'
        ? { rotate: [82, 92, 82] } // Lifts bat arm cleanly outward UP-LEFT (zero face overlap!)
        : { rotate: [-20, -28, -20] };

    const frontElbowAnimate =
      state === 'attack'
        ? { rotate: [-68, 52, 68, -18, -32, -56, -68] }
        : state === 'hit'
        ? { rotate: [-68, -68, -54, -62, -40, -56, -68] }
        : state === 'ko'
        ? { rotate: [-68, -38, -22, -18] }
        : state === 'victory'
        ? { rotate: [28, 36, 28] } // Raises clenched fist beside shoulder, well clear of face
        : { rotate: [-64, -74, -64] };

    const wristBatAnimate =
      state === 'attack'
        ? { rotate: [16, 98, 114, 82, 56, 26, 16] }
        : state === 'hit'
        ? { rotate: [16, 16, 4, 12, -10, 4, 16] }
        : state === 'ko'
        ? { rotate: [16, 10, 4, 6] } // Bat settles flat alongside fallen body
        : state === 'victory'
        ? { rotate: [186, 196, 186] } // Hoists bat proudly up-diagonal inside top arena margin!
        : { rotate: [6, 24, 10, 26, 6] }; // Rhythmic menacing bat tap via wrist only!

    // 5. BACK ARM (Shoulder +28,-62 -> Elbow 0,34 -> Forearm 0,30 -> Fist)
    const backShoulderAnimate =
      state === 'attack'
        ? { rotate: [-18, 22, 34, -56, -38, -22, -18] }
        : state === 'hit'
        ? { rotate: [-18, -18, -4, -12, 8, -8, -18] }
        : state === 'ko'
        ? { rotate: [-18, -10, -8, -10] }
        : state === 'victory'
        ? { rotate: [-30, -40, -30] }
        : { rotate: [-15, -22, -15] };

    const backElbowAnimate =
      state === 'attack'
        ? { rotate: [-54, -22, -16, -24, -40, -50, -54] }
        : state === 'hit'
        ? { rotate: [-54, -54, -42, -50, -32, -46, -54] }
        : state === 'ko'
        ? { rotate: [-54, -28, -16, -12] }
        : state === 'victory'
        ? { rotate: [-62, -74, -62] }
        : { rotate: [-50, -58, -50] };

    // 6. LEGS (Heavy wide stance — Hip +18,-84 front & -18,-84 back, knees at 0,44)
    const frontThighAnimate =
      state === 'attack'
        ? { rotate: [-16, -8, -28, -24, -20, -18, -16] }
        : state === 'hit'
        ? { rotate: [-16, -16, -8, -12, -4, -10, -16] }
        : state === 'ko'
        ? { rotate: [-16, -10, -6, -8] }
        : { rotate: [-15, -18, -15] };

    const frontKneeAnimate =
      state === 'attack'
        ? { rotate: [16, 10, 26, 22, 18, 16, 16] }
        : state === 'hit'
        ? { rotate: [16, 16, 10, 12, 6, 12, 16] }
        : state === 'ko'
        ? { rotate: [16, 10, 8, 10] }
        : { rotate: [15, 18, 15] };

    const backThighAnimate =
      state === 'attack'
        ? { rotate: [14, 20, 28, 22, 18, 16, 14] }
        : state === 'hit'
        ? { rotate: [14, 14, 8, 10, 4, 10, 14] }
        : state === 'ko'
        ? { rotate: [14, 8, 4, 6] }
        : { rotate: [13, 16, 13] };

    const backKneeAnimate =
      state === 'attack'
        ? { rotate: [-14, -20, -24, -20, -16, -14, -14] }
        : state === 'hit'
        ? { rotate: [-14, -14, -8, -10, -6, -10, -14] }
        : state === 'ko'
        ? { rotate: [-14, -8, -6, -8] }
        : { rotate: [-13, -16, -13] };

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
              <stop offset="0%" stopColor="#945E40" />
              <stop offset="60%" stopColor="#6D3F26" />
              <stop offset="100%" stopColor="#4A2715" />
            </linearGradient>
            <linearGradient id="smokeSkinShade" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#77482E" />
              <stop offset="100%" stopColor="#422212" />
            </linearGradient>
            <linearGradient id="smokeShirt" x1="15%" y1="0%" x2="85%" y2="100%">
              <stop offset="0%" stopColor="#318A49" />
              <stop offset="55%" stopColor="#1F6232" />
              <stop offset="100%" stopColor="#123D1F" />
            </linearGradient>
            <linearGradient id="smokeJeans" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#52627D" />
              <stop offset="55%" stopColor="#354158" />
              <stop offset="100%" stopColor="#1D2536" />
            </linearGradient>
            <linearGradient id="smokeBat" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FEF3C7" />
              <stop offset="55%" stopColor="#E5C089" />
              <stop offset="100%" stopColor="#B8874B" />
            </linearGradient>
            <radialGradient id="smokeAuraGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#EF4444" stopOpacity={0.55 + effectiveDom * 0.35} />
              <stop offset="58%" stopColor="#991B1B" stopOpacity={0.28 + effectiveDom * 0.22} />
              <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="smokeBodyHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#EF4444" stopOpacity={0.36 + effectiveDom * 0.24} />
              <stop offset="65%" stopColor="#B91C1C" stopOpacity={0.14 + effectiveDom * 0.12} />
              <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="smokeBatGlow" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#EF4444" stopOpacity="0" />
              <stop offset="35%" stopColor="#EF4444" stopOpacity="0.45" />
              <stop offset="85%" stopColor="#F97316" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#FDE047" stopOpacity="0.18" />
            </linearGradient>
          </defs>

          {/* Heavy Ground Shadow anchored at (130, 266) — tracks root X & stretches beneath KO body */}
          <g transform="translate(130, 266)">
            <motion.g
              key={`sm-sh-${motionKey}`}
              animate={
                state === 'attack'
                  ? { x: [0, -14, 92, 108, 88, 30, 0], scaleX: [1, 1.05, 0.9, 1.08, 1, 1, 1], scaleY: 1 }
                  : state === 'hit'
                  ? { x: [0, 0, -14, -6, -32, -16, 0], scaleX: [1, 1, 1.06, 1, 1.12, 1.04, 1], scaleY: 1 }
                  : state === 'ko'
                  ? { x: 18, scaleX: 1.65, scaleY: 1.08 }
                  : { x: 0, scaleX: [1, 1.05, 1], scaleY: 1 }
              }
              transition={rootTransition}
              style={ZERO_PIVOT}
            >
              <ellipse cx={0} cy={0} rx={68} ry={13} fill="#03050a" opacity={state === 'ko' ? 0.68 : 0.84} />
            </motion.g>
          </g>

          {/* Dark Crimson Boss Dominance Ground Aura */}
          {(isDominating || state === 'victory') && (
            <g transform="translate(130, 265)">
              <motion.g
                animate={{ scale: [0.95, 1.09, 0.95], opacity: [0.65, 1, 0.65] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                style={ZERO_PIVOT}
              >
                <ellipse
                  cx={0}
                  cy={0}
                  rx={84}
                  ry={18}
                  fill="url(#smokeAuraGrad)"
                  stroke="#EF4444"
                  strokeWidth="2"
                  strokeOpacity={0.6 + effectiveDom * 0.35}
                />
              </motion.g>
            </g>
          )}

          {/* Heavy Foot Stomp / KO Landing Dust Cloud */}
          {(state === 'attack' || state === 'ko') && (
            <g transform="translate(116, 262)">
              <motion.g
                key={`sm-dust-${motionKey}`}
                initial={{ opacity: 0, scale: 0.4, x: 0 }}
                animate={
                  state === 'attack'
                    ? { opacity: [0, 0, 0.9, 0], scale: [0.5, 0.6, 1.5, 2], x: [0, 0, -26, -42] }
                    : { opacity: [0, 0, 0.9, 0], scale: [0.4, 0.5, 1.6, 2.1], x: [-30, -56, -86, -104] }
                }
                transition={{ duration: state === 'attack' ? 0.85 : 0.95, ease: 'easeOut' }}
                style={ZERO_PIVOT}
              >
                <circle cx={-6} cy={-4} r={12} fill="#CBD5E1" opacity={0.5} />
                <circle cx={-22} cy={-9} r={16} fill="#94A3B8" opacity={0.4} />
                <circle cx={10} cy={0} r={9} fill="#E2E8F0" opacity={0.45} />
              </motion.g>
            </g>
          )}

          {/* ===============================================================
              ARTICULATED BIG SMOKE ROOT — PIVOTED STRICTLY AT BOOTS (130, 264)
              =============================================================== */}
          <g transform="translate(130, 264)">
            <motion.g
              key={`sm-root-${motionKey}`}
              animate={rootAnimate}
              transition={rootTransition}
              style={{
                ...ZERO_PIVOT,
                opacity: state === 'ko' ? 0.72 : 1,
              }}
            >
              {/* GPU-composited crimson boss dominance halo (replaces expensive CSS filter: drop-shadow) */}
              {(isDominating || state === 'victory') && (
                <ellipse cx={2} cy={-126} rx={82} ry={102} fill="url(#smokeBodyHalo)" />
              )}
              {/* LAYER 1: BACK ARM (Behind torso, child of torso motion — shoulder +28, -62) */}
              <g transform="translate(0, -88)">
                <motion.g animate={torsoAnimate} transition={limbTransition} style={ZERO_PIVOT}>
                  <g transform="translate(28, -62)">
                    <motion.g animate={backShoulderAnimate} transition={limbTransition} style={ZERO_PIVOT}>
                      {/* Upper arm + fused short green sleeve + white rolled cuff */}
                      <CapsuleBone length={34} width={17} fill="url(#smokeSkinShade)" outline="#241209" />
                      <path
                        d="M -12 -6 Q 0 -12 12 -6 L 13 20 L -13 20 Z"
                        fill="#174D27"
                        stroke="#0B2412"
                        strokeWidth="2.2"
                        strokeLinejoin="round"
                      />
                      <rect x={-13} y={18} width={26} height={6} rx={2.5} fill="#E2E8F0" stroke="#0F172A" strokeWidth="1.8" />
                      {/* Back Elbow Joint strictly at (0, 34) */}
                      <g transform="translate(0, 34)">
                        <motion.g animate={backElbowAnimate} transition={limbTransition} style={ZERO_PIVOT}>
                          <CapsuleBone
                            length={30}
                            width={15.5}
                            fill="url(#smokeSkinShade)"
                            outline="#241209"
                            seamlessStartCap
                          />
                          {/* Back Hand at (0, 30) */}
                          <g transform="translate(0, 30)">
                            <circle cx={0} cy={2} r={10} fill="url(#smokeSkinShade)" stroke="#241209" strokeWidth="2.2" />
                          </g>
                        </motion.g>
                      </g>
                    </motion.g>
                  </g>
                </motion.g>
              </g>

              {/* LAYER 2: BACK LEG (Hip -18, -84 -> Knee 0,44 -> Heavy Boot 0,38) */}
              <g transform="translate(-18, -84)">
                <motion.g animate={backThighAnimate} transition={limbTransition} style={ZERO_PIVOT}>
                  <CapsuleBone length={44} width={30} fill="url(#smokeJeans)" outline="#0F172A" highlight="#64748B" />
                  <g transform="translate(0, 44)">
                    <motion.g animate={backKneeAnimate} transition={limbTransition} style={ZERO_PIVOT}>
                      <CapsuleBone
                        length={38}
                        width={27}
                        fill="url(#smokeJeans)"
                        outline="#0F172A"
                        highlight="#64748B"
                        seamlessStartCap
                      />
                      <g transform="translate(0, 36)">
                        <path
                          d="M -16 -4 L 16 -4 L 24 6 Q 26 10 17 10 L -17 10 Q -22 9 -19 1 Z"
                          fill="#1E242E"
                          stroke="#090D16"
                          strokeWidth="2.4"
                        />
                        <path d="M -18 6.5 L 22 6.5" stroke="#475569" strokeWidth="2.4" strokeLinecap="round" />
                      </g>
                    </motion.g>
                  </g>
                </motion.g>
              </g>

              {/* LAYER 3 & 4: TORSO (Pelvis 0, -88) + HEAD (Neck 0, -76) */}
              <g transform="translate(0, -88)">
                <motion.g animate={torsoAnimate} transition={limbTransition} style={ZERO_PIVOT}>
                  {/* Broad Grove Street Green Button-Up Shirt (ZERO detached sleeves!) */}
                  <path
                    d="M -36 -72 Q 0 -82 36 -68 Q 49 -30 45 8 Q 0 18 -46 6 Q -48 -32 -36 -72 Z"
                    fill="url(#smokeShirt)"
                    stroke="#0B2412"
                    strokeWidth="2.8"
                    strokeLinejoin="round"
                  />
                  {/* Collar, placket, buttons & chest pocket */}
                  <path d="M -14 -76 L 4 -64 L 20 -75" fill="#236F38" stroke="#0B2412" strokeWidth="2.2" strokeLinejoin="round" />
                  <line x1={12} y1={-66} x2={16} y2={10} stroke="#0E3319" strokeWidth="2.4" />
                  <circle cx={13} cy={-50} r={2.2} fill="#0B2412" />
                  <circle cx={14} cy={-32} r={2.2} fill="#0B2412" />
                  <circle cx={15} cy={-14} r={2.2} fill="#0B2412" />
                  <circle cx={15.5} cy={2} r={2.2} fill="#0B2412" />
                  <path
                    d="M -26 -50 Q -12 -22 -24 2"
                    stroke="#4ADE80"
                    strokeOpacity="0.2"
                    strokeWidth="6"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <rect x={-20} y={-46} width={20} height={18} rx={3} fill="#184F27" stroke="#0E3319" strokeWidth="1.6" />

                  {/* LAYER 4: HEAD (Neck pivot 0, -76) */}
                  <g transform="translate(0, -76)">
                    <motion.g animate={headAnimate} transition={limbTransition} style={ZERO_PIVOT}>
                      <rect x={-13} y={-10} width={26} height={18} rx={6} fill="#59321D" stroke="#241209" strokeWidth="2.2" />
                      <path
                        d="M -24 -28 Q -24 -48 2 -48 Q 26 -46 26 -24 Q 26 -2 6 2 Q -18 2 -24 -14 Z"
                        fill="url(#smokeSkin)"
                        stroke="#241209"
                        strokeWidth="2.5"
                      />
                      <ellipse cx={-25} cy={-22} rx={5} ry={7} fill="url(#smokeSkin)" stroke="#241209" strokeWidth="2" />

                      {/* Iconic Black Bowler / Trilby Hat (tilts crooked on KO) */}
                      <g transform={state === 'ko' ? 'rotate(-16 0 -46) translate(-4 -3)' : undefined}>
                        <path
                          d="M -28 -42 Q -22 -68 2 -68 Q 24 -68 28 -42 Z"
                          fill="#18181B"
                          stroke="#09090B"
                          strokeWidth="2.4"
                        />
                        <path d="M -24 -46 Q 0 -50 26 -46" stroke="#3F3F46" strokeWidth="3.2" fill="none" />
                        <path
                          d="M -36 -40 Q 0 -48 36 -39 Q 34 -34 0 -37 Q -34 -36 -36 -40 Z"
                          fill="#09090B"
                          stroke="#27272A"
                          strokeWidth="1.6"
                        />
                      </g>

                      {/* Goatee & Mustache */}
                      <path
                        d="M -4 -12 Q 8 -16 19 -12 Q 20 0 8 1 Q -4 0 -4 -12 Z"
                        fill="#14100E"
                        opacity="0.92"
                      />

                      {/* Iconic Black Rectangular Glasses + Expressions */}
                      <g transform={state === 'hit' || state === 'ko' ? 'rotate(-8 8 -26)' : undefined}>
                        <line x1={-24} y1={-26} x2={-9} y2={-27} stroke="#09090B" strokeWidth="2.6" />
                        <rect x={-9} y={-33} width={15} height={12} rx={2.5} fill="#111827" fillOpacity="0.82" stroke="#09090B" strokeWidth="2.6" />
                        <rect x={9} y={-33} width={15} height={12} rx={2.5} fill="#111827" fillOpacity="0.82" stroke="#09090B" strokeWidth="2.6" />
                        <line x1={6} y1={-28} x2={9} y2={-28} stroke="#09090B" strokeWidth="2.6" />
                        {state === 'ko' ? (
                          <g stroke="#F8FAFC" strokeWidth="2" strokeLinecap="round">
                            <path d="M -5 -30 L 2 -24 M 2 -30 L -5 -24" />
                            <path d="M 13 -30 L 20 -24 M 20 -30 L 13 -24" />
                          </g>
                        ) : (
                          <>
                            <path d="M -6 -30 L -1 -24" stroke="#FFFFFF" strokeWidth="1.6" opacity="0.45" />
                            <path d="M 12 -30 L 17 -24" stroke="#FFFFFF" strokeWidth="1.6" opacity="0.45" />
                            {(isDominating || state === 'attack') && (
                              <>
                                <circle cx={-1} cy={-27} r={2.2} fill="#EF4444" />
                                <circle cx={17} cy={-27} r={2.2} fill="#EF4444" />
                              </>
                            )}
                          </>
                        )}
                      </g>

                      {state === 'attack' ? (
                        <path d="M 1 -9 Q 9 -2 17 -9 Z" fill="#7F1D1D" stroke="#09090B" strokeWidth="1.6" />
                      ) : state === 'hit' ? (
                        <rect x={2} y={-10} width={12} height={5} rx={2} fill="#F8FAFC" stroke="#111827" strokeWidth="1.5" />
                      ) : state === 'victory' ? (
                        <path d="M 0 -10 Q 9 -3 18 -11 Z" fill="#FFFFFF" stroke="#111827" strokeWidth="1.6" />
                      ) : (
                        <path d="M 2 -8 Q 9 -10 16 -8" stroke="#57311E" strokeWidth="2" fill="none" strokeLinecap="round" />
                      )}
                    </motion.g>
                  </g>
                </motion.g>
              </g>

              {/* LAYER 5: FRONT LEG (Hip +18, -84 -> Knee 0,44 -> Front Boot 0,36) */}
              <g transform="translate(18, -84)">
                <motion.g animate={frontThighAnimate} transition={limbTransition} style={ZERO_PIVOT}>
                  <CapsuleBone length={44} width={31} fill="url(#smokeJeans)" outline="#0F172A" highlight="#64748B" />
                  <g transform="translate(0, 44)">
                    <motion.g animate={frontKneeAnimate} transition={limbTransition} style={ZERO_PIVOT}>
                      <CapsuleBone
                        length={38}
                        width={28}
                        fill="url(#smokeJeans)"
                        outline="#0F172A"
                        highlight="#64748B"
                        seamlessStartCap
                      />
                      <g transform="translate(0, 36)">
                        <path
                          d="M -16 -4 L 16 -4 L 27 5 Q 29 10 19 10 L -17 10 Q -22 9 -19 1 Z"
                          fill="#1E242E"
                          stroke="#090D16"
                          strokeWidth="2.4"
                        />
                        <path d="M -18 6.5 L 25 6.5" stroke="#475569" strokeWidth="2.4" strokeLinecap="round" />
                      </g>
                    </motion.g>
                  </g>
                </motion.g>
              </g>

              {/* LAYER 6 & 7: FRONT ARM + FUSED SLEEVE + HAND + BASEBALL BAT
                  Strict chain: torso -> shoulder(-26,-62) -> upperArm+sleeve(0..36)
                  -> elbow(0,36) -> forearm(0..34) -> wrist(0,34) -> fist + baseballBat(+X)! */}
              <g transform="translate(0, -88)">
                <motion.g animate={torsoAnimate} transition={limbTransition} style={ZERO_PIVOT}>
                  <g transform="translate(-26, -62)">
                    {/* Seamless green shoulder cap blending directly into shirt */}
                    <circle cx={0} cy={0} r={14} fill="url(#smokeShirt)" stroke="#0B2412" strokeWidth="2.4" />
                    <motion.g animate={frontShoulderAnimate} transition={limbTransition} style={ZERO_PIVOT}>
                      {/* Upper arm capsule (0,0 -> 0,36) */}
                      <CapsuleBone
                        length={36}
                        width={19}
                        fill="url(#smokeSkin)"
                        outline="#241209"
                        highlight="#B37A58"
                        seamlessStartCap
                      />
                      {/* Fused Short Green Sleeve + White Rolled Cuff anchored strictly on upperArm! */}
                      <path
                        d="M -14 -4 Q 0 -13 14 -4 L 15 22 L -15 22 Z"
                        fill="url(#smokeShirt)"
                        stroke="#0B2412"
                        strokeWidth="2.4"
                        strokeLinejoin="round"
                      />
                      <rect x={-15} y={19} width={30} height={7} rx={2.5} fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.9" />

                      {/* Elbow Joint strictly at (0, 36) */}
                      <g transform="translate(0, 36)">
                        <motion.g animate={frontElbowAnimate} transition={limbTransition} style={ZERO_PIVOT}>
                          <CapsuleBone
                            length={34}
                            width={17}
                            fill="url(#smokeSkin)"
                            outline="#241209"
                            highlight="#B37A58"
                            seamlessStartCap
                          />

                          {/* Wrist Joint strictly at (0, 34): Fist + Baseball Bat glued together! */}
                          <g transform="translate(0, 34)">
                            <motion.g animate={wristBatAnimate} transition={limbTransition} style={ZERO_PIVOT}>
                              {/* Baseball Bat extending along +X from handle (-16,0) to barrel (+96,0) */}
                              {(isDominating || state === 'attack' || state === 'victory') && (
                                <g opacity={state === 'attack' ? 0.85 : 0.45 + effectiveDom * 0.35}>
                                  <path
                                    d="M 4 -11 L 101 -19 Q 108 -14 108 0 Q 108 14 101 19 L 4 11 Z"
                                    fill="url(#smokeBatGlow)"
                                    opacity={0.42}
                                  />
                                  <path
                                    d="M 8 -7.5 L 96 -14 Q 103 -10 103 0 Q 103 10 96 14 L 8 7.5 Z"
                                    fill="url(#smokeBatGlow)"
                                    opacity={0.78}
                                  />
                                </g>
                              )}
                              <path
                                d="M -18 -4.5 L 12 -5 L 88 -10.5 Q 99 -10.5 99 0 Q 99 10.5 88 10.5 L 12 5 L -18 4.5 Q -23 3.5 -23 0 Q -23 -3.5 -18 -4.5 Z"
                                fill="url(#smokeBat)"
                                stroke="#451A03"
                                strokeWidth="2.4"
                                strokeLinejoin="round"
                              />
                              {/* Taped bat grip inside fist + wood specular highlight */}
                              <line x1={-15} y1={0} x2={12} y2={0} stroke="#1E293B" strokeWidth="6.5" strokeLinecap="round" />
                              <line x1={30} y1={-4} x2={86} y2={-6} stroke="#FFFBEB" strokeWidth="2.4" strokeLinecap="round" opacity="0.72" />

                              {/* Heavy Clenched Hand wrapped directly around the bat grip at (0, 0) */}
                              <rect
                                x={-10}
                                y={-11}
                                width={21}
                                height={22}
                                rx={8}
                                fill="url(#smokeSkin)"
                                stroke="#241209"
                                strokeWidth="2.4"
                              />
                              <path
                                d="M -3 -5 L -3 6 M 3 -5 L 3 6"
                                stroke="#241209"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                              />
                            </motion.g>
                          </g>
                        </motion.g>
                      </g>
                    </motion.g>
                  </g>
                </motion.g>
              </g>

              {/* Double Hit Flash Overlay */}
              {state === 'hit' && (
                <motion.ellipse
                  key={`sm-flash-${motionKey}`}
                  cx={0}
                  cy={-126}
                  rx={62}
                  ry={82}
                  fill="#FEF2F2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 0, 0.72, 0.08, 0.85, 0.15, 0] }}
                  transition={{ duration: HIT_DURATION, times: [0, 0.31, 0.38, 0.52, 0.64, 0.78, 1] }}
                  style={{ mixBlendMode: 'screen' }}
                />
              )}
            </motion.g>
          </g>
        </svg>
      </div>
    );
  }
);
