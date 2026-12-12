import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_SLIDES, TOTAL_SLIDES_COUNT } from '../data/allSlides';
import { BATTLE_QUESTIONS, VoteOptionKey } from '../data/battleQuestions';
import {
  deriveConciseBullets,
  formatAcademicBreadcrumb,
  calculateBattleOutcome,
  resolveWaveBattleState,
  getSlideVisualWidgetType,
  SIX_STUDENT_ASSIGNMENTS,
} from './presentationHelpers';
import {
  AllSessionVotesMap,
  BattlePlayerProfile,
  PRESENTER_PIN,
  TOTAL_WAVES,
  applyAdvanceFromResult,
  applyIdempotentWaveResolution,
  computeLeaderboard,
  computeTallyFromVoterMap,
  createInitialBattleState,
  didKnightWinTally,
  getPlayerPath,
  getStudentVotePath,
  getWaveVotesCollectionPath,
  validatePlayerName,
} from '../services/battleVoteService';
import {
  BATTLE_AVATARS,
  isValidAvatarId,
  pickRandomAvatarId,
} from '../components/BattleAvatars';

test('Presentation has 18 concise academic slides (3 chapters x 3 reqs + PM@Siemens + Closing + Battle Game) and 6-student distribution', () => {
  assert.equal(ALL_SLIDES.length, 18);
  assert.equal(TOTAL_SLIDES_COUNT, 18);
  assert.equal(SIX_STUDENT_ASSIGNMENTS.length, 6);
  assert.equal(ALL_SLIDES[0].title, 'المرجعيات والمعايير الدولية المعتمدة في إدارة المشاريع');

  // Verify the 3 new third-requirement slides in exact positions (5, 8, 11)
  assert.ok(ALL_SLIDES[4].subSectionTitle?.includes('المطلب الثالث'), 'Slide 5 must be Ch1 Req 3');
  assert.equal(getSlideVisualWidgetType(ALL_SLIDES[4]), 'standards-timeline');
  assert.ok(ALL_SLIDES[7].subSectionTitle?.includes('المطلب الثالث'), 'Slide 8 must be Ch2 Req 3');
  assert.equal(getSlideVisualWidgetType(ALL_SLIDES[7]), 'methodology-selection');
  assert.ok(ALL_SLIDES[10].subSectionTitle?.includes('المطلب الثالث'), 'Slide 11 must be Ch3 Req 3');
  assert.equal(getSlideVisualWidgetType(ALL_SLIDES[10]), 'digital-ai-outlook');

  // Verify Siemens case study (12..15), Closing/Refs (16..17), and Battle Game (18)
  assert.ok(ALL_SLIDES[11].title.includes('سيمنز'), 'Slide 12 must introduce Siemens case study');
  assert.equal(getSlideVisualWidgetType(ALL_SLIDES[14]), 'siemens-impact');
  assert.equal(getSlideVisualWidgetType(ALL_SLIDES[15]), 'conclusion-recs');
  assert.equal(getSlideVisualWidgetType(ALL_SLIDES[16]), 'references-summary');
  assert.equal(ALL_SLIDES[17].layout, 'battle-game', 'Slide 18 must be the Battle of Standards game');

  // Verify exact 6-student mapping across slides 2..18
  const expectedStudents: Record<number, string> = {
    2: 'الطالب 5',
    3: 'الطالب 1',
    4: 'الطالب 1',
    5: 'الطالب 2',
    6: 'الطالب 2',
    7: 'الطالب 3',
    8: 'الطالب 3',
    9: 'الطالب 4',
    10: 'الطالب 4',
    11: 'الطالب 5',
    12: 'الطالب 6',
    13: 'الطالب 6',
    14: 'الطالب 6',
    15: 'الطالب 6',
    16: 'الطالب 5',
    17: 'الطالب 5',
    18: 'الطالب 6',
  };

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
    if (expectedStudents[slide.id]) {
      assert.equal(
        slide.presenterStudent,
        expectedStudents[slide.id],
        `Slide ${slide.id} should be assigned to ${expectedStudents[slide.id]}`
      );
    }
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

test('Battle of Standards has all 10 unique questions with expected correct options', () => {
  assert.equal(BATTLE_QUESTIONS.length, 10);
  assert.equal(TOTAL_WAVES, 10);
  assert.equal(PRESENTER_PIN, '5273');

  const expectedCorrect = ['A', 'B', 'A', 'B', 'A', 'A', 'A', 'A', 'A', 'B'];
  const seenQuestions = new Set<string>();
  BATTLE_QUESTIONS.forEach((q, idx) => {
    assert.equal(q.id, idx + 1);
    assert.equal(q.correctOption, expectedCorrect[idx]);
    assert.ok(q.options.A && q.options.B && q.options.C);
    assert.equal(seenQuestions.has(q.question.trim()), false, `Duplicate question: ${q.question}`);
    seenQuestions.add(q.question.trim());
  });
});

test('Waves 1..9 deal deterministic 8..11 HP damage with strict 15 HP minimum floor', () => {
  const minWin = calculateBattleOutcome(51);
  const maxWin = calculateBattleOutcome(100);
  const minLoss = calculateBattleOutcome(50);
  const maxLoss = calculateBattleOutcome(0);

  assert.equal(minWin.damage, 8);
  assert.equal(maxWin.damage, 11);
  assert.equal(minLoss.damage, 8);
  assert.equal(maxLoss.damage, 11);

  // Tie favors Big Smoke; strict plurality favors CJ
  assert.equal(didKnightWinTally({ A: 20, B: 20, C: 0 }, 'A'), false);
  assert.equal(didKnightWinTally({ A: 0, B: 0, C: 0 }, 'A'), false);
  assert.equal(didKnightWinTally({ A: 16, B: 12, C: 12 }, 'A'), true);
  assert.equal(didKnightWinTally({ A: 21, B: 19, C: 0 }, 'A'), true);

  // Even 9 consecutive 100% wins must floor Big Smoke HP at 15 HP (never 0 before Wave 10)
  let knightHp = 100;
  let bookHp = 100;
  let knightWins = 0;
  let bookWins = 0;
  for (let w = 0; w < 9; w++) {
    const step = resolveWaveBattleState({
      knightHp,
      bookHp,
      knightWins,
      bookWins,
      correctPercentage: 100,
      isFinalWave: false,
      knightWonWave: true,
    });
    knightHp = step.nextKnightHp;
    bookHp = step.nextBookHp;
    knightWins = step.nextKnightWins;
    bookWins = step.nextBookWins;
    assert.ok(bookHp >= 15, `Big Smoke HP must not drop below 15 HP on Wave ${w + 1}`);
    assert.equal(step.finalOutcome, 'ongoing');
  }
  assert.equal(bookHp, 15);
  assert.equal(knightWins, 9);
  assert.equal(bookWins, 0);
});

test('Wave 10 strictly resolves CJ Win (6+), Big Smoke Win (<=4), and Draw (5 vs 5 -> 20 HP vs 20 HP)', () => {
  // Case 1: CJ Win (6+ wins out of 10) -> wipes ALL remaining Big Smoke HP -> 0 HP
  const win = resolveWaveBattleState({
    knightHp: 72,
    bookHp: 38,
    knightWins: 5,
    bookWins: 4,
    correctPercentage: 80,
    isFinalWave: true,
    knightWonWave: true,
  });
  assert.equal(win.finalOutcome, 'knight-win');
  assert.equal(win.nextKnightWins, 6);
  assert.equal(win.nextBookWins, 4);
  assert.equal(win.nextBookHp, 0);
  assert.equal(win.bookDamageTaken, 38);
  assert.equal(win.nextKnightHp, 72);

  // Case 2: Big Smoke Win (<=4 wins out of 10) -> wipes ALL remaining CJ HP -> 0 HP
  const loss = resolveWaveBattleState({
    knightHp: 45,
    bookHp: 68,
    knightWins: 4,
    bookWins: 5,
    correctPercentage: 25,
    isFinalWave: true,
    knightWonWave: false,
  });
  assert.equal(loss.finalOutcome, 'book-win');
  assert.equal(loss.nextKnightWins, 4);
  assert.equal(loss.nextBookWins, 6);
  assert.equal(loss.nextKnightHp, 0);
  assert.equal(loss.knightDamageTaken, 45);
  assert.equal(loss.nextBookHp, 68);

  // Case 3: Draw (5 vs 5) -> mutual clash leaving 20 HP vs 20 HP
  const draw = resolveWaveBattleState({
    knightHp: 54,
    bookHp: 48,
    knightWins: 4,
    bookWins: 5,
    correctPercentage: 75,
    isFinalWave: true,
    knightWonWave: true,
  });
  assert.equal(draw.finalOutcome, 'draw');
  assert.equal(draw.nextKnightWins, 5);
  assert.equal(draw.nextBookWins, 5);
  assert.equal(draw.attacker, 'both');
  assert.equal(draw.struckTarget, 'both');
  assert.equal(draw.nextKnightHp, 20);
  assert.equal(draw.nextBookHp, 20);
});

test('Strict 4-state State Machine, idempotent 10-wave resolution, and isolated 40-voter paths', () => {
  const sessionId = 'sess_test_001';
  assert.equal(
    getWaveVotesCollectionPath(sessionId, 9),
    'sessions/sess_test_001/votes/wave_9'
  );
  assert.equal(
    getStudentVotePath(sessionId, 9, 'v_student_40'),
    'sessions/sess_test_001/votes/wave_9/v_student_40'
  );

  // Simulate 40 simultaneous voters
  const voterMap: Record<string, VoteOptionKey> = {};
  for (let i = 1; i <= 28; i++) voterMap[`v_${i}`] = 'A';
  for (let i = 29; i <= 35; i++) voterMap[`v_${i}`] = 'B';
  for (let i = 36; i <= 40; i++) voterMap[`v_${i}`] = 'C';

  const tally = computeTallyFromVoterMap(voterMap);
  assert.equal(tally.totalVotes, 40);
  assert.equal(tally.percentages.A + tally.percentages.B + tally.percentages.C, 100);

  // Full 10-wave State Machine walkthrough (lobby -> voting -> result -> ... -> finished)
  let state = createInitialBattleState(sessionId);
  assert.equal(state.phase, 'lobby');

  // Start -> Wave 1 voting
  state = { ...state, phase: 'voting', waveIndex: 0 };

  for (let w = 0; w < 10; w++) {
    const q = BATTLE_QUESTIONS[w];
    // Make CJ win 6 waves (0..5) and Big Smoke win 4 waves (6..9)
    const waveVotes: Record<string, VoteOptionKey> = {};
    const targetOption: VoteOptionKey =
      w < 6 ? q.correctOption : q.correctOption === 'A' ? 'C' : 'A';
    for (let i = 1; i <= 40; i++) {
      waveVotes[`v_${i}`] = targetOption;
    }

    const resolved = applyIdempotentWaveResolution(state, sessionId, w, waveVotes, 1_700_000_000_000 + w);
    assert.ok(resolved, `Wave ${w + 1} must resolve cleanly`);
    assert.equal(resolved.phase, 'result');
    assert.ok(resolved.lastResolution?.attackEventId.includes(`_w${w}_`));

    // Idempotency check: attempting to resolve the same wave twice MUST abort (return null)
    const duplicateAttempt = applyIdempotentWaveResolution(
      resolved,
      sessionId,
      w,
      waveVotes,
      1_700_000_000_999
    );
    assert.equal(duplicateAttempt, null, `Duplicate resolution on Wave ${w + 1} must be rejected`);

    const next = applyAdvanceFromResult(resolved, sessionId, w, 1_700_000_001_000 + w);
    assert.ok(next, `Advance from Wave ${w + 1} result must succeed`);
    state = next;
  }

  assert.equal(state.phase, 'finished');
  assert.equal(state.knightWins, 6);
  assert.equal(state.bookWins, 4);
  assert.equal(state.knightWins + state.bookWins, 10);
  assert.equal(state.bookHp, 0);
  assert.equal(state.finalOutcome, 'knight-win');
});

test('Player registration validation, 5 avatars, and 40-player x 10-wave leaderboard ranking', () => {
  assert.equal(BATTLE_AVATARS.length, 5);
  assert.equal(isValidAvatarId(pickRandomAvatarId()), true);
  assert.equal(validatePlayerName('').valid, false);
  assert.equal(validatePlayerName('   ').valid, false);
  assert.equal(validatePlayerName('أ').valid, false);
  assert.equal(validatePlayerName('أحمد').valid, true);
  assert.equal(validatePlayerName('اسم طويل جداً يتجاوز عشرين حرفاً بالتأكيد').valid, false);

  assert.equal(
    getPlayerPath('sess_abc', 'v_player_7'),
    'sessions/sess_abc/players/v_player_7'
  );

  // Edge cases: 0, 1, 2 players (<3 for podium)
  assert.equal(computeLeaderboard({}, {}).length, 0);
  const onePlayer: Record<string, BattlePlayerProfile> = {
    v_only: { voterId: 'v_only', name: 'سارة', avatarId: 'pale-knight', joinedAt: 100 },
  };
  const oneLb = computeLeaderboard(onePlayer, {});
  assert.equal(oneLb.length, 1);
  assert.equal(oneLb[0].correctCount, 0);
  assert.equal(oneLb[0].wrongCount, 10);

  // 40 players x 10 waves stress + tie-break accuracy check
  const playersMap: Record<string, BattlePlayerProfile> = {};
  const allVotes: AllSessionVotesMap = {};
  for (let w = 0; w < 10; w++) allVotes[`wave_${w}`] = {};

  for (let i = 1; i <= 40; i++) {
    const vid = `v_${i}`;
    playersMap[vid] = {
      voterId: vid,
      name: `طالب ${i}`,
      avatarId: BATTLE_AVATARS[i % 5].id,
      joinedAt: 1000 + i,
    };

    // Player 1 & Player 2 both get 10/10, but Player 2 is faster -> Player 2 MUST be Rank #1!
    // Player 3 gets 9/10 -> Rank #3!
    // Others get (i % 9) correct out of 10 (some skip questions)
    const targetCorrect = i === 1 || i === 2 ? 10 : i === 3 ? 9 : i % 9;
    const perQuestionMs = i === 2 ? 1200 : i === 1 ? 2500 : 1500 + i * 50;

    for (let w = 0; w < 10; w++) {
      const correctOpt = BATTLE_QUESTIONS[w].correctOption;
      const wrongOpt: VoteOptionKey = correctOpt === 'A' ? 'C' : 'A';
      if (w < targetCorrect) {
        allVotes[`wave_${w}`][vid] = {
          choice: correctOpt,
          isCorrect: true,
          responseMs: perQuestionMs,
          votedAt: 2000 + w * 1000,
        };
      } else if (i % 4 !== 0) {
        // Some players answer wrong, others skip — both count toward wrongCount = 10 - correctCount
        allVotes[`wave_${w}`][vid] = {
          choice: wrongOpt,
          isCorrect: false,
          responseMs: perQuestionMs,
          votedAt: 2000 + w * 1000,
        };
      }
    }
  }

  const tStart = performance.now();
  const lb = computeLeaderboard(playersMap, allVotes);
  const elapsedMs = performance.now() - tStart;

  assert.equal(lb.length, 40);
  assert.ok(elapsedMs < 25, `Leaderboard computation for 40x10 should be fast, took ${elapsedMs}ms`);

  // Verify Top 3 exact order & tie-break
  assert.equal(lb[0].voterId, 'v_2');
  assert.equal(lb[0].rank, 1);
  assert.equal(lb[0].correctCount, 10);
  assert.equal(lb[0].wrongCount, 0);

  assert.equal(lb[1].voterId, 'v_1');
  assert.equal(lb[1].rank, 2);
  assert.equal(lb[1].correctCount, 10);
  assert.equal(lb[1].wrongCount, 0);

  assert.equal(lb[2].voterId, 'v_3');
  assert.equal(lb[2].rank, 3);
  assert.equal(lb[2].correctCount, 9);
  assert.equal(lb[2].wrongCount, 1);

  // Every player strictly satisfies correctCount + wrongCount === 10 and monotonic sorting
  for (let i = 0; i < lb.length; i++) {
    assert.equal(lb[i].rank, i + 1);
    assert.equal(lb[i].correctCount + lb[i].wrongCount, 10);
    if (i > 0) {
      const prev = lb[i - 1];
      const curr = lb[i];
      assert.ok(
        prev.correctCount > curr.correctCount ||
          (prev.correctCount === curr.correctCount &&
            prev.totalResponseMs <= curr.totalResponseMs),
        `Ranking order violated between #${prev.rank} and #${curr.rank}`
      );
    }
  }

  // Host-Aggregator pattern: advancing from Wave 10 embeds `finalLeaderboard` ONCE inside `battleState`
  const wave10ResultState = {
    ...createInitialBattleState('sess_host_agg'),
    phase: 'result' as const,
    waveIndex: 9,
    knightWins: 7,
    bookWins: 3,
    knightHp: 64,
    bookHp: 0,
    finalOutcome: 'knight-win' as const,
  };
  assert.deepEqual(createInitialBattleState('sess_init').finalLeaderboard, []);

  const finishedState = applyAdvanceFromResult(
    wave10ResultState,
    'sess_host_agg',
    9,
    999999,
    lb
  );
  assert.ok(finishedState, 'Wave 10 advance must transition to finished');
  assert.equal(finishedState.phase, 'finished');
  assert.equal(finishedState.finalLeaderboard.length, 40);
  assert.equal(finishedState.finalLeaderboard[0].voterId, 'v_2');
  assert.equal(finishedState.finalLeaderboard[1].voterId, 'v_1');
  assert.equal(finishedState.finalLeaderboard[2].voterId, 'v_3');
});
