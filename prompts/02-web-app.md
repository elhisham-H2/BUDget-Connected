# Step 2: Web app

> **Started.** See `web/README.md` for what works and what still needs testing.

Read `shared/SPEC.md` first and follow it exactly. Build the BUDget web app in `web/`.

- React, TypeScript, Vite and the Firebase Web SDK. Make it an installable PWA.
- Tabs: Home, Plan, Activity, Wallet and Wealth. Match the iOS app's purple light and dark style and its main workflows.
- Sign up, sign in, password reset, sign out and account deletion.
- Add, edit and delete every version 1 record, with live updates and offline support.
- CSV import with a preview. Never generate sample or fake transactions.
- English and Arabic (RTL), responsive on phone and desktop, and accessible by keyboard.
- New accounts start empty.

Use the Firebase emulator for development. Pass every case in `shared/test-cases.json`. If the spec needs changing, stop and ask me.

Run the build and tests, show me the real results, then tell me how to open it locally. Don't deploy without asking.
