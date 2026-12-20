import type { AuthRequest } from '../../auth/types';
import type { SupportConversation, SupportSummary } from '../types';



function createSupportApi(request: AuthRequest)
{
	return {
		list: () => request<SupportSummary[]>('/api/support/requests'),
		get: (id: string) => request<SupportConversation>(`/api/support/requests/${encodeURIComponent(id)}`),
		create: (subject: string, body: string) => request<SupportSummary>('/api/support/requests', { method: 'POST', body: { subject, body, kind: 'Message' } }),
		reply: (id: string, body: string) => request<boolean>(`/api/support/requests/${encodeURIComponent(id)}/messages`, { method: 'POST', body: { body } }),
		close: (id: string) => request<boolean>(`/api/support/requests/${encodeURIComponent(id)}/close`, { method: 'POST' }),
	};
}



type SupportApi = ReturnType<typeof createSupportApi>;



export type { SupportApi };

export { createSupportApi };
