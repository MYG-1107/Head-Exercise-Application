const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../app-core.js');

test('sequence recall generator respects length and supplied randomness', () => {
  assert.deepEqual(Core.createSequence({ length: 4, random: () => 0 }), ['●', '●', '●', '●']);
  assert.equal(Core.createSequence({ length: 20, random: () => 0 }).length, 8);
});
test('number recall generator returns digit arrays and clamps length', () => {
  assert.deepEqual(Core.createNumberSequence({ length: 4, random: () => 0.4 }), ['4', '4', '4', '4']);
  assert.equal(Core.createNumberSequence({ length: 2, random: () => 0 }).length, 3);
});
test('recall evaluator reports exact and partial matches', () => {
  assert.equal(Core.evaluateRecall(['a', 'b'], ['a', 'b']).correct, true);
  const partial = Core.evaluateRecall(['a', 'b', 'c'], ['a', 'x', 'c']);
  assert.equal(partial.correct, false);
  assert.equal(partial.correctPositions, 2);
  assert.equal(partial.accuracy, 67);
});
test('pattern questions provide an answer and explanation', () => {
  const question = Core.getPatternQuestion({ random: () => 0 });
  assert.equal(question.answer, '10');
  assert.ok(question.options.includes(question.answer));
  assert.match(question.explanation, /increases by 2/);
  assert.notEqual(question.options, Core.PATTERN_QUESTIONS[0].options);
});
test('focus round includes exactly one target at its answer index', () => {
  const round = Core.createFocusRound({ count: 10, random: () => 0, target: 'X', distractors: ['A', 'B'] });
  assert.equal(round.items.length, 10);
  assert.equal(round.items[round.answerIndex], 'X');
  assert.equal(round.items.filter(item => item === 'X').length, 1);
  assert.equal(round.answerIndex, 0);
});
test('daily plan is stable for a date and references known items', () => {
  const first = Core.getDailyPlan(new Date('2026-12-13T00:00:00Z'));
  const second = Core.getDailyPlan(new Date('2026-12-13T00:00:00Z'));
  assert.deepEqual(first, second);
  assert.ok(Core.GAME_CATALOG.some(item => item.id === first.mentalGameId));
  assert.ok(Core.PHYSICAL_ACTIVITIES.some(item => item.id === first.movementActivityId));
});
test('movement break copy avoids diagnosis and treatment claims', () => {
  assert.equal(Core.PHYSICAL_ACTIVITIES.length, 3);
  assert.ok(Core.PHYSICAL_ACTIVITIES.some(item => /qualified healthcare professional/i.test(item.instructions.join(' '))));
  assert.ok(Core.PHYSICAL_ACTIVITIES.every(item => /not a|does not|no range/i.test(item.note + ' ' + item.instructions.join(' '))));
});
test('duration formatting works for seconds and minutes', () => {
  assert.equal(Core.formatDuration(29), '29 sec');
  assert.equal(Core.formatDuration(90), '1 min 30 sec');
});
