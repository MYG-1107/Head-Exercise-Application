# Testing and release validation

## Automated checks

With Node.js 22 or later:

\`\`\`bash
npm run check
\`\`\`

The command syntax-checks the legacy tracker, new dashboard logic, local storage module and service worker, then runs the Node test suite.

Coverage includes:
- Original direction-to-centre tracking and camera/manual counter regression checks.
- Mental game generators and scoring helpers.
- Local history field allow-list, validation, retention cap and deletion.
- PWA manifest start URL, app scope, offline cache membership and privacy declarations.
- Public-page metadata, canonical URLs, sitemap, links, and accessibility source invariants.

## Browser validation

Serve the repository over HTTPS or localhost and open dashboard.html.

1. Navigate all four tabs using mouse and keyboard arrow keys.
2. Run sequence recall and confirm answer ordering is checked.
3. Run number recall; verify leading zeroes are preserved.
4. Run each pattern question and confirm feedback.
5. Run focus finder; confirm only one target is in the round.
6. Complete a short movement timer, pause/resume it, and stop a second timer early.
7. Confirm the Progress view contains completed items, export a CSV and clear history.
8. Reload the dashboard and verify local history remains in the same browser profile.
9. Open the dashboard after one online visit with the network disabled; confirm app files are available offline.
10. Verify the privacy notice says history is local and no account is required.

## Legacy counter checks

Open index.html and verify:
- Manual mode works without camera permission.
- Camera permission is requested only after Start camera.
- Camera denied/revoked and stream-ended paths release resources.
- Recalibration, pause/resume/stop, reset, voice toggle and CSV export continue to work.
- A hidden page pauses and releases camera resources.

## Safety, physical-content and accessibility review

- Do not claim that a score assesses intelligence, memory health or cognitive decline.
- Do not describe movement counters as clinical range-of-motion measurements.
- The current movement-break timers provide general comfort guidance or a timer for instructions already provided by a qualified healthcare professional. They do not prescribe individualized neck exercises.
- Any new guided head/neck routine must be reviewed by a qualified professional before release.
- Test at 320, 375, 768 and desktop widths, 200% zoom, keyboard-only operation, screen-reader names, contrast and reduced-motion settings.
- Camera behavior still requires real devices and explicit permission tests.

## Windows Store package checks

After production deploy, use the Partner Center product identity in PWABuilder. Install the generated Windows package on a clean supported Windows 10/11 device and verify app launch, manifest start page, PWA scope, navigation, offline shell, local history and counter behavior. See docs/windows-store-release.md.

Automated checks do not certify clinical safety, medical effectiveness, legal compliance, WCAG conformance, Windows compatibility or Microsoft Store approval.
