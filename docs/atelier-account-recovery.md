# Atelier account recovery and MFA rollout

## Before enrollment
Keep the existing administrator signed in until the combined deployment is tested. Verify that the owner controls the Firebase project, has secure recovery access to their Google account, and can receive email at the administrator address. Test with a separate authorized test administrator first.

## Enrollment
Open Atelier > Security, verify email ownership, confirm the current password, enter the setup key in a trusted authenticator app, and confirm a six-digit code. The app signs out after enrollment. Sign in again and verify the authenticator challenge. Never send a setup key or code to another person. Keep an encrypted authenticator backup where supported.

## Forgotten password
Enter the administrator email at the login page and select Forgot password. Follow the Firebase email link. MFA remains active after password reset.

## Lost authenticator
Contact the Firebase project owner through a previously verified channel. The owner must independently verify identity and confirm the affected account UID and authorization. Use the official Firebase Admin SDK account-management procedure with authorized project credentials to remove the affected factor only after approval. Revoke refresh tokens, require a password reset if compromise is suspected, and re-enroll MFA immediately. Record the recovery action privately. Never introduce a public recovery endpoint, universal recovery password, or client-side bypass. Recovery procedure must be tested on a disposable test account before production enforcement.

## Release checklist
Test ordinary login, email verification, wrong password, correct enrollment, wrong and correct codes, cancellation, session expiry, forgotten password, owner-assisted recovery, and unauthorized Firestore access. Do not require MFA in database rules until the rollout and recovery are verified. No production rules are changed by this commit.
