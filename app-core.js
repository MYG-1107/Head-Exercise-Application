/* Pure exercise definitions and deterministic helpers. No DOM, storage, camera, or network access. */
(function attachCore(root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.HeadExerciseCore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function factory() {
  "use strict";

  const SYMBOLS = Object.freeze(["●", "▲", "■", "◆", "★", "♥"]);
  const GAME_CATALOG = Object.freeze([
    { id: "sequence", title: "Sequence recall", description: "Remember a short sequence of symbols and repeat it in order.", category: "Memory" },
    { id: "number", title: "Number recall", description: "Remember a short digit sequence and enter it when ready.", category: "Memory" },
    { id: "pattern", title: "Pattern challenge", description: "Choose the next item in a simple number pattern.", category: "Logic" },
    { id: "focus", title: "Focus finder", description: "Find one target symbol among a group of distractors.", category: "Attention" }
  ]);

  const PATTERN_QUESTIONS = Object.freeze([
    { prompt: "2, 4, 6, 8, ?", options: ["9", "10", "12", "14"], answer: "10", explanation: "The sequence increases by 2 each time." },
    { prompt: "5, 10, 15, 20, ?", options: ["22", "24", "25", "30"], answer: "25", explanation: "The sequence increases by 5 each time." },
    { prompt: "3, 6, 12, 24, ?", options: ["30", "36", "42", "48"], answer: "48", explanation: "Each number is doubled." },
    { prompt: "1, 1, 2, 3, 5, ?", options: ["6", "7", "8", "10"], answer: "8", explanation: "Each term is the sum of the two previous terms." },
    { prompt: "20, 18, 16, 14, ?", options: ["8", "10", "12", "13"], answer: "12", explanation: "The sequence decreases by 2 each time." },
    { prompt: "1, 4, 9, 16, ?", options: ["20", "24", "25", "36"], answer: "25", explanation: "These are square numbers: 1², 2², 3², 4², then 5²." }
  ]);

  const PHYSICAL_ACTIVITIES = Object.freeze([
    {
      id: "screen-rest",
      title: "Screen rest",
      category: "General comfort break",
      durationSeconds: 30,
      summary: "Take a short break from looking at the screen.",
      instructions: [
        "Pause your screen activity and settle into a comfortable seated or standing position.",
        "Look away from the screen at something comfortably distant.",
        "Blink normally and let your shoulders rest naturally.",
        "Return to your task when you feel ready."
      ],
      note: "This is a general screen break, not a treatment or exercise prescription."
    },
    {
      id: "comfortable-reset",
      title: "Comfortable reset",
      category: "General comfort break",
      durationSeconds: 60,
      summary: "Pause, settle and notice whether your position feels comfortable.",
      instructions: [
        "Choose a stable, comfortable seated or standing position.",
        "Let your shoulders rest naturally and keep your head and neck in a comfortable, neutral position.",
        "Breathe normally; there is no need to hold your breath or force a stretch.",
        "Finish the break or return to your usual activity when ready."
      ],
      note: "No range-of-motion target is set. Do not push into discomfort."
    },
    {
      id: "personal-plan",
      title: "Personal movement-plan timer",
      category: "User-directed timer",
      durationSeconds: 60,
      summary: "Use a timer while following movement guidance already provided to you.",
      instructions: [
        "Use only movements and limits already recommended for you by a qualified healthcare professional.",
        "The timer does not choose, prescribe or verify a movement.",
        "Stay within your own previously advised comfortable limits.",
        "Stop the activity if you experience pain, dizziness, numbness, weakness or other concerning symptoms."
      ],
      note: "This timer is not a substitute for professional assessment or an individualized exercise plan."
    }
  ]);

  function boundedRandom(random) {
    const value = Number(random());
    if (!Number.isFinite(value) || value <= 0) return 0;
    return Math.min(value, 0.999999999);
  }
  function boundedInteger(value, fallback, min, max) {
    const number = Number(value);
    return Number.isInteger(number) ? Math.min(max, Math.max(min, number)) : fallback;
  }
  function createSequence(options = {}) {
    const random = typeof options.random === "function" ? options.random : Math.random;
    const symbols = Array.isArray(options.symbols) && options.symbols.length ? options.symbols : SYMBOLS;
    const length = boundedInteger(options.length, 4, 2, 8);
    return Array.from({ length }, () => symbols[Math.floor(boundedRandom(random) * symbols.length)]);
  }
  function createNumberSequence(options = {}) {
    const random = typeof options.random === "function" ? options.random : Math.random;
    const length = boundedInteger(options.length, 4, 3, 8);
    return Array.from({ length }, () => String(Math.floor(boundedRandom(random) * 10)));
  }
  function evaluateRecall(expected, actual) {
    const target = Array.isArray(expected) ? expected.map(String) : [];
    const answer = Array.isArray(actual) ? actual.map(String) : [];
    const correctPositions = target.reduce((count, item, index) => count + (answer[index] === item ? 1 : 0), 0);
    return Object.freeze({
      correct: target.length > 0 && target.length === answer.length && correctPositions === target.length,
      correctPositions,
      totalPositions: target.length,
      accuracy: target.length ? Math.round((correctPositions / target.length) * 100) : 0
    });
  }
  function getPatternQuestion(options = {}) {
    const random = typeof options.random === "function" ? options.random : Math.random;
    const question = PATTERN_QUESTIONS[Math.floor(boundedRandom(random) * PATTERN_QUESTIONS.length)];
    return Object.freeze({ prompt: question.prompt, options: question.options.slice(), answer: question.answer, explanation: question.explanation });
  }
  function createFocusRound(options = {}) {
    const random = typeof options.random === "function" ? options.random : Math.random;
    const count = boundedInteger(options.count, 12, 5, 24);
    const target = String(options.target || "★");
    const distractors = Array.isArray(options.distractors) && options.distractors.length
      ? options.distractors.map(String).filter(item => item !== target)
      : SYMBOLS.filter(item => item !== target);
    const safeDistractors = distractors.length ? distractors : ["●"];
    const answerIndex = Math.floor(boundedRandom(random) * count);
    const items = Array.from({ length: count }, () => safeDistractors[Math.floor(boundedRandom(random) * safeDistractors.length)]);
    items[answerIndex] = target;
    return Object.freeze({ target, answerIndex, items: Object.freeze(items) });
  }
  function getDailyPlan(date = new Date()) {
    const safeDate = date instanceof Date && !Number.isNaN(date.getTime()) ? date : new Date();
    const day = Math.floor(Date.UTC(safeDate.getUTCFullYear(), safeDate.getUTCMonth(), safeDate.getUTCDate()) / 86400000);
    return Object.freeze({
      dateKey: safeDate.toISOString().slice(0, 10),
      mentalGameId: GAME_CATALOG[((day % GAME_CATALOG.length) + GAME_CATALOG.length) % GAME_CATALOG.length].id,
      movementActivityId: PHYSICAL_ACTIVITIES[((day % PHYSICAL_ACTIVITIES.length) + PHYSICAL_ACTIVITIES.length) % PHYSICAL_ACTIVITIES.length].id
    });
  }
  function formatDuration(seconds) {
    const value = Math.max(0, Math.floor(Number(seconds) || 0));
    const minutes = Math.floor(value / 60);
    const remainder = value % 60;
    return minutes ? minutes + " min " + remainder + " sec" : remainder + " sec";
  }

  return Object.freeze({
    SYMBOLS, GAME_CATALOG, PATTERN_QUESTIONS, PHYSICAL_ACTIVITIES,
    createSequence, createNumberSequence, evaluateRecall, getPatternQuestion,
    createFocusRound, getDailyPlan, formatDuration
  });
});
