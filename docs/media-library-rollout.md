# Media library rollout

The new mediaAssets collection stores administrator-only image references. Existing public image URLs are unchanged. Uploads from the library are registered after successful upload; other image fields do not automatically register entries. Remove entry deletes metadata only, not Cloudinary files. Retry registration if a write fails.

The repository rules deny client inquiry creation. Before any Firestore rules rollout, compare the source with the deployed rules and preserve that denial. Review and test the `mediaAssets` match before enabling the library in production. Test anonymous and non-admin access denial, administrator create/read/delete, malformed records, duplicate registration and persistence after refresh.
