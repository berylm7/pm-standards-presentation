import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_SLIDES, TOTAL_SLIDES_COUNT } from '../data/allSlides';
import { BATTLE_QUESTIONS } from '../data/battleQuestions';
import {
  deriveConciseBullets,
  formatAcademicBreadcrumb,
  calculateBattleOutcome,
  resolveWaveBattleState,
  getSlideVisualWidgetType,
} from './presentationHelpers';
import {
  PRESENTER_PIN,
  computeRemainingWaveSeconds,
  computeTallyFromVoterMap,
  createLocalInitialState,
  resolveWaveLocally,
  WAVE_DURATION_MS,
  RESOLVE_DURATION_MS,
} from '../services/battleVoteService';

test('Presentation has 15 concise academic slides (1..15) with Siemens PM@Siemens case study and exact cover title', () => {
  assert.equal(ALL_SLIDES.length, 15);
  assert.equal(TOTAL_SLIDES_COUNT, 15);
  assert.equal(ALL_SLIDES[0].title, 'المرجعيات والمعايير الدولية المعتمدة في إدارة المشاريع');
  assert.ok(ALL_SLIDES[8].title.includes('سيمنز'), 'Slide 9 must introduce Siemens case study');
  assert.equal(ALL_SLIDES[12].layout, 'battle-game', 'Slide 13 must be the Battle of Standards game');

  ALL_SLIDES.forEach((slide, idx) => {
    assert.equal(slide.id, idx + 1, `Slide at index ${idx} should have id ${idx + 1}`);
    assert.ok(slide.title && slide.title.trim().length > 0, `Slide ${slide.id} must have a title`);
    assert.ok(
      slide.sectionTitle && slide.sectionTitle.trim().length > 0,
      `Slide ${slide.id} must have a sectionTitle`
    );
    assert.ok(
      slide.presenterStudent && slide.presenterStudent.trim().length > 0,
      `Slide ${slide.id} must have a presenterStudent badge`
    );
  });
});

test('Zero duplicate slide titles across the entire presentation', () => {
  const seenTitles = new Set<string>();
  for (const slide of ALL_SLIDES) {
    const normalized = slide.title.trim();
    assert.equal(
      seenTitles.has(normalized),
      false,
      `Duplicate slide title found on slide ${slide.id}: ${normalized}`
    );
    seenTitles.add(normalized);
  }
});

test('Zero legacy CRM, Steam, Paid Ads, or Phantom Blade references remain in slide content', () => {
  const forbidden = [
    'CRM',
    'E-CRM',
    'Valve',
    'Steam',
    'Phantom Blade',
    'S-GAME',
    'Wishlist',
    'ROAS',
    'Meta Ads',
    'TikTok',
    'Pixel',
    'CAPI',
    'Salesforce',
    'HubSpot',
    'Elden Ring',
    'حملة اعلانية',
  ];
  const serialized = JSON.stringify(ALL_SLIDES);
  for (const term of forbidden) {
    assert.equal(
      serialized.includes(term),
      false,
      `Forbidden legacy term found in slides: ${term}`
    );
  }
});

test('Every slide produces 3 to 4 distinct concise subheading items with zero intra-slide text duplication', () => {
  for (const slide of ALL_SLIDES) {
    const bullets = deriveConciseBullets(slide);
    assert.ok(
      bullets.length >= 3 && bullets.length <= 4,
      `Slide ${slide.id} should have 3-4 concise bullets, got ${bullets.length}`
    );

    const cardTitles = new Set<string>();
    const cardExplanations = new Set<string>();

    bullets.forEach((b, i) => {
      assert.ok(b.title.trim().length > 0, `Slide ${slide.id} bullet ${i} missing title`);
      assert.ok(
        b.microExplanation.trim().length > 0,
        `Slide ${slide.id} bullet ${i} missing microExplanation`
      );
      assert.notEqual(
        b.title.trim(),
        b.microExplanation.trim(),
        `Slide ${slide.id} bullet ${i} title and microExplanation must not be identical`
      );

      assert.equal(
        cardTitles.has(b.title.trim()),
        false,
        `Slide ${slide.id} has duplicate subheading title: ${b.title}`
      );
      cardTitles.add(b.title.trim());

      assert.equal(
        cardExplanations.has(b.microExplanation.trim()),
        false,
        `Slide ${slide.id} has duplicate subheading explanation: ${b.microExplanation}`
      );
      cardExplanations.add(b.microExplanation.trim());
    });

    const breadcrumb = formatAcademicBreadcrumb(slide);
    assert.ok(breadcrumb.length > 3, `Slide ${slide.id} must have a valid breadcrumb`);

    const widgetType = getSlideVisualWidgetType(slide);
    assert.ok(widgetType.length > 0, `Slide ${slide.id} must map to a valid visual widget`);
  }
});

test('Battle of Standards has all 8 unique questions with expected correct options', () => {
  assert.equal(BATTLE_QUESTIONS.length, 8);
  const expectedCorrect = ['A', 'B', 'A', 'B', 'A', 'A', 'A', 'A'];
  const seenQuestions = new Set<string>();
  BATTLE_QUESTIONS.forEach((q, idx) => {
    assert.equal(q.id, idx + 1);
    assert.equal(q.correctOption, expectedCorrect[idx]);
    assert.ok(q.options.A && q.options.B && q.options.C);
    assert.equal(seenQuestions.has(q.question.trim()), false, `Duplicate question: ${q.question}`);
    seenQuestions.add(q.question.trim());
  });
});

