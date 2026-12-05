import { SlideData } from '../types/slides';

export interface SubheadingCardItem {
  id: string;
  indexNumber: number;
  iconKey:
    | 'layers'
    | 'database'
    | 'sparkles'
    | 'share'
    | 'target'
    | 'shield'
    | 'trending'
    | 'gamepad';
  title: string;
  microExplanation: string;
  expandedDetails: string[];
  metricBadge?: string;
}

export interface BattleDamageOutcome {
  attacker: 'knight' | 'zombie';
  damage: number;
  correctPercentage: number;
  wrongPercentage: number;
  isCritical: boolean;
}

export type BattleFinalOutcome = 'ongoing' | 'knight-win' | 'zombie-win' | 'draw';

export interface WaveResolutionResult {
  outcome: BattleDamageOutcome;
  finalOutcome: BattleFinalOutcome;
  attacker: 'knight' | 'zombie' | 'both';
  struckTarget: 'knight' | 'zombie' | 'both';
  nextKnightHp: number;
  nextZombieHp: number;
  nextCorrectAnswersCount: number;
  nextWrongAnswersCount: number;
  appliedDamage: number;
  knightDamageTaken: number;
  zombieDamageTaken: number;
  isFinishingBlow: boolean;
}

export interface SpeakerNotesData {
  detailedExplanation: string;
  talkingPoints: string[];
  practicalExampleSummary?: string;
  academicCitation: string;
}

/**
 * Pure deterministic Battle of Standards wave damage calculation for Waves 1..7.
 * Rule: Starting HP is 100% for both Knight and Book Zombie.
 * During Waves 1..7, damage scales smoothly between 10% and 16% based on majority vote %.
 */
export function calculateBattleOutcome(correctPercentage: number): BattleDamageOutcome {
  const clamped = Math.max(0, Math.min(100, Math.round(correctPercentage)));
  const wrongPercentage = 100 - clamped;

  if (clamped > 50) {
    const damage = Math.round(10 + ((clamped - 51) / 49) * 6);
    return {
      attacker: 'knight',
      damage: Math.max(10, Math.min(16, damage)),
      correctPercentage: clamped,
      wrongPercentage,
      isCritical: clamped >= 85,
    };
  }

  const damage = Math.round(10 + ((wrongPercentage - 50) / 50) * 6);
  return {
    attacker: 'zombie',
    damage: Math.max(10, Math.min(16, damage)),
    correctPercentage: clamped,
    wrongPercentage,
    isCritical: wrongPercentage >= 85,
  };
}

/**
 * Resolves a wave's HP & counter transition enforcing all 8 waves:
 * - Waves 1..7: 10%..16% damage, with a strict 15% minimum HP floor (no early KO).
 * - Wave 8 (Final): Decided strictly by total `correctAnswersCount` out of 8:
 *   * > 4 (5+ correct): Knight deals remaining Book HP in one devastating strike -> Book 0% (Win).
 *   * < 4 (<=3 correct): Book deals remaining Knight HP in one devastating strike -> Knight 0% (Loss).
 *   * === 4 (4 correct vs 4 wrong): Mutual final clash -> equal 20% vs 20% HP (Epic Draw).
 */
