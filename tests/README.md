# Security tests

Run `npm test` for the regular test suite and `npm run test:emulator` for behavioral Firestore and Storage authorization tests. Install project dependencies with `npm ci`. Emulator tests require Node.js 24.12 or later, Java 21 on `PATH`, and internet access for the first CLI and emulator downloads.

The emulator command uses the Firebase demo project `demo-alfaisal-security` and loopback ports defined in `firebase.json`. The suite rejects any other emulator endpoints and seeds synthetic data in the disposable emulators. It requires no Firebase credentials, real customer data, or deployment. GitHub Actions runs the same command.

The tests cover client inquiry creation denial, anonymous and invalid-claim access, strict staff metadata updates, legacy records, atomic rejection of mixed batches, published-content visibility, unknown collections, and the existing restrictions on Storage writes. The authorization contexts simulate claims. Complete browser checks for ordinary and authorized accounts, session restoration, token refresh, logout and MFA in staging before a live rollout.
