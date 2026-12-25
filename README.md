# SEASONS. — Starter build

A free, static progressive web app prototype designed for GitHub Pages.

## Included in this first build
- First-run onboarding about goals, schedule, barriers, categories, and guidance preferences.
- Rule-based 14-day starter plan.
- Daily task check-off and daily intention note.
- Sleep Center with a self-reported sleep log, preferred bedtime/wake time, quality and restedness.
- Knowledge library with links to public health and research institutions, plus user-added topics.
- Goal review and plan refresh.
- Local JSON data export and local reset.
- Dark matte-black and deep forest-green visual identity.

## Publish / update on GitHub Pages
1. Download and unzip the package.
2. Open your existing `your-growth-app` repository on GitHub.
3. Upload and replace `index.html`, `styles.css`, `app.js`, `manifest.json`, `service-worker.js`, and `README.md` in the repository root.
4. Commit the changes.
5. Wait for GitHub Pages to deploy, then refresh the site. If the old version remains, close and reopen the installed PWA or clear the browser cache.

## Important prototype limits
- This is a browser-based PWA, not a native iOS app.
- Plans are generated with simple rules from onboarding answers; there is no AI service connected.
- Sleep entries and other information are stored in this browser's localStorage. They are not encrypted, backed up, or synced across devices. Avoid entering sensitive information on a shared device.
- The app does not read Apple Health or wearable data.
- It does not send push notifications or automatically contact users for check-ins. Users can open the app and review goals manually.
- The knowledge library is a curated starter set of links, not a live research feed or medical advice.
- User-added links should be checked before relying on them.
- No account or cloud sync is included.

## Next development priorities
1. Improve category and habit customization with dedicated screens and reordering.
2. Add reminders and opt-in notification support where platform/browser permissions allow.
3. Add a richer day-7/day-14 check-in and plan adaptation.
4. Add secure account-backed sync only after a privacy design is in place.
5. Add optional HealthKit integration only in a native iOS build with explicit permission.
