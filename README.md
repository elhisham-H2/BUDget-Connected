# BUDget Connected

Web and Android versions of BUDget, a personal budgeting app, plus the shared backend that will keep them in sync with the iPhone app.

**Status:** the shared foundation is drafted and the web app works on one device. Accounts and sync are written but haven't been tested yet. The Android app hasn't been started.

| Folder | Purpose |
|---|---|
| `shared/` | Data contract, security rules and shared test cases |
| `web/` | React and TypeScript web app |
| `android/` | Kotlin and Jetpack Compose app |
| `prompts/` | Build steps for Claude Code, in order |

The iPhone app lives in its own repository.

## Planned stack

Firebase Auth and Firestore, React with Vite, and Kotlin with Jetpack Compose.

## Build order

1. Shared foundation
2. Web app
3. Android app
4. Connect the iPhone app

Each step depends on the one before it. Every app must follow `shared/SPEC.md`. See `shared/README.md` to run the tests.

## Privacy

Use fictional data only. Never commit real financial data, bank statements, service-account keys or signing keys.
