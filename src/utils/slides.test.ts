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
  computeTallyFromVoterMap,
  createLocalInitialState,
  resolveWaveLocally,
  WAVE_DURATION_MS,
  RESOLVE_DURATION_MS,
} from '../services/battleVoteService';

test('Presentation has 24 academic slides with sequential IDs 1..24 and exact cover title', () => {
  assert.equal(ALL_SLIDES.length, 24);
  assert.equal(TOTAL_SLIDES_COUNT, 24);
  assert.equal(ALL_SLIDES[0].title, 'المرجعيات والمعايير الدولية المعتمدة في إدارة المشاريع');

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

test('Battle damage scales between 25 and 40 HP and Wave 8 guarantees decisive 0 HP finish', () => {
  const minWin = calculateBattleOutcome(51);
  const maxWin = calculateBattleOutcome(100);
  const tieLoss = calculateBattleOutcome(50);
  const maxLoss = calculateBattleOutcome(0);

  assert.equal(minWin.attacker, 'knight');
  assert.equal(minWin.damage, 25);
  assert.equal(maxWin.attacker, 'knight');
  assert.equal(maxWin.damage, 40);
  assert.equal(maxWin.isCritical, true);

  assert.equal(tieLoss.attacker, 'zombie');
  assert.equal(tieLoss.damage, 25);
  assert.equal(maxLoss.attacker, 'zombie');
  assert.equal(maxLoss.damage, 40);

  const finalLowerHpKO = resolveWaveBattleState({
    knightHp: 75,
    zombieHp: 70,
    correctPercentage: 60,
    isFinalWave: true,
  });
  assert.equal(finalLowerHpKO.isFinishingBlow, true);
  assert.equal(finalLowerHpKO.nextZombieHp, 0);
  assert.equal(finalLowerHpKO.nextKnightHp, 75);

  const finalTieKO = resolveWaveBattleState({
    knightHp: 70,
    zombieHp: 45,
    correctPercentage: 50,
    isFinalWave: true,
  });
  assert.equal(finalTieKO.isFinishingBlow, true);
  assert.equal(finalTieKO.nextKnightHp, 0);
  assert.equal(finalTieKO.nextZombieHp, 45);
});

test('Unified 10s battle timer, PIN 5273, and 35-voter independent map tally resolve accurately', () => {
  assert.equal(PRESENTER_PIN, '5273');
  assert.equal(WAVE_DURATION_MS, 10_000);
  assert.equal(RESOLVE_DURATION_MS, 4_000);

  // Simulate 35 simultaneous voters writing to independent voterId keys
  const voterMap: Record<string, 'A' | 'B' | 'C'> = {};
  for (let i = 1; i <= 25; i++) voterMap[`v_${i}`] = 'A';
  for (let i = 26; i <= 32; i++) voterMap[`v_${i}`] = 'B';
  for (let i = 33; i <= 35; i++) voterMap[`v_${i}`] = 'C';

  const tally = computeTallyFromVoterMap(voterMap);
  assert.equal(tally.totalVotes, 35);
  assert.equal(tally.counts.A, 25);
  assert.equal(tally.counts.B, 7);
  assert.equal(tally.counts.C, 3);
  assert.equal(tally.percentages.A + tally.percentages.B + tally.percentages.C, 100);

  const init = createLocalInitialState(1);
  assert.equal(init.knightHp, 100);
  assert.equal(init.zombieHp, 100);
  assert.equal(init.phase, 'lobby');

  const resolved = resolveWaveLocally({ ...init, phase: 'voting', waveIndex: 0 }, 'A', Date.now());
  assert.equal(resolved.phase, 'resolving');
  assert.equal(resolved.lastResolution?.attacker, 'knight');
  assert.equal(resolved.lastResolution?.damage, 40);
  assert.equal(resolved.zombieHp, 60);
  assert.equal(resolved.knightHp, 100);
});
