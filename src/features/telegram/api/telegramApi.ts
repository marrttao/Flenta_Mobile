import type { AuthRequest } from '@/features/auth/types';



interface TelegramStatus
{
    isLinked: boolean;
    username: string | null;
    linkedAt: string | null;
}

interface TelegramLinkResponse
{
    url: string;
    expiresAt: string;
}



const telegramApi =
{
    status: (request: AuthRequest) => request<TelegramStatus>('/api/telegram/status'),
    link: (request: AuthRequest) => request<TelegramLinkResponse>('/api/telegram/link', { method: 'POST' }),
    unlink: (request: AuthRequest) => request<void>('/api/telegram/unlink', { method: 'DELETE' }),
};


export type { TelegramStatus };
export type { TelegramLinkResponse};

export { telegramApi };