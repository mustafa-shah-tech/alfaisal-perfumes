# Authorization checks

Run node --test tests/admin-authorization.test.mjs for static regression checks.

Before merge, use the Firebase Emulator Suite with @firebase/rules-unit-testing and synthetic accounts. Verify unauthenticated and authenticated non-admin accounts cannot read/update/delete inquiries, write any content, or create/update/delete Storage objects. Verify admin:true can perform allowed operations, admin:"true" cannot, unknown collections are denied even to admins, and public content reads and valid inquiry creation still work. Verify admin image deletion and size/type rejection. In a browser verify unauthorized login, restored non-admin sessions, token refresh, logout, and missing configuration. These behavioral checks are required and are not replaced by static tests.
