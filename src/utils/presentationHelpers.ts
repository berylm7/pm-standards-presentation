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
  attacker: 'knight' | 'book';
  damage: number;
  correctPercentage: number;
  wrongPercentage: number;
  isCritical: boolean;
}

export type BattleFinalOutcome = 'ongoing' | 'knight-win' | 'book-win' | 'draw';

export interface WaveResolutionResult {
  outcome: BattleDamageOutcome;
  finalOutcome: BattleFinalOutcome;
  attacker: 'knight' | 'book' | 'both';
  struckTarget: 'knight' | 'book' | 'both';
  nextKnightHp: number;
  nextBookHp: number;
  nextKnightWins: number;
  nextBookWins: number;
  appliedDamage: number;
  knightDamageTaken: number;
  bookDamageTaken: number;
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
 * Rule: Starting HP is 100 for both Knight and Book.
 * During Waves 1..7, damage scales deterministically between 10 and 15 points
 * based on voting share, with tie or wrong majority favoring the Book.
 */
export function calculateBattleOutcome(
  correctPercentage: number,
  forceKnightWin?: boolean
): BattleDamageOutcome {
  const clamped = Math.max(0, Math.min(100, Math.round(correctPercentage)));
  const wrongPercentage = 100 - clamped;
  const knightWon = typeof forceKnightWin === 'boolean' ? forceKnightWin : clamped > 50;

  if (knightWon) {
    // Map winning share smoothly onto exact integer range [10..15]
    const scaledShare = Math.max(50, clamped);
    const damage = Math.round(10 + ((scaledShare - 50) / 50) * 5);
    return {
      attacker: 'knight',
      damage: Math.max(10, Math.min(15, damage)),
      correctPercentage: clamped,
      wrongPercentage,
      isCritical: clamped >= 85,
    };
  }

  const scaledWrong = Math.max(50, wrongPercentage);
  const damage = Math.round(10 + ((scaledWrong - 50) / 50) * 5);
  return {
    attacker: 'book',
    damage: Math.max(10, Math.min(15, damage)),
    correctPercentage: clamped,
    wrongPercentage,
    isCritical: wrongPercentage >= 85,
  };
}

/**
 * Resolves a wave's HP & cumulative win counters strictly enforcing all 8 waves:
 * - Waves 1..7: 10..15 HP damage with strict 15 HP minimum floor (no early KO).
 * - Wave 8 (Final): First adds Wave 8's win to knightWins or bookWins (sum === 8), then:
 *   * knightWins > 4 (5+): Knight deals remaining bookHp -> bookHp = 0 (Knight Win).
 *   * knightWins < 4 (<=3): Book deals remaining knightHp -> knightHp = 0 (Book Win).
 *   * knightWins === 4 (4 vs 4): Mutual final clash -> equal 20 HP vs 20 HP (Draw).
 */
export function resolveWaveBattleState(params: {
  knightHp: number;
  bookHp: number;
  knightWins: number;
  bookWins: number;
  correctPercentage: number;
  isFinalWave: boolean;
  knightWonWave?: boolean;
}): WaveResolutionResult {
  const outcome = calculateBattleOutcome(params.correctPercentage, params.knightWonWave);
  const waveWonByKnight = outcome.attacker === 'knight';

  const nextKnightWins = params.knightWins + (waveWonByKnight ? 1 : 0);
  const nextBookWins = params.bookWins + (waveWonByKnight ? 0 : 1);

  if (!params.isFinalWave) {
    // Waves 1..7: 10..15 HP damage, strict 15 HP floor
    if (waveWonByKnight) {
      const nextBookHp = Math.max(15, params.bookHp - outcome.damage);
      const bookDamageTaken = Math.max(0, params.bookHp - nextBookHp);
      return {
        outcome,
        finalOutcome: 'ongoing',
        attacker: 'knight',
        struckTarget: 'book',
        nextKnightHp: params.knightHp,
        nextBookHp,
        nextKnightWins,
        nextBookWins,
        appliedDamage: bookDamageTaken > 0 ? bookDamageTaken : outcome.damage,
        knightDamageTaken: 0,
        bookDamageTaken,
        isFinishingBlow: false,
      };
    }

    const nextKnightHp = Math.max(15, params.knightHp - outcome.damage);
    const knightDamageTaken = Math.max(0, params.knightHp - nextKnightHp);
    return {
      outcome,
      finalOutcome: 'ongoing',
      attacker: 'book',
      struckTarget: 'knight',
      nextKnightHp,
      nextBookHp: params.bookHp,
      nextKnightWins,
      nextBookWins,
      appliedDamage: knightDamageTaken > 0 ? knightDamageTaken : outcome.damage,
      knightDamageTaken,
      bookDamageTaken: 0,
      isFinishingBlow: false,
    };
  }

  // Wave 8 (Final Wave): Decide strictly by total knightWins out of 8
  if (nextKnightWins > 4) {
    const finishingDmg = params.bookHp;
    return {
      outcome,
      finalOutcome: 'knight-win',
      attacker: 'knight',
      struckTarget: 'book',
      nextKnightHp: params.knightHp,
      nextBookHp: 0,
      nextKnightWins,
      nextBookWins,
      appliedDamage: finishingDmg,
      knightDamageTaken: 0,
      bookDamageTaken: finishingDmg,
      isFinishingBlow: true,
    };
  }

  if (nextKnightWins < 4) {
    const finishingDmg = params.knightHp;
    return {
      outcome,
      finalOutcome: 'book-win',
      attacker: 'book',
      struckTarget: 'knight',
      nextKnightHp: 0,
      nextBookHp: params.bookHp,
      nextKnightWins,
      nextBookWins,
      appliedDamage: finishingDmg,
      knightDamageTaken: finishingDmg,
      bookDamageTaken: 0,
      isFinishingBlow: true,
    };
  }

  // 4 vs 4 Draw: mutual clash leaving both at 20 HP vs 20 HP
  const equalHp = 20;
  const knightDamageTaken = Math.max(0, params.knightHp - equalHp);
  const bookDamageTaken = Math.max(0, params.bookHp - equalHp);
  return {
    outcome,
    finalOutcome: 'draw',
    attacker: 'both',
    struckTarget: 'both',
    nextKnightHp: equalHp,
    nextBookHp: equalHp,
    nextKnightWins,
    nextBookWins,
    appliedDamage: Math.max(knightDamageTaken, bookDamageTaken, 12),
    knightDamageTaken,
    bookDamageTaken,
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

export interface StudentRoleAssignment {
  student: string;
  scope: string;
  slidesRange: string;
}

export const SIX_STUDENT_ASSIGNMENTS: StudentRoleAssignment[] = [
  { student: 'الطالب 1', scope: 'المبحث الأول (المطلب 1 و2)', slidesRange: '3 – 4' },
  { student: 'الطالب 2', scope: 'المبحث الأول (المطلب 3) + المبحث الثاني (المطلب 1)', slidesRange: '5 – 6' },
  { student: 'الطالب 3', scope: 'المبحث الثاني (المطلب 2 و3)', slidesRange: '7 – 8' },
  { student: 'الطالب 4', scope: 'المبحث الثالث (المطلب 1 و2)', slidesRange: '9 – 10' },
  { student: 'الطالب 5', scope: 'المقدمة + المبحث الثالث (المطلب 3) + الخاتمة', slidesRange: '2، 11، 16 – 17' },
  { student: 'الطالب 6', scope: 'دراسة الحالة (الجزء النظري + اللعبة التفاعلية)', slidesRange: '12 – 15، 18' },
];

/**
 * Maps each slide (1..18) to a single focused open visual diagram or open comparison table.
 */
export type LeftVisualWidgetType =
  | 'intro-flow'
  | 'project-triangle'
  | 'open-standard-table'
  | 'standards-timeline'
  | 'pmbok-vs-prince2'
  | 'ipma-triad'
  | 'methodology-selection'
  | 'iso-evolution'
  | 'scrum-cycle'
  | 'digital-ai-outlook'
  | 'siemens-challenge'
  | 'siemens-triad'
  | 'siemens-hybrid'
  | 'siemens-impact'
  | 'battle-game'
  | 'conclusion-recs'
  | 'references-summary'
  | 'clean-fallback';

export function getSlideVisualWidgetType(slide: SlideData): LeftVisualWidgetType {
  if (slide.layout === 'battle-game' || slide.id === 18) return 'battle-game';
  if (slide.id === 2) return 'intro-flow';
  if (slide.id === 3) return 'project-triangle';
  if (slide.id === 4) return 'open-standard-table';
  if (slide.id === 5) return 'standards-timeline';
  if (slide.id === 6) return 'pmbok-vs-prince2';
  if (slide.id === 7) return 'ipma-triad';
  if (slide.id === 8) return 'methodology-selection';
  if (slide.id === 9) return 'iso-evolution';
  if (slide.id === 10) return 'scrum-cycle';
  if (slide.id === 11) return 'digital-ai-outlook';
  if (slide.id === 12) return 'siemens-challenge';
  if (slide.id === 13) return 'siemens-triad';
  if (slide.id === 14) return 'siemens-hybrid';
  if (slide.id === 15) return 'siemens-impact';
  if (slide.id === 16) return 'conclusion-recs';
  if (slide.id === 17) return 'references-summary';
  return 'clean-fallback';
}
