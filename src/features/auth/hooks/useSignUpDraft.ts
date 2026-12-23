import type { SignUpDraft, PersistedSignUpDraft } from '../utils/signUpDraft';

import { StorageKeys } from '@/storage';

import { storageService } from '@/storage';

import { useState, useEffect, useCallback, useRef } from 'react';
import { parseStoredDraft, toPersisted } from '../utils/signUpDraft';



type StoredSignUpDraft =
{
	draft: PersistedSignUpDraft;
	savedAt: number;
};



const DEFAULT_DRAFT: SignUpDraft =
{
	fullName: '',
	dateOfBirth: null,
	phone: '',
	email: '',
	taxNumber: '',
};



async function readFreshDraft(): Promise<PersistedSignUpDraft | null>
{
	const stored = await storageService.getItem<unknown>(StorageKeys.SIGN_UP_DRAFT);
	if (stored === null) { return null; }

	const draft = parseStoredDraft(stored);

	if (!draft)
	{
		await storageService.removeItem(StorageKeys.SIGN_UP_DRAFT);
		return null;
	}

	return draft;
}



function useSignUpDraft()
{
	const [draft, setDraft] = useState<SignUpDraft>(DEFAULT_DRAFT);
	const [isLoaded, setIsLoaded] = useState(false);
    const isMountedRef = useRef(true);

	useEffect
	(
		() =>
		{
			isMountedRef.current = true;

			(
                async () =>
                {
                    try
                    {
                        const stored = await readFreshDraft();
                        if (isMountedRef.current && stored) { setDraft(previous => ({ ...previous, ...stored })); }
                    }
                    catch {}
                    finally
                    {
                        if (isMountedRef.current) { setIsLoaded(true); }
                    }
                }
            )();

			return () => { isMountedRef.current = false; };
		},
		[]
	);



	const saveDraft = useCallback
	(
		async (data: SignUpDraft) =>
		{
			setDraft(data);

			const payload: StoredSignUpDraft =
            {
				draft: toPersisted(data),
				savedAt: Date.now(),
			};

			await storageService.setItem(StorageKeys.SIGN_UP_DRAFT, payload);
		},
		[]
	);

	const clearDraft = useCallback
	(
		async () =>
		{
			setDraft(DEFAULT_DRAFT);
			await storageService.removeItem(StorageKeys.SIGN_UP_DRAFT);
		},
		[]
	);


    
	return { draft, isLoaded, saveDraft, clearDraft };
}



export type { SignUpDraft };

export { useSignUpDraft };