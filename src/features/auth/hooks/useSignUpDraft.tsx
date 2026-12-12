import { StorageKeys } from '@/storage';

import { storageService } from '@/storage';

import { useState, useEffect, useCallback, useRef } from 'react';



type SignUpDraft =
{
	fullName: string;
	dateOfBirth: string | null;
	phone: string;
	email: string;
	taxNumber: string;
};

type PersistedSignUpDraft = Omit<SignUpDraft, 'taxNumber'>;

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
const DRAFT_TTL_MS = 0.25 * 24 * 60 * 60 * 1000;



function toPersisted(draft: SignUpDraft): PersistedSignUpDraft
{
	const { taxNumber: _omit, ...rest } = draft;
	return rest;
}

async function readFreshDraft(): Promise<PersistedSignUpDraft | null>
{
	const stored = await storageService.getItem<StoredSignUpDraft>(StorageKeys.SIGN_UP_DRAFT);
	if (!stored) { return null; }

	const isValid = typeof stored.savedAt === 'number' && Date.now() - stored.savedAt <= DRAFT_TTL_MS;

	if (!isValid)
	{
		await storageService.removeItem(StorageKeys.SIGN_UP_DRAFT);
		return null;
	}

	return stored.draft;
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