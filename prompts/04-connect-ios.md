# Step 4: Connect the iPhone app

Connect the existing iOS app at `../BudgetApp` to the shared Firebase backend. Read `shared/SPEC.md` first.

- Check git status. Work on a new branch. Don't discard work, delete local data, push, or change the signing team or bundle IDs.
- Add Firebase Auth and Firestore with Swift Package Manager. Use email/password sign-in.
- Keep local profiles working. Add an optional "Connect to BUDget Cloud".
- Before the first upload, export a backup, show which profile and how many records will upload, and ask the user to confirm. If the cloud already has data, let them choose. Never overwrite silently.
- Uploading twice must not create duplicates. Never upload local passwords, PINs, recovery codes, 2FA secrets, or anything from the card and ID vault.
- For connected profiles, use Firestore as the only sync source. Turn off iCloud and Bonjour sync for them.
- Clearly mark family, business, bank-feed and vault data as "on this device only".

Pass every case in `shared/test-cases.json` and add migration tests. Build and run all tests. Then test with a fictional account: add, edit and delete a transaction on iOS, Android and web, including one offline edit, and confirm all three match.
