import type { AuthRequest } from '../../auth/types';

export interface KycStatus { provider: string; status: string; canAccess: boolean; sandbox: boolean; failureCode: string | null; updatedAt: string | null }
export interface KycSession { sessionId: string; url: string; sandbox: boolean }

export interface SavePersonalDetailsInput
{
    fullName: string;
    taxNumber: string;
    documentType: 'id_card' | 'passport';
    documentNumber: string;
    dateOfIssue: string;
    issuingAuthority: string;
}

export const kycApi = {
    status: (request: AuthRequest) => request<KycStatus>('/api/kyc'),
    refresh: (request: AuthRequest) => request<KycStatus>('/api/kyc/refresh', { method: 'POST' }),
    session: (request: AuthRequest) => request<KycSession>('/api/kyc/session', { method: 'POST' }),
    
    savePersonalDetails: (request: AuthRequest, input: SavePersonalDetailsInput) =>
        request<unknown>('/api/kyc/personal-details', { method: 'POST', body: input }),
};