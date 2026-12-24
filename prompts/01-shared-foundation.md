# Step 1: Shared foundation

> **Drafted.** Kept for reference. `shared/SPEC.md` replaces anything here that differs, including how card balances work.

Build the shared foundation for BUDget, a budgeting app with iOS, Android and web clients. Work in this repository. Read `../BudgetApp` for reference, but don't edit it.

Use Firebase Auth (email/password) and Firestore on the free Spark plan. No Cloud Functions or paid services.

1. Write `shared/SPEC.md`, the contract every client must follow. Base it on the iOS models and calculations.
2. Version 1 covers profile, categories, transactions, bills, income, debts, savings goals and cards (nickname, issuer, last 4 digits and balance only). Leave out family, business, bank feeds, AI features, and the card and ID vault.
3. Store everything under `users/{uid}/...`, with one document per record and a `schemaVersion`.
4. Use UUIDs, integer minor units plus a currency code for money (CAD has 2 decimals, OMR has 3), UTC timestamps, `updatedAt` and soft deletes.
5. Define conflict handling and offline behaviour. Changing a transaction and its card balance must be one batched write that works offline and never counts twice.
6. Write Firestore rules: signed-in users can access only their own data, and fields are validated. Deny everything else.
7. Add emulator tests proving one user can't read or change another's data.
8. Add `shared/test-cases.json` with fictional data and expected totals, so all clients calculate the same results.

Show me `SPEC.md` for approval before writing the rules. Don't deploy without asking.
