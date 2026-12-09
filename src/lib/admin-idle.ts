export const ADMIN_IDLE_MS = 15 * 60 * 1000;

export function isIdleExpired(lastActivity: number, now: number): boolean {
  return !Number.isFinite(lastActivity) || lastActivity <= 0 ||
    now < lastActivity || now - lastActivity >= ADMIN_IDLE_MS;
}