test('Waves 1..7 deal 10%..16% damage with strict 15% HP floor (no early KO)', () => {
  const minWin = calculateBattleOutcome(51);
  const maxWin = calculateBattleOutcome(100);
  const minLoss = calculateBattleOutcome(50);
  const maxLoss = calculateBattleOutcome(0);

  assert.equal(minWin.damage, 10);
  assert.equal(maxWin.damage, 16);
  assert.equal(minLoss.damage, 10);
  assert.equal(maxLoss.damage, 16);

  // Even 7 consecutive 100% wins must floor Book HP at 15% (never 0% before Wave 8)
  let knightHp = 100;
  let zombieHp = 100;
  let correct = 0;
  let wrong = 0;
  for (let w = 0; w < 7; w++) {
    const step = resolveWaveBattleState({
      knightHp,
      zombieHp,
      correctAnswersCount: correct,
      wrongAnswersCount: wrong,
      correctPercentage: 100,
      isFinalWave: false,
    });
    knightHp = step.nextKnightHp;
    zombieHp = step.nextZombieHp;
    correct = step.nextCorrectAnswersCount;
    wrong = step.nextWrongAnswersCount;
    assert.ok(zombieHp >= 15, `Book HP must not drop below 15% on Wave ${w + 1}`);
    assert.equal(step.finalOutcome, 'ongoing');
  }
  assert.equal(zombieHp, 15);
  assert.equal(correct, 7);
});

test('Wave 8 strictly resolves Win (5+), Loss (<=3), and Epic Draw (4 vs 4)', () => {
  // Case 1: Win (5+ correct) -> wipes ALL remaining Book HP (e.g. 60% -> 0%)
  const win = resolveWaveBattleState({
    knightHp: 72,
    zombieHp: 60,
    correctAnswersCount: 4,
    wrongAnswersCount: 3,
    correctPercentage: 80, // Wave 8 correct -> total 5 correct!
    isFinalWave: true,
  });
  assert.equal(win.finalOutcome, 'knight-win');
  assert.equal(win.nextCorrectAnswersCount, 5);
  assert.equal(win.nextZombieHp, 0);
  assert.equal(win.zombieDamageTaken, 60);
  assert.equal(win.nextKnightHp, 72);

  // Case 2: Loss (<=3 correct) -> wipes ALL remaining Knight HP (e.g. 50% -> 0%)
  const loss = resolveWaveBattleState({
    knightHp: 50,
    zombieHp: 68,
    correctAnswersCount: 3,
    wrongAnswersCount: 4,
    correctPercentage: 25, // Wave 8 wrong -> total 3 correct, 5 wrong!
    isFinalWave: true,
  });
  assert.equal(loss.finalOutcome, 'zombie-win');
  assert.equal(loss.nextCorrectAnswersCount, 3);
  assert.equal(loss.nextKnightHp, 0);
  assert.equal(loss.knightDamageTaken, 50);
  assert.equal(loss.nextZombieHp, 68);

  // Case 3: Epic Draw (4 correct vs 4 wrong) -> mutual clash, equal 20% vs 20%
  const draw = resolveWaveBattleState({
    knightHp: 54,
    zombieHp: 48,
    correctAnswersCount: 3,
    wrongAnswersCount: 4,
    correctPercentage: 75, // Wave 8 correct -> total 4 correct, 4 wrong!
    isFinalWave: true,
  });
  assert.equal(draw.finalOutcome, 'draw');
  assert.equal(draw.nextCorrectAnswersCount, 4);
  assert.equal(draw.nextWrongAnswersCount, 4);
  assert.equal(draw.attacker, 'both');
  assert.equal(draw.struckTarget, 'both');
  assert.equal(draw.nextKnightHp, 20);
  assert.equal(draw.nextZombieHp, 20);
});

test('Strict 10s timer calculation, PIN 5273, and 35-voter independent map tally', () => {
  assert.equal(PRESENTER_PIN, '5273');
  assert.equal(WAVE_DURATION_MS, 10_000);
  assert.equal(RESOLVE_DURATION_MS, 4_000);

  const t0 = 1_700_000_000_000;
  assert.equal(computeRemainingWaveSeconds(t0, t0), 10);
  assert.equal(computeRemainingWaveSeconds(t0, t0 + 999), 10);
  assert.equal(computeRemainingWaveSeconds(t0, t0 + 1000), 9);
  assert.equal(computeRemainingWaveSeconds(t0, t0 + 9500), 1);
  assert.equal(computeRemainingWaveSeconds(t0, t0 + 10000), 0);
  assert.equal(computeRemainingWaveSeconds(t0, t0 + 14000), 0);

  const voterMap: Record<string, 'A' | 'B' | 'C'> = {};
  for (let i = 1; i <= 25; i++) voterMap[`v_${i}`] = 'A';
  for (let i = 26; i <= 32; i++) voterMap[`v_${i}`] = 'B';
  for (let i = 33; i <= 35; i++) voterMap[`v_${i}`] = 'C';

  const tally = computeTallyFromVoterMap(voterMap);
  assert.equal(tally.totalVotes, 35);
  assert.equal(tally.percentages.A + tally.percentages.B + tally.percentages.C, 100);

  const init = createLocalInitialState(1);
  const resolved = resolveWaveLocally({ ...init, phase: 'voting', waveIndex: 0 }, 'A', t0);
  assert.equal(resolved.phase, 'resolving');
  assert.equal(resolved.zombieHp, 84); // 100 - 16 = 84%
  assert.equal(resolved.correctAnswersCount, 1);
  assert.equal(resolved.wrongAnswersCount, 0);
});