export function resolveWaveBattleState(params: {
  knightHp: number;
  zombieHp: number;
  correctAnswersCount: number;
  wrongAnswersCount: number;
  correctPercentage: number;
  isFinalWave: boolean;
}): WaveResolutionResult {
  const outcome = calculateBattleOutcome(params.correctPercentage);
  const waveWonByCorrect = outcome.attacker === 'knight';

  const nextCorrectAnswersCount = params.correctAnswersCount + (waveWonByCorrect ? 1 : 0);
  const nextWrongAnswersCount = params.wrongAnswersCount + (waveWonByCorrect ? 0 : 1);

  if (!params.isFinalWave) {
    // Waves 1..7: 10%..16% damage, minimum HP floor = 15%
    if (waveWonByCorrect) {
      const nextZombieHp = Math.max(15, params.zombieHp - outcome.damage);
      const zombieDamageTaken = Math.max(0, params.zombieHp - nextZombieHp);
      return {
        outcome,
        finalOutcome: 'ongoing',
        attacker: 'knight',
        struckTarget: 'zombie',
        nextKnightHp: params.knightHp,
        nextZombieHp,
        nextCorrectAnswersCount,
        nextWrongAnswersCount,
        appliedDamage: zombieDamageTaken > 0 ? zombieDamageTaken : outcome.damage,
        knightDamageTaken: 0,
        zombieDamageTaken,
        isFinishingBlow: false,
      };
    }

    const nextKnightHp = Math.max(15, params.knightHp - outcome.damage);
    const knightDamageTaken = Math.max(0, params.knightHp - nextKnightHp);
    return {
      outcome,
      finalOutcome: 'ongoing',
      attacker: 'zombie',
      struckTarget: 'knight',
      nextKnightHp,
      nextZombieHp: params.zombieHp,
      nextCorrectAnswersCount,
      nextWrongAnswersCount,
      appliedDamage: knightDamageTaken > 0 ? knightDamageTaken : outcome.damage,
      knightDamageTaken,
      zombieDamageTaken: 0,
      isFinishingBlow: false,
    };
  }

  // Wave 8 (Final Wave): Decide strictly by total correctAnswersCount out of 8
  if (nextCorrectAnswersCount > 4) {
    // Case 1: Knight Victory (5+ correct) -> wipe ALL remaining Book HP at once!
    const finishingDmg = params.zombieHp;
    return {
      outcome,
      finalOutcome: 'knight-win',
      attacker: 'knight',
      struckTarget: 'zombie',
      nextKnightHp: params.knightHp,
      nextZombieHp: 0,
      nextCorrectAnswersCount,
      nextWrongAnswersCount,
      appliedDamage: finishingDmg,
      knightDamageTaken: 0,
      zombieDamageTaken: finishingDmg,
      isFinishingBlow: true,
    };
  }

  if (nextCorrectAnswersCount < 4) {
    // Case 2: Book Zombie Victory (3 or fewer correct) -> wipe ALL remaining Knight HP at once!
    const finishingDmg = params.knightHp;
    return {
      outcome,
      finalOutcome: 'zombie-win',
      attacker: 'zombie',
      struckTarget: 'knight',
      nextKnightHp: 0,
      nextZombieHp: params.zombieHp,
      nextCorrectAnswersCount,
      nextWrongAnswersCount,
      appliedDamage: finishingDmg,
      knightDamageTaken: finishingDmg,
      zombieDamageTaken: 0,
      isFinishingBlow: true,
    };
  }

  // Case 3: Epic Draw (4 correct vs 4 wrong) -> Mutual final clash leaving both at equal 20% vs 20%
  const equalHp = 20;
  const knightDamageTaken = Math.max(0, params.knightHp - equalHp);
  const zombieDamageTaken = Math.max(0, params.zombieHp - equalHp);
  return {
    outcome,
    finalOutcome: 'draw',
    attacker: 'both',
    struckTarget: 'both',
    nextKnightHp: equalHp,
    nextZombieHp: equalHp,
    nextCorrectAnswersCount,
    nextWrongAnswersCount,
    appliedDamage: Math.max(knightDamageTaken, zombieDamageTaken, 12),
    knightDamageTaken,
    zombieDamageTaken,
    isFinishingBlow: true,
  };
}

/**
 * Formats the academic breadcrumb path for Top Header (e.g. "المبحث الأول ◄ المطلب الأول")
 */
export function formatAcademicBreadcrumb(slide: SlideData): string {
  if (slide.subSectionTitle && slide.subSectionTitle !== slide.sectionTitle) {
    return `${slide.sectionTitle} ◄ ${slide.subSectionTitle}`;
  }
  return slide.sectionTitle;
}

/**
 * Crafts a complete, grammatically self-contained 1-2 line micro-explanation (15-20 words max)
 * without mid-phrase truncation or dangling parentheses.
 */
