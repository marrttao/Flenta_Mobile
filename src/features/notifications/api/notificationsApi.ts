import type { AuthRequest } from '../../auth/types';
import type { AppNotification } from '../types';



function createNotificationsApi(request: AuthRequest)
{
	return {
		list: () => request<AppNotification[]>('/api/notifications'),
		markRead: (id: string) => request<unknown>(`/api/notifications/${encodeURIComponent(id)}/read`, { method: 'POST' }),
	};
}



type NotificationsApi = ReturnType<typeof createNotificationsApi>;



export type { NotificationsApi };

export { createNotificationsApi };
