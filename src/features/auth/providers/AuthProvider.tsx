import type { AuthSessionInfo, RegisterPendingInput } from '../types';

import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore, type PropsWithChildren } from 'react';
import { AppState } from 'react-native';
import { apiRequest } from '../../../config/api';
import { SecureStorageAdapter } from '../../../storage/adapters/secure-storage-adapter';
import { createAuthApi } from '../api/authApi';
import { clearVerifier, getVerifier, startPkce, type PkcePurpose } from '../api/pkce';
import { SessionService } from '../services/sessionService';
import { useTokenExpiry } from '../hooks/useTokenExpiry';

const authStorage = new SecureStorageAdapter();

function createAuth() {
  const api = createAuthApi(apiRequest);
  const sessions = new SessionService(api, apiRequest, authStorage);
  const exchanges = new Map<string, Promise<void>>();

  return {
      sessions,

      login: async (phone: string, password: string) => {
        const version = sessions.beginAuthentication();
        await sessions.completeAuthentication(await api.login(phone, password), version);
      },
      register: async (email: string, password: string, name: string) => {
        const version = sessions.beginAuthentication();
        const challenge = await startPkce('confirm-email');
        const result = await api.register(email.trim(), password, name.trim(), challenge);
        if (result.session) {
          await sessions.completeAuthentication(result.session, version);
          await clearVerifier();
        }
        return result;
      },
      registerPending: async (input: RegisterPendingInput) => {
        const version = sessions.beginAuthentication();
        const result = await api.registerPending(input);
        if (result.session) { await sessions.completeAuthentication(result.session, version); }
        return result;
    },
    verifyRegistration: async (email: string, code: string) =>
    {
        const version = sessions.beginAuthentication();
        await sessions.completeAuthentication(await api.verifyRegistration(email.trim(), code), version);
    },
    resendRegistration: async (email: string) => { await api.resendRegistration(email.trim()); },

    sendEmailOtp: async (email: string) => { await api.sendEmailOtp(email.trim(), await startPkce('reset-password')); },
    sendPhoneOtp: async (phone: string) => { await api.sendPhoneOtp(phone.trim()); },
    verifyEmailOtp: async (email: string, code: string) =>
    {
        const version = sessions.beginAuthentication();
        await sessions.completeAuthentication
        (
            await api.verifyEmailOtp(email.trim(), code),
            version,
        );
    },
    verifyPhoneOtp: async (phone: string, code: string) =>
    {
        const version = sessions.beginAuthentication();
        await sessions.completeAuthentication
        (
            await api.verifyPhoneOtp(phone.trim(), code),
            version,
        );
    },

    exchangeCode: (code: string, purpose: PkcePurpose) => {
      const key = `${purpose}:${code}`;
      const existing = exchanges.get(key);
      if (existing) return existing;
      const version = sessions.beginAuthentication();
      const promise = (async () => {
        const verifier = await getVerifier(purpose);
        await sessions.completeAuthentication(await api.exchange(code, verifier), version);
        await clearVerifier();
      })().catch((error: unknown) => { exchanges.delete(key); throw error; });
      exchanges.set(key, promise);
      return promise;
    },
    logout: async () => {
      exchanges.clear();
      try { await sessions.logout(); } finally { await clearVerifier(); }
    },
    refreshSession: () => sessions.refresh().then(() => {}),
  };
}

type Auth = ReturnType<typeof createAuth>;
const AuthContext = createContext<(Auth & { sessionInfo: AuthSessionInfo | null }) | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [auth] = useState(createAuth);
  const state = useSyncExternalStore(auth.sessions.subscribe, auth.sessions.getSnapshot, auth.sessions.getSnapshot);
  const { msUntilExpiry } = useTokenExpiry(state.expiresAt);

  const sessionInfo = useMemo<AuthSessionInfo | null>(() => state.user ? {
    expiresAt: state.expiresAt,
    msUntilExpiry,
    expiresIn: msUntilExpiry === null ? null : Math.max(0, Math.floor(msUntilExpiry / 1000)),
  } : null, [state.user, state.expiresAt, msUntilExpiry]);

  const value = useMemo(() => ({ ...auth, sessionInfo }), [auth, sessionInfo]);

  useEffect(() => { void auth.sessions.restore(); }, [auth]);
  useEffect(() => {
    const listener = AppState.addEventListener('change', (s) => {
      if (s === 'active') void auth.sessions.refreshIfNeeded().catch(() => {});
    });
    return () => listener.remove();
  }, [auth]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('AuthProvider is required.');
  const state = useSyncExternalStore(auth.sessions.subscribe, auth.sessions.getSnapshot, auth.sessions.getSnapshot);

  return {
    ...state,
    
    sessionInfo: auth.sessionInfo,

    login: auth.login,
    register: auth.register,
    registerPending: auth.registerPending,
    verifyRegistration: auth.verifyRegistration,
    resendRegistration: auth.resendRegistration,

    sendEmailOtp: auth.sendEmailOtp,
    sendPhoneOtp: auth.sendPhoneOtp,
    verifyEmailOtp: auth.verifyEmailOtp,
    verifyPhoneOtp: auth.verifyPhoneOtp,
    
    exchangeCode: auth.exchangeCode,
    logout: auth.logout,
    request: auth.sessions.request,
    setOperationConfirmer: auth.sessions.setConfirmer,
    updateUser: auth.sessions.updateUser,
    retryRestore: auth.sessions.restore,
    refreshSession: auth.refreshSession
  };
}