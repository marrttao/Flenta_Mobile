import { useRef, useState } from 'react';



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
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');
	const [message, setMessage] = useState('');

	const locked = useRef(false);

	const run = async (action: () => Promise<void>) =>
	{
		if (locked.current) { return; }

		locked.current = true;
		setBusy(true);
		setError('');
		setMessage('');

		try { await action(); }
		catch (failure) { setError(failure instanceof Error ? failure.message : 'Не вдалося виконати дію.'); }
		finally { locked.current = false; setBusy(false); }
	};

	return { busy, error, message, setMessage, run };
}



export type { UseActionResult };

export { useAction };