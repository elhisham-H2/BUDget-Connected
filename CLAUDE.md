# Project rules

- Read `README.md` and, once it exists, `shared/SPEC.md` before changing anything.
- `shared/SPEC.md` is the contract for every client. If it needs to change, stop and ask.
- The iPhone app is at `../BudgetApp`. Treat it as read-only unless running `prompts/04-connect-ios.md`.
- This repository is public. Use fictional data only. Never commit personal details, real finances, keys or signing files.
- Never store bank passwords, full card numbers, ID documents or app PINs in the cloud. The iPhone app's card and ID vault must never sync.
- Never generate fake transactions outside tests.
- Money is stored as integer minor units with a currency code.
- Run the build and tests before saying something works, and report the real results.
- Don't push, deploy or use paid services without asking.
