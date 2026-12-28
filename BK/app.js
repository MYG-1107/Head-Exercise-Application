(() => {
  "use strict";
  document.addEventListener("DOMContentLoaded", () => {
    const root = document.getElementById("app-root");
    if (!root || !window.HeadExerciseCore || !window.HeadExerciseStorage) return;
    const Core = window.HeadExerciseCore;
    const store = window.HeadExerciseStorage.createStore(safeLocalStorage());
    const $ = id => document.getElementById(id);
    const state = { game: null, routine: null, routineTimer: null };

    function safeLocalStorage() {
      try {
        const storage = window.localStorage;
        const probe = "__head_exercise_storage_test__";
        storage.setItem(probe, "1");
        storage.removeItem(probe);
        return storage;
      } catch (_) { return null; }
    }
    function make(tag, className, text) {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (text !== undefined) node.textContent = String(text);
      return node;
    }
    function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }
    function setView(view) {
      const allowed = ["home", "mind", "movement", "progress"];
      const selected = allowed.includes(view) ? view : "home";
      document.querySelectorAll('[role="tab"][data-view]').forEach(button => {
        const active = button.dataset.view === selected;
        button.setAttribute("aria-selected", String(active));
        button.tabIndex = active ? 0 : -1;
      });
      document.querySelectorAll("[data-panel]").forEach(panel => { panel.hidden = panel.dataset.panel !== selected; });
      if (selected === "progress") renderHistory();
      if (selected === "home") renderDashboard();
      const tab = document.querySelector('[role="tab"][data-view="' + selected + '"]');
      if (tab) tab.focus({ preventScroll: true });
    }
    function history() { return store.listSessions(); }
    function makeId() {
      return window.crypto && typeof window.crypto.randomUUID === "function"
        ? window.crypto.randomUUID()
        : "session-" + Date.now() + "-" + Math.floor(Math.random() * 1000000);
    }
    function saveSession(type, activityId, title, startedAt, score = null, maxScore = null) {
      store.saveSession({
        id: makeId(), type, activityId, title, completedAt: new Date().toISOString(),
        durationSeconds: Math.max(0, Math.round((Date.now() - startedAt) / 1000)), score, maxScore
      });
      updateStorageNotice();
      renderDashboard();
      renderHistory();
    }
    function updateStorageNotice() {
      $("storage-notice").textContent = store.isPersistent()
        ? "Your activity summaries are saved only in this browser on this device. You can export or clear them in Progress."
        : "Browser storage is unavailable. The app still works, but activity history may not remain after you close this page.";
    }
    function updateStats() {
      const sessions = history();
      $("stat-mental").textContent = String(sessions.filter(item => item.type === "mental").length);
      $("stat-movement").textContent = String(sessions.filter(item => item.type === "movement").length);
      $("stat-minutes").textContent = String(Math.round(sessions.reduce((sum, item) => sum + item.durationSeconds, 0) / 60));
    }
    function renderDashboard() {
      updateStats();
      const plan = Core.getDailyPlan();
      const game = Core.GAME_CATALOG.find(item => item.id === plan.mentalGameId) || Core.GAME_CATALOG[0];
      const activity = Core.PHYSICAL_ACTIVITIES.find(item => item.id === plan.movementActivityId) || Core.PHYSICAL_ACTIVITIES[0];
      $("daily-game-title").textContent = game.title;
      $("daily-game-description").textContent = game.description;
      $("daily-activity-title").textContent = activity.title;
      $("daily-activity-description").textContent = activity.summary;
      $("daily-game-start").dataset.startGame = game.id;
      $("daily-activity-start").dataset.routine = activity.id;
    }
    function setGameMessage(message) {
      const status = $("game-status");
      if (status) status.textContent = message;
    }
    function appendButton(parent, label, className, dataName, dataValue) {
      const button = make("button", className || "button button-secondary", label);
      button.type = "button";
      if (dataName) button.dataset[dataName] = dataValue;
      parent.appendChild(button);
      return button;
    }
    function renderGameStartPanel(title, description) {
      const stage = $("game-stage");
      clear(stage);
      stage.appendChild(make("h3", "game-title", title));
      stage.appendChild(make("p", "game-description", description));
      stage.appendChild(make("p", "game-status", "Your round is ready."));
    }
    function startGame(kind) {
      const spec = Core.GAME_CATALOG.find(item => item.id === kind);
      if (!spec) return;
      state.game = { kind, startedAt: Date.now(), expected: [], answer: [], question: null, focus: null, attempts: 0 };
      const stage = $("game-stage");
      clear(stage);
      stage.appendChild(make("h3", "game-title", spec.title));
      stage.appendChild(make("p", "game-description", spec.description));
      const status = make("p", "game-status");
      status.id = "game-status";
      status.setAttribute("role", "status");
      status.setAttribute("aria-live", "polite");
      stage.appendChild(status);

      if (kind === "sequence") {
        state.game.expected = Core.createSequence({ length: 4 });
        setGameMessage("Memorize this sequence, then choose “Hide sequence”.");
        stage.appendChild(make("div", "sequence-display", state.game.expected.join(" ")));
        appendButton(stage, "Hide sequence and answer", "button button-primary", "hideSequence", "true");
      } else if (kind === "number") {
        state.game.expected = Core.createNumberSequence({ length: 4 });
        setGameMessage("Remember these digits. Hide them when you are ready.");
        stage.appendChild(make("div", "sequence-display number-sequence", state.game.expected.join("")));
        appendButton(stage, "Hide number and answer", "button button-primary", "hideNumber", "true");
      } else if (kind === "pattern") {
        state.game.question = Core.getPatternQuestion();
        setGameMessage("Choose the next item in the sequence.");
        stage.appendChild(make("div", "pattern-prompt", state.game.question.prompt));
        const choices = make("div", "choice-grid");
        state.game.question.options.forEach(option => appendButton(choices, option, "choice-button", "patternAnswer", option));
        stage.appendChild(choices);
      } else if (kind === "focus") {
        state.game.focus = Core.createFocusRound();
        setGameMessage("Find and select the target symbol: " + state.game.focus.target);
        const grid = make("div", "focus-grid");
        state.game.focus.items.forEach((symbol, index) => appendButton(grid, symbol, "focus-cell", "focusIndex", String(index)));
        stage.appendChild(grid);
        state.game.focus.items.forEach((symbol, index) => grid.children[index].setAttribute("aria-label", "Symbol " + (index + 1)));
      }
    }
    function renderSequenceAnswer() {
      const stage = $("game-stage");
      clear(stage);
      stage.appendChild(make("h3", "game-title", "Sequence recall"));
      stage.appendChild(make("p", "game-description", "Select the symbols in the order you remember."));
      const status = make("p", "game-status", "Your answer: none");
      status.id = "game-status";
      status.setAttribute("role", "status");
      status.setAttribute("aria-live", "polite");
      stage.appendChild(status);
      const preview = make("p", "answer-preview", "");
      preview.id = "answer-preview";
      stage.appendChild(preview);
      const choices = make("div", "symbol-grid");
      Core.SYMBOLS.forEach(symbol => appendButton(choices, symbol, "choice-button symbol-choice", "recallSymbol", symbol));
      stage.appendChild(choices);
      appendButton(stage, "Clear answer", "button button-secondary", "clearAnswer", "true");
    }
    function renderNumberAnswer() {
      const stage = $("game-stage");
      clear(stage);
      stage.appendChild(make("h3", "game-title", "Number recall"));
      stage.appendChild(make("p", "game-description", "Enter the four digits in the same order."));
      const status = make("p", "game-status", "Your number is hidden. Enter your answer.");
      status.id = "game-status";
      status.setAttribute("role", "status");
      status.setAttribute("aria-live", "polite");
      stage.appendChild(status);
      const form = make("form", "number-answer-form");
      form.id = "number-answer-form";
      const input = make("input", "number-answer");
      input.id = "number-answer";
      input.name = "number-answer";
      input.type = "text";
      input.inputMode = "numeric";
      input.pattern = "[0-9]{4}";
      input.maxLength = 4;
      input.minLength = 4;
      input.required = true;
      input.autocomplete = "off";
      input.setAttribute("aria-label", "Enter the four digits");
      form.appendChild(input);
      const submit = make("button", "button button-primary", "Check answer");
      submit.type = "submit";
      form.appendChild(submit);
      stage.appendChild(form);
      input.focus();
    }
    function finishGame(correct, score, maxScore, feedback) {
      if (!state.game) return;
      const game = state.game;
      const title = (Core.GAME_CATALOG.find(item => item.id === game.kind) || {}).title || "Mental challenge";
      saveSession("mental", game.kind, title, game.startedAt, score, maxScore);
      state.game = null;
      const stage = $("game-stage");
      clear(stage);
      stage.appendChild(make("h3", "game-title", correct ? "Well done" : "Round complete"));
      stage.appendChild(make("p", "game-result " + (correct ? "success" : "neutral"), feedback));
      stage.appendChild(make("p", "game-description", "This is a simple game result, not a measure of intelligence or a health assessment."));
      appendButton(stage, "Try another round", "button button-primary", "restartGame", game.kind);
      appendButton(stage, "Explore other challenges", "button button-secondary", "chooseGames", "true");
    }
    function handleSequenceSymbol(symbol) {
      if (!state.game || state.game.kind !== "sequence") return;
      state.game.answer.push(symbol);
      $("answer-preview").textContent = "Your answer: " + state.game.answer.join(" ");
      const result = Core.evaluateRecall(state.game.expected, state.game.answer);
      if (state.game.answer.length >= state.game.expected.length) {
        finishGame(result.correct, result.correctPositions, result.totalPositions,
          result.correct ? "You recalled the full sequence." : "You matched " + result.correctPositions + " of " + result.totalPositions + " positions.");
      } else setGameMessage("Select " + (state.game.expected.length - state.game.answer.length) + " more symbol(s).");
    }
    function renderHistory() {
      const list = $("history-list");
      clear(list);
      const sessions = history();
      if (!sessions.length) {
        list.appendChild(make("p", "empty-state", "No completed activities yet. Try a mental challenge or a movement break to begin."));
      } else {
        sessions.slice(0, 30).forEach(session => {
          const item = make("article", "history-item");
          const main = make("div", "history-main");
          main.appendChild(make("strong", "", session.title));
          const dateText = new Date(session.completedAt).toLocaleString();
          main.appendChild(make("span", "history-meta", (session.type === "mental" ? "Mental challenge" : "Movement break") + " · " + dateText));
          item.appendChild(main);
          const result = session.score === null ? "" : session.score + "/" + session.maxScore;
          item.appendChild(make("span", "history-result", result || Core.formatDuration(session.durationSeconds)));
          list.appendChild(item);
        });
      }
      updateStats();
    }
    function renderMovementActivities() {
      const list = $("movement-activities");
      clear(list);
      Core.PHYSICAL_ACTIVITIES.forEach(activity => {
        const card = make("article", "activity-card");
        card.appendChild(make("span", "eyebrow", activity.category));
        card.appendChild(make("h3", "", activity.title));
        card.appendChild(make("p", "", activity.summary));
        const button = appendButton(card, "Start " + Core.formatDuration(activity.durationSeconds), "button button-secondary", "routine", activity.id);
        button.setAttribute("aria-label", "Start " + activity.title + " timer");
        list.appendChild(card);
      });
    }
    function renderRoutine(activity) {
      const stage = $("routine-stage");
      clear(stage);
      stage.appendChild(make("h3", "game-title", activity.title));
      stage.appendChild(make("p", "game-description", activity.summary));
      const steps = make("ol", "routine-steps");
      activity.instructions.forEach(instruction => steps.appendChild(make("li", "", instruction)));
      stage.appendChild(steps);
      stage.appendChild(make("p", "routine-note", activity.note));
      const countdown = make("p", "routine-timer", Core.formatDuration(state.routine.remaining));
      countdown.id = "routine-countdown";
      countdown.setAttribute("aria-live", "off");
      stage.appendChild(countdown);
      const status = make("p", "game-status", state.routine.paused ? "Paused" : "Timer running.");
      status.id = "routine-status";
      status.setAttribute("role", "status");
      status.setAttribute("aria-live", "polite");
      stage.appendChild(status);
      appendButton(stage, state.routine.paused ? "Resume" : "Pause", "button button-secondary", "routinePause", "true");
      appendButton(stage, "Stop timer", "button button-secondary", "routineStop", "true");
    }
    function stopRoutineTimer() {
      if (state.routineTimer !== null) window.clearInterval(state.routineTimer);
      state.routineTimer = null;
    }
    function startRoutine(id) {
      const activity = Core.PHYSICAL_ACTIVITIES.find(item => item.id === id);
      if (!activity) return;
      stopRoutineTimer();
      state.routine = { id, startedAt: Date.now(), remaining: activity.durationSeconds, paused: false, activity };
      renderRoutine(activity);
      state.routineTimer = window.setInterval(() => {
        if (!state.routine || state.routine.paused) return;
        state.routine.remaining -= 1;
        const countdown = $("routine-countdown");
        if (countdown) countdown.textContent = Core.formatDuration(state.routine.remaining);
        if (state.routine.remaining <= 0) completeRoutine();
      }, 1000);
    }
    function completeRoutine() {
      if (!state.routine) return;
      const routine = state.routine;
      stopRoutineTimer();
      saveSession("movement", routine.id, routine.activity.title, routine.startedAt);
      state.routine = null;
      clear($("routine-stage"));
      $("routine-stage").appendChild(make("h3", "game-title", "Break completed"));
      $("routine-stage").appendChild(make("p", "game-result success", "Your timed break is complete. Continue only when comfortable."));
    }
    function cancelRoutine() {
      stopRoutineTimer();
      state.routine = null;
      clear($("routine-stage"));
      $("routine-stage").appendChild(make("p", "empty-state", "Timer stopped. No completed activity was added to your history."));
    }
    function exportHistory() {
      const sessions = history();
      if (!sessions.length) { $("history-status").textContent = "There is no activity history to export."; return; }
      const escapeCsv = value => {
        let text = String(value == null ? "" : value);
        if (/^[=+\-@]/.test(text)) text = "'" + text;
        return '"' + text.replace(/"/g, '""') + '"';
      };
      const rows = [["Type", "Activity", "Completed at", "Duration seconds", "Score", "Maximum score"]];
      sessions.forEach(item => rows.push([item.type, item.title, item.completedAt, item.durationSeconds, item.score ?? "", item.maxScore ?? ""]));
      const csv = rows.map(row => row.map(escapeCsv).join(",")).join("\r\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const anchor = make("a");
      anchor.href = url;
      anchor.download = "head-exercise-activity-history.csv";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      $("history-status").textContent = "A CSV copy was downloaded to your device. It was not uploaded.";
    }
    function clearHistory() {
      const accepted = typeof window.confirm !== "function" || window.confirm("Clear all locally saved Head Exercise activity history on this device?");
      if (!accepted) return;
      store.clearSessions();
      renderHistory();
      renderDashboard();
      $("history-status").textContent = "Local activity history cleared.";
    }

    document.querySelectorAll('[role="tab"][data-view]').forEach(button => {
      button.addEventListener("click", () => setView(button.dataset.view));
      button.addEventListener("keydown", event => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
        event.preventDefault();
        const tabs = [...document.querySelectorAll('[role="tab"][data-view]')];
        const current = tabs.indexOf(button);
        const next = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 :
          (current + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
        setView(tabs[next].dataset.view);
      });
    });

    document.addEventListener("click", event => {
      const button = event.target.closest("button");
      if (!button) return;
      if (button.dataset.openView) { setView(button.dataset.openView); return; }
      if (button.dataset.startGame) { setView("mind"); startGame(button.dataset.startGame); return; }
      if (button.dataset.game) { startGame(button.dataset.game); return; }
      if (button.dataset.routine) { setView("movement"); startRoutine(button.dataset.routine); return; }
      if (button.dataset.hideSequence) { renderSequenceAnswer(); return; }
      if (button.dataset.hideNumber) { renderNumberAnswer(); return; }
      if (button.dataset.recallSymbol) { handleSequenceSymbol(button.dataset.recallSymbol); return; }
      if (button.dataset.clearAnswer && state.game) {
        state.game.answer = [];
        $("answer-preview").textContent = "Your answer: none";
        setGameMessage("Answer cleared. Select the symbols in order.");
        return;
      }
      if (button.dataset.patternAnswer && state.game) {
        const question = state.game.question;
        const correct = button.dataset.patternAnswer === question.answer;
        finishGame(correct, correct ? 1 : 0, 1, correct ? "Correct. " + question.explanation : "The correct answer is " + question.answer + ". " + question.explanation);
        return;
      }
      if (button.dataset.focusIndex && state.game) {
        const correct = Number(button.dataset.focusIndex) === state.game.focus.answerIndex;
        state.game.attempts += 1;
        if (correct) finishGame(true, 1, 1, "You found the target symbol.");
        else if (state.game.attempts >= 3) finishGame(false, 0, 1, "The target was not selected in this round. You can try another round.");
        else setGameMessage("That was not the target. Try again.");
        return;
      }
      if (button.dataset.restartGame) { startGame(button.dataset.restartGame); return; }
      if (button.dataset.chooseGames) { state.game = null; renderGameStartPanel("Choose a mental challenge", "Select a short activity above to begin."); return; }
      if (button.dataset.routinePause && state.routine) { state.routine.paused = !state.routine.paused; renderRoutine(state.routine.activity); return; }
      if (button.dataset.routineStop && state.routine) { cancelRoutine(); return; }
      if (button.id === "history-export") { exportHistory(); return; }
      if (button.id === "history-clear") { clearHistory(); return; }
    });

    $("game-stage").addEventListener("submit", event => {
      if (event.target.id !== "number-answer-form" || !state.game || state.game.kind !== "number") return;
      event.preventDefault();
      const input = $("number-answer");
      if (!input.reportValidity()) return;
      const expected = state.game.expected.join("");
      const correct = input.value.trim() === expected;
      finishGame(correct, correct ? expected.length : 0, expected.length,
        correct ? "You recalled the full number sequence." : "The sequence was " + expected + ". You can try again.");
    });

    const updateConnection = () => {
      $("connection-status").textContent = navigator.onLine
        ? "Online · your saved history remains on this device."
        : "Offline · saved mental challenges and timers remain available.";
    };
    window.addEventListener("online", updateConnection);
    window.addEventListener("offline", updateConnection);

    state.routineTimer = null;
    renderMovementActivities();
    renderGameStartPanel("Choose a mental challenge", "Select a short activity above to begin.");
    updateStorageNotice();
    renderDashboard();
    renderHistory();
    updateConnection();
    setView("home");

    if ("serviceWorker" in navigator && location.protocol !== "file:") {
      navigator.serviceWorker.register("./sw.js").catch(() => {
        $("connection-status").textContent = "Offline installation is unavailable in this browser session. The application can still be used online.";
      });
    }
  });
})();
