# Mind & Movement product architecture

## Windows PWA experience

The application uses a static, dependency-free HTML/CSS/JavaScript architecture. The installed PWA starts at dashboard.html while the existing tracker remains available at index.html.

- Dashboard UI and accessible section navigation: dashboard.html and app.js.
- Pure game/content logic: app-core.js.
- Local activity-history persistence: app-storage.js.
- Original camera/manual movement counter: script.js and tracker-core.js.
- PWA install metadata and offline shell: manifest.webmanifest and sw.js.

## Data flow

1. Game or timer logic runs in the browser.
2. On explicit completion, the app creates an allow-listed summary (type, activity ID/title, timestamp, duration and optional game score).
3. app-storage.js stores no more than 100 summaries in browser local storage.
4. The Progress view reads, exports or clears those summaries.
5. No API, account system or cloud sync is used by the individual Windows app.

The old movement counter's camera stream and direction estimates remain in its own page memory. The dashboard does not consume or persist camera frames or landmarks.

## PWA offline boundary

The service worker caches only same-origin application documents, scripts, styles, manifest and static images. It does not cache camera frames, per-user activity history, typed answers or exported CSV files. Camera tracking may need network access to load third-party tracking assets.

## Safety/content boundary

Mental activities are casual games and their results are not clinical or cognitive assessments. Physical activities are general comfort breaks or a timer for user-provided professional guidance. No individualized neck exercise prescription is bundled. Future guided head/neck content requires qualified professional review.

## Extension boundary

The Teams/Microsoft 365 experience is not part of the Windows PWA package. Add Teams-specific collaboration only through a separately reviewed platform adapter, explicit Entra authentication, a tenant-isolated API and a dedicated Teams package.
