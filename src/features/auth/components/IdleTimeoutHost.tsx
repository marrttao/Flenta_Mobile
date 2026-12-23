import { activityTracker } from '@/components/ActivityTracking';

import { useAuth } from '../providers/AuthProvider';
import { useIdleTimeout } from '../hooks/useIdleTimeout';

import { IdleTimeoutModal } from './IdleTimeoutModal';



function IdleTimeoutHost()
{
	const auth = useAuth();

	const idle = useIdleTimeout
	(
		{
			expiresAt: auth.expiresAt,
			msBeforeExpiry: 30_000,

			getLastActivityAt: () => activityTracker.getLastActivityAt(),
			msIdleThreshold: 30_000,
			autoRefreshIfActive: true,

			onRefresh: auth.refreshSession,
			onLogout: auth.logout
		}
	);

	return (
		<IdleTimeoutModal isOpen={idle.isModalOpen} secondsLeft={idle.secondsLeft} onStay={idle.stayHere} onLogout={idle.logoutNow}/>
	);
}

export { IdleTimeoutHost };