import { create } from 'zustand';
import { AuthState, User } from '../types';
import { getApiUrl } from './useConfigStore';

function mapBackendUser(raw: any): User {
  const rawRole = String(raw?.role || '').toUpperCase();
  const role: User['role'] =
    rawRole === 'ADMIN' ? 'admin' : rawRole === 'MANAGER' ? 'manager' : 'user';
  return {
    id: raw?.id || 'usr_local',
    name: raw?.name || raw?.email || 'Benutzer',
    displayName: raw?.name || raw?.email || 'Benutzer',
    email: raw?.email || '',
    role,
    roles: role === 'admin' ? ['ADMIN', 'ENTWICKLER'] : ['USER'],
    isAuthenticated: true
  };
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  whoamiData: null,
  isAdConfigured: false,
  adUser: null,
  needsAdminSetup: false,
  hasEnvAdmin: false,
  authStatusChecked: false,
  lastAuthError: null,

  checkAuthStatus: async () => {
    try {
      const res = await fetch(getApiUrl('/api/auth/status'), {
        headers: getAuthHeaders()
      });
      if (res.ok) {
        const data = await res.json();
        set({
          needsAdminSetup: Boolean(data.needsAdminSetup),
          hasEnvAdmin: Boolean(data.hasEnvAdmin),
          authStatusChecked: true
        });
        return;
      }
      set({ authStatusChecked: true });
    } catch {
      set({ authStatusChecked: true });
    }
  },

  setupAdmin: async (email, password, name) => {
    if (!email.trim() || password.length < 8) {
      set({ lastAuthError: 'Bitte gültige E-Mail und ein Passwort mit mindestens 8 Zeichen angeben.' });
      return false;
    }

    try {
      const res = await fetch(getApiUrl('/api/auth/setup-admin'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password, name: name?.trim() || 'Administrator' })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.token && data.user) {
        set({
          user: mapBackendUser(data.user),
          accessToken: data.token,
          needsAdminSetup: false,
          authStatusChecked: true,
          lastAuthError: null
        });
        return true;
      }
      set({ lastAuthError: data.error || 'Administrator-Einrichtung fehlgeschlagen.' });
      return false;
    } catch {
      set({ lastAuthError: 'Verbindung zum Backend-Server fehlgeschlagen.' });
      return false;
    }
  },

  checkAdSession: async () => {
    const token = get().accessToken;
    if (!token) {
      set({ isAdConfigured: false, adUser: null, whoamiData: null });
      return false;
    }

    try {
      const res = await fetch(getApiUrl('/api/ad/whoami'), {
        headers: getAuthHeaders()
      });
      if (res.ok) {
        const whoami = await res.json();
        const isAuth = Boolean(whoami.isAuthenticated ?? whoami.IsAuthenticated);
        if (!isAuth) {
          set({ isAdConfigured: false, adUser: null, whoamiData: null });
          return false;
        }

        const username = whoami.username || whoami.Username || whoami.email || '';
        const displayName = whoami.displayName || whoami.DisplayName || username;
        const userId = whoami.userId || whoami.UserId || 'ad_user_01';
        const roles: string[] = whoami.roles || whoami.Roles || ['User'];
        const userLevels: string[] = whoami.userLevels || whoami.UserLevels || roles;
        const userEmail = whoami.email || whoami.Email || username;

        const userObj: User = {
          id: userId,
          name: displayName,
          displayName,
          email: userEmail,
          role: roles.some(r => r.toLowerCase().includes('admin'))
            ? 'admin'
            : roles.some(r => r.toLowerCase().includes('manager'))
              ? 'manager'
              : 'user',
          roles,
          userLevels,
          isAuthenticated: true,
          isAdUser: true
        };

        set({
          whoamiData: {
            username,
            displayName,
            userId,
            email: userEmail,
            isAuthenticated: true,
            roles,
            userLevels
          },
          user: userObj,
          isAdConfigured: true
        });

        const meRes = await fetch(getApiUrl('/api/ad/me'), {
          headers: getAuthHeaders()
        }).catch(() => null);
        if (meRes && meRes.ok) {
          const adMe = await meRes.json();
          set({ adUser: adMe });
        }
        return true;
      }
      set({ isAdConfigured: false, adUser: null, whoamiData: null });
      return false;
    } catch {
      set({ isAdConfigured: false, adUser: null, whoamiData: null });
      return false;
    }
  },

  login: async (email, password) => {
    if (!email.trim() || !password.trim()) {
      set({ lastAuthError: 'Bitte E-Mail und Passwort eingeben.' });
      return false;
    }

    try {
      const res = await fetch(getApiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: email.trim(), password })
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data.token && data.user) {
        set({
          user: mapBackendUser(data.user),
          accessToken: data.token,
          lastAuthError: null
        });
        return true;
      }

      set({ lastAuthError: data.error || 'Ungültige Anmeldedaten.' });
      return false;
    } catch {
      set({ lastAuthError: 'Backend-Server nicht erreichbar.' });
      return false;
    }
  },

  register: async (email, password, name) => {
    if (!email.trim() || password.length < 8) {
      set({ lastAuthError: 'Bitte gültige E-Mail und mindestens 8 Zeichen Passwort angeben.' });
      return false;
    }

    try {
      const res = await fetch(getApiUrl('/api/auth/register'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password, name: name?.trim() })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.token && data.user) {
        set({
          user: mapBackendUser(data.user),
          accessToken: data.token,
          lastAuthError: null
        });
        return true;
      }
      set({ lastAuthError: data.error || 'Registrierung fehlgeschlagen.' });
      return false;
    } catch {
      set({ lastAuthError: 'Backend-Server nicht erreichbar.' });
      return false;
    }
  },

  logout: () =>
    set({
      user: null,
      accessToken: null,
      whoamiData: null,
      adUser: null,
      lastAuthError: null
    }),
  isAdmin: () => get().user?.role === 'admin',
  isManager: () => get().user?.role === 'manager' || get().user?.role === 'admin'
}));

/**
 * Builds HTTP headers including the in-memory Bearer token when authenticated.
 * Never reads from localStorage/sessionStorage.
 */
export function getAuthHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    return { ...extra, Authorization: `Bearer ${token}` };
  }
  return { ...extra };
}
