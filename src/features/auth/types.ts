export type { AuthRequestOptions, AuthRequest } from '@/api/types';

export interface AuthSession { accessToken: string; refreshToken: string; expiresIn: number; user: AuthUser }
export interface RegistrationResult { requiresEmailConfirmation: boolean; session: AuthSession | null }

export interface AsyncStorageAdapter
{
    getItem(key: string): Promise<string | null>;
    setItem(key: string, value: string): Promise<void>;
    removeItem(key: string): Promise<void>;
}

export interface AuthSessionInfo
{
    expiresAt: number | null;
    msUntilExpiry: number | null;
    expiresIn: number | null;
}

export interface RegisterPendingInput
{
    email: string;
    password: string;
    displayName: string;
    fullName: string;
    dateOfBirth: string;
    phone: string | null;
    taxNumber: string;
}

export interface AuthUser
{
    id: string;
    email: string;
    displayName: string;
    emailConfirmed: boolean;
    phone?: string | null;
    contactPhone?: string | null;
}