export function craftCompleteMicroExplanation(
  rawText: string,
  maxWords = 19
): string {
  if (!rawText) return '';

  const cleaned = rawText
    .replace(/\([^)]{32,}\)/g, '')
    .replace(/\s+/g, ' ')
    .replace(/^[-•\d.)]+\s*/, '')
    .trim();

  const words = cleaned.split(' ');
  if (words.length <= maxWords) {
    return cleaned.endsWith('.') || cleaned.endsWith('؟') || cleaned.endsWith('!')
      ? cleaned
      : `${cleaned}.`;
  }

  const clauseSlice = words.slice(0, maxWords + 1).join(' ');
  const punctuationIndices = [
    clauseSlice.lastIndexOf('؛'),
    clauseSlice.lastIndexOf('.'),
    clauseSlice.lastIndexOf('،'),
  ].filter((idx) => idx > clauseSlice.length * 0.45);

  let result: string;
  if (punctuationIndices.length > 0) {
    const bestCut = Math.max(...punctuationIndices);
    result = clauseSlice.slice(0, bestCut).trim();
  } else {
    result = words.slice(0, maxWords).join(' ').trim();
  }

  if (result.includes('(') && !result.includes(')')) {
    result = result.slice(0, result.lastIndexOf('(')).trim();
  }

  result = result
    .replace(/[،,:؛\-–—(]+$/g, '')
    .replace(
      /\s+(في|من|إلى|على|عن|مع|أو|و|مثل|عبر|بناءً|حيث|التي|الذي|لـ|بـ)$/g,
      ''
    )
    .trim();

  return result.endsWith('.') || result.endsWith('؟') || result.endsWith('!')
    ? result
    : `${result}.`;
}

const ICON_CYCLE: SubheadingCardItem['iconKey'][] = [
  'layers',
  'database',
  'sparkles',
  'share',
  'target',
  'trending',
  'shield',
  'gamepad',
];

/**
 * Generates 3 to 4 concise Subheading Cards with expandable deeper details (`expandedDetails`)
 * so the default view remains clean while clicking reveals full academic depth.
 */
export function deriveConciseBullets(slide: SlideData): SubheadingCardItem[] {
  const items: SubheadingCardItem[] = [];

  if (slide.cards && slide.cards.length > 0) {
    slide.cards.slice(0, 4).forEach((card, idx) => {
      const cleanTitle = card.title.replace(/^\d+[.)\s-]*/, '').trim();
      const firstPoint = card.points[0] || card.subtitle || '';
      const microExp = craftCompleteMicroExplanation(firstPoint, 19);
      const rawBadge = card.tag || card.subtitle;
      const badgeIsRedundant =
        !rawBadge ||
        cleanTitle.includes(rawBadge) ||
        microExp.includes(rawBadge);

      const expandedDetails =
        card.points.length > 1
          ? card.points.slice(1)
          : firstPoint.length > microExp.length + 10
          ? [firstPoint]
          : [];

      items.push({
        id: `card-${slide.id}-${idx}`,
        indexNumber: idx + 1,
        iconKey: ICON_CYCLE[(slide.id + idx) % ICON_CYCLE.length],
        title: cleanTitle,
        microExplanation: microExp,
        expandedDetails,
        metricBadge: badgeIsRedundant ? undefined : rawBadge,
      });
    });
  } else if (slide.flowSteps && slide.flowSteps.length > 0) {
    slide.flowSteps.slice(0, 4).forEach((step, idx) => {
      const microExp = craftCompleteMicroExplanation(step.description, 19);
      const rawBadge = step.metricOrTag || step.subtitle;
      const badgeIsRedundant =
        !rawBadge ||
        step.title.includes(rawBadge) ||
        microExp.includes(rawBadge);

      const expandedDetails =
        step.details && step.details.length > 0
          ? step.details
          : step.description.length > microExp.length + 10
          ? [step.description]
          : [];

      items.push({
        id: `flow-${slide.id}-${idx}`,
        indexNumber: step.stepNumber || idx + 1,
        iconKey: ICON_CYCLE[(slide.id + idx) % ICON_CYCLE.length],
        title: step.title,
        microExplanation: microExp,
        expandedDetails,
        metricBadge: badgeIsRedundant ? undefined : rawBadge,
      });
    });
  } else if (slide.table && slide.table.rows.length > 0) {
    slide.table.rows.slice(0, 4).forEach((row, idx) => {
      const joinedValues = row.values.join(' — ');
      const microExp = craftCompleteMicroExplanation(joinedValues, 18);
      const expandedDetails = row.values.map((val, vIdx) => {
        const header = slide.table?.comparisonHeaders[vIdx] || `البعد ${vIdx + 1}`;
        return `${header}: ${val}`;
      });
      items.push({
        id: `table-${slide.id}-${idx}`,
        indexNumber: idx + 1,
        iconKey: ICON_CYCLE[(slide.id + idx) % ICON_CYCLE.length],
        title: row.criterion,
        microExplanation: microExp,
        expandedDetails,
      });
    });
  } else if (slide.chartDatasets && slide.chartDatasets.length > 0) {
    const chartItems = slide.chartDatasets[0].items.slice(0, 4);
    chartItems.forEach((item, idx) => {
      const microExp = craftCompleteMicroExplanation(item.note, 19);
      items.push({
        id: `chart-${slide.id}-${idx}`,
        indexNumber: idx + 1,
        iconKey: 'trending',
        title: item.name,
        microExplanation: microExp,
        expandedDetails: item.note.length > microExp.length + 10 ? [item.note] : [],
        metricBadge: item.displayAfter,
      });
    });
  }

  return items.slice(0, 4);
}

