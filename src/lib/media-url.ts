export function isAllowedImageUrl(value: string): boolean {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return false;
    if (url.hostname === 'res.cloudinary.com') return /^\/[^/]+\/image\/upload\/.+/.test(url.pathname);
    return url.hostname === 'firebasestorage.googleapis.com' && url.pathname.startsWith('/v0/b/');
  } catch {
    return false;
  }
}
