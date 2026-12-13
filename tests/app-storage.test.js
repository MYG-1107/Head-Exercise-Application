const test = require('node:test');
const assert = require('node:assert/strict');
const Storage = require('../app-storage.js');

function fakeStorage() {
  const values = new Map();
  return {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key),
    values
  };
}
function session(id, overrides = {}) {
  return {
    id, type: 'mental', activityId: 'sequence', title: 'Sequence recall',
    completedAt: '2026-12-13T10:00:00.000Z', durationSeconds: 12, score: 4, maxScore: 4, ...overrides
  };
}
test('store retains only allow-listed summary fields', () => {
  const storage = fakeStorage();
  const store = Storage.createStore(storage);
  store.saveSession(session('one', { answer: 'secret', cameraFrame: 'not-allowed', userEmail: 'x@example.com' }));
  const saved = store.listSessions()[0];
  assert.equal(saved.id, 'one');
  assert.equal('answer' in saved, false);
  assert.equal('cameraFrame' in saved, false);
  assert.equal('userEmail' in saved, false);
  assert.equal(store.isPersistent(), true);
});
test('invalid summaries are rejected', () => {
  const store = Storage.createStore(fakeStorage());
  assert.equal(store.saveSession(session('bad', { durationSeconds: -1 })), null);
  assert.equal(store.saveSession(session('bad-date', { completedAt: 'not-a-date' })), null);
  assert.equal(store.listSessions().length, 0);
});
test('history is capped at one hundred entries', () => {
  const store = Storage.createStore(fakeStorage());
  for (let i = 0; i < 105; i += 1) {
    store.saveSession(session('s' + i, { completedAt: new Date(Date.UTC(2026, 0, 1, 0, i)).toISOString() }));
  }
  assert.equal(store.listSessions().length, 100);
});
test('history can be removed from local storage', () => {
  const storage = fakeStorage();
  const store = Storage.createStore(storage);
  store.saveSession(session('one'));
  store.clearSessions();
  assert.equal(store.listSessions().length, 0);
  assert.equal(storage.getItem(Storage.HISTORY_KEY), null);
});
test('store falls back to memory when browser storage is unavailable', () => {
  const store = Storage.createStore(null);
  store.saveSession(session('one'));
  assert.equal(store.listSessions().length, 1);
  assert.equal(store.isPersistent(), false);
});