/**
 * Guarantees a concise 1-sentence Key Takeaway for the bottom summary strip on every slide.
 */
export function deriveKeyTakeaway(slide: SlideData): string {
  if (slide.keyTakeaway && slide.keyTakeaway.trim().length > 0) {
    return slide.keyTakeaway;
  }
  if (slide.practicalExample && slide.practicalExample.outcome) {
    return slide.practicalExample.outcome;
  }
  return craftCompleteMicroExplanation(slide.leadParagraph || slide.subtitle, 20);
}

/**
 * Generates structured Speaker Notes for the oral defense drawer (shortcut N).
 */
export function deriveSpeakerNotes(slide: SlideData): SpeakerNotesData {
  const talkingPoints: string[] = [];

  if (slide.cards) {
    slide.cards.forEach((c) => {
      c.points.forEach((pt) => talkingPoints.push(`${c.title}: ${pt}`));
    });
  } else if (slide.flowSteps) {
    slide.flowSteps.forEach((st) => {
      talkingPoints.push(`${st.title}: ${st.description}`);
      st.details?.forEach((d) => talkingPoints.push(`${st.title} — ${d}`));
    });
  } else if (slide.table) {
    slide.table.rows.forEach((r) => {
      talkingPoints.push(`${r.criterion}: ${r.values.join(' | ')}`);
    });
  }

  const practicalExampleSummary = slide.practicalExample
    ? `${slide.practicalExample.title} — ${slide.practicalExample.scenario} (${slide.practicalExample.outcome})`
    : undefined;

  return {
    detailedExplanation: slide.leadParagraph || slide.subtitle,
    talkingPoints: talkingPoints.slice(0, 8),
    practicalExampleSummary,
    academicCitation:
      slide.academicCitation ||
      'PMI PMBOK Guide 7th Ed. (2021) · ISO 21502:2020 · PRINCE2 7 · IPMA ICB4 · Scrum Guide (2020)',
  };
}

/**
 * Maps each slide to a single focused visual or interactive widget.
 */
export type LeftVisualWidgetType =
  | 'svg-project-triangle'
  | 'svg-standards-hierarchy'
  | 'svg-pmbok-shift'
  | 'widget-prince2-governance'
  | 'svg-ipma-eye'
  | 'widget-iso-evolution'
  | 'svg-scrum-loop'
  | 'case-crisis-dashboard'
  | 'case-governance-blueprint'
  | 'svg-case-hybrid-pipeline'
  | 'case-impact-comparison'
  | 'battle-game'
  | 'static-table'
  | 'static-flow'
  | 'static-visual';

export function getSlideVisualWidgetType(slide: SlideData): LeftVisualWidgetType {
  if (slide.layout === 'battle-game' || slide.id === 22) return 'battle-game';
  if (slide.id === 4) return 'svg-project-triangle';
  if (slide.id === 6) return 'svg-standards-hierarchy';
  if (slide.id === 8) return 'svg-pmbok-shift';
  if (slide.id === 9) return 'widget-prince2-governance';
  if (slide.id === 11) return 'svg-ipma-eye';
  if (slide.id === 14) return 'widget-iso-evolution';
  if (slide.id === 16) return 'svg-scrum-loop';
  if (slide.id === 18) return 'case-crisis-dashboard';
  if (slide.id === 19) return 'case-governance-blueprint';
  if (slide.id === 20) return 'svg-case-hybrid-pipeline';
  if (slide.id === 21) return 'case-impact-comparison';

  if (slide.layout === 'comparison-table') {
    return 'static-table';
  }
  if (slide.layout === 'flow-rtl') {
    return 'static-flow';
  }
  return 'static-visual';
}
