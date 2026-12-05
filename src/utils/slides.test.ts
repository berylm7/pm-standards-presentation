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
import { generateQrMatrix } from './qrCode';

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

  // Wave 8 Finishing Blow when both sides still > 0 HP after regular hit
  const finalLowerHpKO = resolveWaveBattleState({
    knightHp: 75,
    zombieHp: 70,
    correctPercentage: 60, // Knight deals 28 -> zombie would be 42 (> 0)
    isFinalWave: true,
  });
  assert.equal(finalLowerHpKO.isFinishingBlow, true);
  assert.equal(finalLowerHpKO.nextZombieHp, 0);
  assert.equal(finalLowerHpKO.nextKnightHp, 75);

  // Wave 8 Finishing Blow on exact HP tie -> defender of Wave 8 drops to 0 HP
  const finalTieKO = resolveWaveBattleState({
    knightHp: 70,
    zombieHp: 45,
    correctPercentage: 50, // Zombie deals 25 -> knight would be 45 (tie with zombie 45)
    isFinalWave: true,
  });
  assert.equal(finalTieKO.isFinishingBlow, true);
  assert.equal(finalTieKO.nextKnightHp, 0);
  assert.equal(finalTieKO.nextZombieHp, 45);
});

test('Offline QR code generator creates valid square matrix with finder patterns', () => {
  const matrix = generateQrMatrix('https://pm-standards.vercel.app/vote?session=PM2026');
  assert.ok(matrix.length >= 25 && matrix.length <= 45);
  assert.equal(matrix.length, matrix[0].length);
  // Top-left finder corner (0,0) and inner core (3,3) must be dark
  assert.equal(matrix[0][0], true);
  assert.equal(matrix[3][3], true);
  // Top-right finder corner must be dark
  assert.equal(matrix[0][matrix.length - 1], true);
  // Bottom-left finder corner must be dark
  assert.equal(matrix[matrix.length - 1][0], true);
});
