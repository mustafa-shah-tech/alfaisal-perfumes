# Media library rollout

The new mediaAssets collection stores administrator-only image references. Existing public image URLs are unchanged. Uploads from the library are registered after successful upload; other image fields do not automatically register entries. Remove entry deletes metadata only, not Cloudinary files. Retry registration if a write fails.

Do not deploy the complete repository Firestore rules until the outstanding inquiry rule discrepancy has been resolved. The live public inquiry create denial must be preserved. The new mediaAssets match must be reviewed and tested before enabling the library in production. Test anonymous and non-admin access denial, administrator create/read/delete, malformed records, duplicate registration and persistence after refresh. No production data or rules were changed by this commit.
