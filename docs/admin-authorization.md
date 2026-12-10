# Fix 01: administrator authorization

Firebase ID tokens must contain the boolean custom claim `admin: true`. An authenticated account without this claim cannot read inquiries or write public content or Storage objects. Unknown Firestore collections are denied. Published content remains publicly readable.

## Inquiry protection

All client accounts are denied inquiry creation. Staff can read and delete existing documents and update three fields. `read` must be a boolean, `status` must be `New`, `Contacted`, `Quoted`, `Won` or `Closed`, and `notes` must be a string of at most 4,000 characters. Clearing notes uses an empty string. Customer fields and creation timestamps are immutable through client updates. The rules validate only changed fields, so existing documents need no migration and can still be processed when staff metadata is missing.

The quotation wizard hands off to WhatsApp after review. Before enabling any future database intake, verify a trusted server writer in staging with an allowlisted, bounded schema, server-owned timestamps and inbox fields, abuse protection, rate limits, and data retention controls. A server identity using IAM bypasses Firestore Rules, so validate and authorize that path server-side and restrict its credentials. Keep client creation denied.

## Rollout (owner approval required)
1. Inventory authorized staff UIDs in Firebase Authentication; verify the exact production project.
2. From a trusted Firebase Admin SDK environment using Application Default Credentials, read the user's existing custom claims and set them with admin: true merged into the existing claims. Never do this in browser code. Do not grant claims based on email alone.
3. Have staff sign out and sign back in to refresh ID tokens. Confirm an authorized account and an ordinary account in staging.
4. After explicit approval, verify the current live rule set and stage the Firestore rules and matching Atelier interface. Confirm one owner and one ordinary account can only perform their intended actions. This change does not require any Storage rules update or production data migration.
5. To revoke access remove the admin claim, revoke refresh tokens and account for existing ID tokens remaining valid until expiry. Disable the account when appropriate. Any rules rollback must retain the client inquiry creation denial.
6. The existing client seeder needs a trusted authenticated migration strategy; do not weaken rules to run it.

## Verification
Run `npm ci`, `npm run lint -- --max-warnings=0`, `npx tsc --noEmit`, `npm test`, `npm run test:emulator`, and `npm run build`. See [tests/README.md](../tests/README.md). The automated rules tests use synthetic accounts and data, and provide no evidence of production claims, browser MFA, session restoration, or token revocation.
