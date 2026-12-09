# Fix 01: administrator authorization

Firebase ID tokens must contain the boolean custom claim admin: true. An authenticated account without this claim cannot read inquiries or write public content or Storage objects. Unknown Firestore collections are denied. Public reads and existing inquiry creation remain unchanged.

## Rollout (owner approval required)
1. Inventory authorized staff UIDs in Firebase Authentication; verify the exact production project.
2. From a trusted Firebase Admin SDK environment using Application Default Credentials, read the user's existing custom claims and set them with admin: true merged into the existing claims. Never do this in browser code. Do not grant claims based on email alone.
3. Have staff sign out and sign back in to refresh ID tokens. Confirm an authorized account and an ordinary account in staging.
4. Deploy Firestore and Storage rules and the matching application together after staging tests pass. Do not deploy before provisioning at least one verified owner.
5. To revoke access remove the admin claim, revoke refresh tokens and account for existing ID tokens remaining valid until expiry. Disable the account when appropriate. Do not restore the previous broad rules as a rollback.
6. The existing client seeder needs a trusted authenticated migration strategy; do not weaken rules to run it.

## Verification
Run npm ci, npm run lint, npx tsc --noEmit, npm run build. Run the emulator tests described in tests/README.md. No production data or credentials are required for tests.
