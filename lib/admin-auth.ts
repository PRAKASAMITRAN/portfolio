import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

export const ADMIN_COOKIE_NAME = 'pm_portfolio_admin';

function getAdminConfig() {
  return {
    email:
      process.env.PORTFOLIO_ADMIN_EMAIL ?? 'prakasamitran2006@gmail.com',
    password:
      process.env.PORTFOLIO_ADMIN_PASSWORD ?? 'Prakasa@Portfolio2026!',
    secret:
      process.env.PORTFOLIO_SESSION_SECRET ??
      'pm_9629012006_studio_hmac_secret_2026_xK9mP4vQ',
  };
}

function signPayload(payload: string, secret: string): string {
  return createHmac('sha256', secret).update(payload).digest('hex');
}

export function verifyCredentials(email: string, password: string): boolean {
  const cfg = getAdminConfig();
  const a = Buffer.from(email.trim().toLowerCase(), 'utf8');
  const b = Buffer.from(cfg.email.trim().toLowerCase(), 'utf8');
  const pA = Buffer.from(password, 'utf8');
  const pB = Buffer.from(cfg.password, 'utf8');

  if (a.length !== b.length || pA.length !== pB.length) {
    return false;
  }
  return timingSafeEqual(a, b) && timingSafeEqual(pA, pB);
}

export function createAdminSessionToken(): string {
  const cfg = getAdminConfig();
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 7; // 7 days
  const payload = `${cfg.email}:${exp}`;
  const sig = signPayload(payload, cfg.secret);
  return Buffer.from(`${payload}:${sig}`, 'utf8').toString('base64url');
}

export function verifyAdminSessionToken(token: string | undefined): boolean {
  if (!token) return false;
  try {
    const cfg = getAdminConfig();
    const decoded = Buffer.from(token, 'base64url').toString('utf8');
    const parts = decoded.split(':');
    if (parts.length !== 3) return false;
    const [email, expStr, sig] = parts;
    const exp = Number(expStr);
    if (!Number.isFinite(exp) || Date.now() > exp) return false;
    if (email !== cfg.email) return false;

    const expectedSig = signPayload(`${email}:${expStr}`, cfg.secret);
    const sigBuf = Buffer.from(sig, 'utf8');
    const expBuf = Buffer.from(expectedSig, 'utf8');
    if (sigBuf.length !== expBuf.length) return false;
    return timingSafeEqual(sigBuf, expBuf);
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}
