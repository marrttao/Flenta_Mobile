import { useCallback, useMemo } from 'react';

import { useAuth } from '../../auth/providers/AuthProvider';
import { useResource } from '../../../hooks/useResource';

import { createBankingApi } from '../api/bankingApi';



/** Accounts, cards and the latest transactions for the signed-in user, reloaded every time the screen gains focus. */
function useBanking()
{
	const { request } = useAuth();

	const api = useMemo(() => createBankingApi(request), [request]);
	const resource = useResource(useCallback(() => api.snapshot(0), [api]));

	return {
		api,
		accounts: resource.data?.accounts ?? [],
		cards: resource.data?.cards ?? [],
		transactions: resource.data?.transactions ?? [],
		pending: resource.pending,
		error: resource.error,
		loaded: resource.data !== null,
		reload: resource.reload,
	};
}



export { useBanking };
