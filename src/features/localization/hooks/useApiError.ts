import { useCallback } from 'react';

import { resolveErrorMessage } from '@/api/errors';
import { useTranslation } from './useTranslation';



type TranslateError = (error: unknown) => string;



function useApiError(): TranslateError
{
	const { translate } = useTranslation();

	return useCallback((error: unknown) => resolveErrorMessage(error, translate), [translate]);
}



export type { TranslateError };

export { useApiError };