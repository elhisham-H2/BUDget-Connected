# Step 3: Android app

Read `shared/SPEC.md` first and follow it exactly. Build the BUDget Android app in `android/`.

- Kotlin, Jetpack Compose, Material 3 and the Firebase Android SDK. Package: `ca.sheridancollege.budget`
- The same version 1 features, tabs, calculations, languages and empty new accounts as `web/`, but with normal Android navigation.
- Live updates, offline support and an optional biometric lock.
- No Apple Pay features, and don't read notifications or SMS messages.
- Everything must build from the terminal with the Gradle wrapper, so I can work in VS Code.

Use the Firebase emulator for development. Pass every case in `shared/test-cases.json`. If the spec needs changing, stop and ask me.

Build a debug APK, run the tests and show me the real results. Then tell me how to run it on the emulator and on a real phone. Don't commit signing keys.
