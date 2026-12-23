import type { ApiRequest } from '@/api/types';
import type { AuthSession, RegistrationResult, RegisterPendingInput } from '../types';

export function createAuthApi(request: ApiRequest) {
  return {
    login: (phone: string, password: string) =>
      request<AuthSession>('/api/auth/phone/login', { method: 'POST', body: { phone, password } }),
    register: (email: string, password: string, displayName: string, codeChallenge: string) =>
      request<RegistrationResult>('/api/auth/register', { method: 'POST', body: { email, password, displayName, codeChallenge, client: 'mobile' } }),
    registerPending: (input: RegisterPendingInput) =>
      request<AuthSession>('/api/auth/register-pending', { method: 'POST', body: input }),
    refresh: (refreshToken: string) =>
      request<AuthSession>('/api/auth/refresh', { method: 'POST', body: { refreshToken } }),

    sendEmailOtp: (email: string, codeChallenge: string) =>
      request<void>('/api/auth/recover', { method: 'POST', body: { email, codeChallenge, client: 'mobile' }, }),
    verifyEmailOtp: (email: string, code: string) =>
      request<AuthSession>('/api/auth/verify-recovery', { method: 'POST', body: { email, code }, }),
    sendPhoneOtp: (phone: string) =>
      request<void>('/api/auth/telegram-recovery/request', { method: 'POST', body: { phoneNumber: phone }, }),
    verifyPhoneOtp: (phone: string, code: string) =>
      request<AuthSession>('/api/auth/telegram-recovery/verify', { method: 'POST', body: { phoneNumber: phone, code }, }),

    exchange: (code: string, codeVerifier: string) =>
      request<AuthSession>('/api/auth/exchange', { method: 'POST', body: { code, codeVerifier } }),
    logout: (token: string) =>
      request<void>('/api/auth/logout', { method: 'POST', token }),
    changePassword: (newPassword: string) =>
      request<void>('/api/auth/password', { method: 'PUT', body: { newPassword } }),
  };
}

export type AuthApi = ReturnType<typeof createAuthApi>;