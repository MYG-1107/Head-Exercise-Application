# Windows Microsoft Store release guide

This guide is for the reserved **Head Exercise** MSIX/PWA product in Microsoft Partner Center.

## Production PWA prerequisites

- The PWA is deployed over HTTPS at the production GitHub Pages URL.
- dashboard.html is the web manifest start_url and falls within the manifest scope.
- A valid manifest and service worker are served from the same origin.
- Offline dashboard, static assets and local-only progress behavior have been tested.
- Privacy and safety pages reflect the real behavior of the deployed application.
- No temporary test endpoints, demo content or unreviewed exercise prescriptions are present.

## Partner Center product identity

In Partner Center, open **Head Exercise > Product management > Product Identity** and copy the exact account-issued values:

- Package ID
- Publisher display name
- Publisher ID

These values are tied to the publisher account. Do not infer or hand-create them, and do not substitute the GitHub owner name or website URL.

## Generate the package with PWABuilder

1. Open https://www.pwabuilder.com/ in a desktop browser.
2. Enter the deployed production PWA URL (the dashboard URL is the intended installed start view).
3. Review the PWA report card and resolve required manifest/service-worker issues.
4. Choose **Package for stores** and select **Windows**.
5. Paste the exact Partner Center Package ID, Publisher display name and Publisher ID.
6. Generate and download the package ZIP.
7. Keep the downloaded ZIP as the packaging record. Extract it and verify the files before uploading.

Microsoft's PWA packaging guidance describes the generated ZIP as containing the Windows MSIX bundle and a classic app package for supported compatibility scenarios. The exact package extensions shown in Partner Center are authoritative for the current submission.

## Upload to Partner Center

1. Open the reserved Head Exercise draft.
2. Under Packages, upload the generated package file(s) requested by the form.
3. Select Windows 10/11 Desktop as the target device family. Do not select Xbox, Mixed Reality, mobile or other families unless they are tested and intentionally supported.
4. Confirm package identity matches the reserved product.
5. Complete the Store listing with accurate description, screenshots captured from the final deployed app, feature list, support and privacy URLs.
6. Review the age rating, declared capabilities and pricing/availability.
7. Test the installed app on a clean supported Windows 10/11 device/profile.
8. Submit for certification only after all manual checks and content reviews are complete.

## Package validation checklist

- [ ] Package generated from the production HTTPS URL.
- [ ] Package identity matches Partner Center Product Identity exactly.
- [ ] MSIX bundle is present and valid.
- [ ] Classic package is included if the current Partner Center flow expects it.
- [ ] Package installs and launches on a clean Windows test device.
- [ ] Installed app opens the Mind & Movement dashboard.
- [ ] Dashboard navigation and all four mental games work.
- [ ] Local progress persists, exports and clears as described.
- [ ] Offline dashboard shell works after one successful online load.
- [ ] Camera permission is not requested at launch.
- [ ] Existing camera/manual counter works when opened and camera is granted.
- [ ] Privacy and safety links open.
- [ ] All Store listing screenshots show the final app.
- [ ] No unsupported Windows device families are selected.

## Known human/account steps

The final downloadable package cannot be generated from the repository alone because PWABuilder requires the deployed production URL and the publisher-specific Product Identity values from Partner Center. The package must be generated in PWABuilder after the PWA is deployed. Microsoft performs Store signing for accepted Store submissions; do not use a self-generated publisher identity or claim that a source ZIP is a Store package.

This repository does not automate Partner Center certification or publication. The publisher must upload the generated package, complete the listing and submit it through their Partner Center account.

## Teams/Microsoft 365

The Teams edition is separate. It needs its own Teams app manifest, Teams-specific functionality (not a plain website wrapper), Entra ID configuration and Teams Store submission. A Windows MSIX/PWA package does not publish the Teams app.
