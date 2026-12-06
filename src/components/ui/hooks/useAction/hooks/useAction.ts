import { useCallback, useEffect, useRef, useState } from 'react';

import { resolveErrorMessage } from '@/api/errors';
import { useTranslation } from '@/features/localization';



interface UseActionResult
{
	busy: boolean;
	error: string;
	message: string;

	setMessage: (message: string) => void;
	run: (action: () => Promise<void>) => Promise<void>;
}



function useAction(): UseActionResult
{
	const { translate } = useTranslation();

	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');
	const [message, setMessage] = useState('');

	const locked = useRef(false);

	const translateRef = useRef(translate);
	useEffect(() => { translateRef.current = translate; }, [translate]);

	const run = useCallback
	(
		async (action: () => Promise<void>) =>
		{
			if (locked.current) { return; }

			locked.current = true;
			setBusy(true);
			setError('');
			setMessage('');

			try { await action(); }
			catch (failure) { setError(resolveErrorMessage(failure, translateRef.current)); }
			finally { locked.current = false; setBusy(false); }
		},
		[]
	);

	return { busy, error, message, setMessage, run };
}



export type { UseActionResult };

export { useAction };