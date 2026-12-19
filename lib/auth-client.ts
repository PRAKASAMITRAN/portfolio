export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
  unreadAlertsCount?: number;
  watchesCount?: number;
  savedCount?: number;
  preferences?: {
    emailEnabled: boolean;
    inAppEnabled: boolean;
    pushEnabled: boolean;
    digestMode: string;
    quietHoursEnabled: boolean;
    quietHoursStart: string;
    quietHoursEnd: string;
    quietHoursTimezone: string;
    semanticMatchingEnabled: boolean;
    minRelevanceScore: number;
  };
}

export async function fetchSession(): Promise<AuthUser | null> {
  try {
    const res = await fetch('/api/auth/me', { cache: 'no-store' });
    if (!res.ok) return null;
    const data = await res.json();
    return data.user || null;
  } catch {
    return null;
  }
}

export async function signOutUser(): Promise<void> {
  try {
    await fetch('/api/auth/signout', { method: 'POST' });
    window.location.href = '/auth/signin';
  } catch {
    window.location.href = '/auth/signin';
  }
}
