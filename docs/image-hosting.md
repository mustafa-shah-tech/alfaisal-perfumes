# Free image hosting

Use a client-owned Cloudinary Free account. Upload approved public product images in the Cloudinary Media Library, copy the HTTPS delivery URL (res.cloudinary.com/.../image/upload/...), and paste it into the Alfaisal admin image field. No API secret is needed for this URL workflow. Do not enable unsigned public upload presets. Keep Firebase Storage bucket unset when using Cloudinary only.

Direct upload to Cloudinary from the admin portal is not implemented by this change. Existing Firebase Storage direct uploads remain optional when configured. Never delete hosted images while they are referenced by content. The existing admin media list is not a persistent asset inventory yet.

Before launch verify image delivery on Netlify and monitor Cloudinary quota. Store original client photos separately for backup.
