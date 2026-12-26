import { createContext, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { storageService, StorageKeys } from '../../../storage';

import { DEFAULT_PREFERENCES, type CardDesign, type PhysicalOrder, type Preferences, type WalletKind } from '../types';



interface PreferencesContextValue
{
	preferences: Preferences;

	setHideBalance: (hidden: boolean) => void;
	setCardDesign: (cardId: string, design: CardDesign) => void;
	setWallet: (cardId: string, wallet: WalletKind, connected: boolean) => void;
	setHiddenCard: (cardId: string, hidden: boolean) => void;
	setCardPin: (cardId: string, pin: string) => void;
	setPhysicalOrder: (cardId: string, order: PhysicalOrder) => void;
}
interface PreferencesProviderProps
{
	children: ReactNode;
}



const PreferencesContext = createContext<PreferencesContextValue | undefined>(undefined);



function normalize(raw: unknown): Preferences
{
	if (typeof raw !== 'object' || raw === null) { return DEFAULT_PREFERENCES; }

	const value = raw as Partial<Preferences>;

	return {
		hideBalance: value.hideBalance === true,
		cardDesigns: typeof value.cardDesigns === 'object' && value.cardDesigns !== null ? value.cardDesigns : {},
		wallets: typeof value.wallets === 'object' && value.wallets !== null ? value.wallets : {},
		hiddenCards: typeof value.hiddenCards === 'object' && value.hiddenCards !== null ? value.hiddenCards : {},
		cardPins: typeof value.cardPins === 'object' && value.cardPins !== null ? value.cardPins : {},
		physicalOrders: typeof value.physicalOrders === 'object' && value.physicalOrders !== null ? value.physicalOrders : {},
	};
}

function PreferencesProvider({ children }: PreferencesProviderProps)
{
	const [preferences, setPreferences] = useState<Preferences>(DEFAULT_PREFERENCES);
	const changedRef = useRef(false);

	useEffect
	(
		() =>
		{
			let active = true;

			(
				async () =>
				{
					try
					{
						const stored = await storageService.getItem<unknown>(StorageKeys.PREFERENCES);
						if (active && !changedRef.current) { setPreferences(normalize(stored)); }
					} catch (error: unknown) { console.warn('PreferencesProvider: failed to restore preferences', error); }
				}
			)();

			return () => { active = false; };
		},
		[]
	);

	const update = useCallback
	(
		(change: (current: Preferences) => Preferences) =>
		{
			changedRef.current = true;

			setPreferences
			(
				(current) =>
				{
					const next = change(current);

					void storageService.setItem(StorageKeys.PREFERENCES, next).catch((error: unknown) => { console.warn('PreferencesProvider: failed to persist preferences', error); });

					return next;
				}
			);
		},
		[]
	);

	const setHideBalance = useCallback((hidden: boolean) => update((current) => ({ ...current, hideBalance: hidden })), [update]);

	const setCardDesign = useCallback
	(
		(cardId: string, design: CardDesign) => update((current) => ({ ...current, cardDesigns: { ...current.cardDesigns, [cardId]: design } })),
		[update]
	);

	const setWallet = useCallback
	(
		(cardId: string, wallet: WalletKind, connected: boolean) =>
			update((current) => ({ ...current, wallets: { ...current.wallets, [cardId]: { ...current.wallets[cardId], [wallet]: connected } } })),
		[update]
	);

	const setHiddenCard = useCallback
	(
		(cardId: string, hidden: boolean) => update((current) => ({ ...current, hiddenCards: { ...current.hiddenCards, [cardId]: hidden } })),
		[update]
	);

	const setCardPin = useCallback
	(
		(cardId: string, pin: string) => update((current) => ({ ...current, cardPins: { ...current.cardPins, [cardId]: pin } })),
		[update]
	);

	const setPhysicalOrder = useCallback
	(
		(cardId: string, order: PhysicalOrder) => update((current) => ({ ...current, physicalOrders: { ...current.physicalOrders, [cardId]: order } })),
		[update]
	);

	const value = useMemo<PreferencesContextValue>
	(
		() => ({ preferences, setHideBalance, setCardDesign, setWallet, setHiddenCard, setCardPin, setPhysicalOrder }),
		[preferences, setHideBalance, setCardDesign, setWallet, setHiddenCard, setCardPin, setPhysicalOrder]
	);

	return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}



export type { PreferencesContextValue, PreferencesProviderProps };

export { PreferencesContext, PreferencesProvider };