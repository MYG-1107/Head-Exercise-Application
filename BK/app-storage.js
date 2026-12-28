/* Local-only activity summary storage. Never writes answers, camera data, or identifiers. */
(function attachStorage(root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.HeadExerciseStorage = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function factory() {
  "use strict";
  const HISTORY_KEY = "head-exercise:practice-history:v1";
  const MAX_HISTORY = 100;

  function normaliseSession(value) {
    if (!value || typeof value !== "object") return null;
    const type = value.type === "mental" || value.type === "movement" ? value.type : null;
    const id = typeof value.id === "string" ? value.id.slice(0, 80) : "";
    const activityId = typeof value.activityId === "string" ? value.activityId.slice(0, 40) : "";
    const title = typeof value.title === "string" ? value.title.slice(0, 80) : "";
    const completedAt = typeof value.completedAt === "string" && !Number.isNaN(Date.parse(value.completedAt))
      ? new Date(value.completedAt).toISOString() : null;
    const durationSeconds = Number(value.durationSeconds);
    if (!type || !id || !activityId || !title || !completedAt ||
        !Number.isInteger(durationSeconds) || durationSeconds < 0 || durationSeconds > 86400) return null;
    const score = Number.isInteger(value.score) && value.score >= 0 ? value.score : null;
    const maxScore = Number.isInteger(value.maxScore) && value.maxScore >= 0 ? value.maxScore : null;
    return Object.freeze({ id, type, activityId, title, completedAt, durationSeconds, score, maxScore });
  }

  function createStore(storage) {
    let available = Boolean(storage && typeof storage.getItem === "function" &&
      typeof storage.setItem === "function" && typeof storage.removeItem === "function");
    let volatileHistory = [];

    function readHistory() {
      if (!available) return volatileHistory.slice();
      try {
        const value = JSON.parse(storage.getItem(HISTORY_KEY) || "[]");
        if (!Array.isArray(value)) return [];
        return value.map(normaliseSession).filter(Boolean).slice(0, MAX_HISTORY);
      } catch (_) {
        available = false;
        return volatileHistory.slice();
      }
    }
    function writeHistory(items) {
      const safeItems = items.map(normaliseSession).filter(Boolean).slice(0, MAX_HISTORY);
      if (available) {
        try { storage.setItem(HISTORY_KEY, JSON.stringify(safeItems)); return true; }
        catch (_) { available = false; }
      }
      volatileHistory = safeItems;
      return false;
    }

    return Object.freeze({
      saveSession(value) {
        const session = normaliseSession(value);
        if (!session) return null;
        const items = readHistory().filter(item => item.id !== session.id);
        items.unshift(session);
        writeHistory(items);
        return session;
      },
      listSessions() {
        return readHistory().slice().sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt));
      },
      clearSessions() {
        volatileHistory = [];
        if (available) {
          try { storage.removeItem(HISTORY_KEY); }
          catch (_) { available = false; }
        }
        return true;
      },
      isPersistent() { return available; }
    });
  }
  return Object.freeze({ createStore, normaliseSession, HISTORY_KEY, MAX_HISTORY });
});
