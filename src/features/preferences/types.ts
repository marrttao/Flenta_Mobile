type CardDesign = 'original' | 'minimal';
type WalletKind = 'apple' | 'google';

interface PhysicalOrder
{
	orderNumber: string;
	recipient: string;
	phone: string;
	address: string;
	createdAt: string;
}

interface Preferences
{
	hideBalance: boolean;

	cardDesigns: Record<string, CardDesign>;
	wallets: Record<string, Partial<Record<WalletKind, boolean>>>;
	hiddenCards: Record<string, boolean>;
	cardPins: Record<string, string>;
	physicalOrders: Record<string, PhysicalOrder>;
}

const DEFAULT_PREFERENCES: Preferences =
{
	hideBalance: false,

	cardDesigns: {},
	wallets: {},
	hiddenCards: {},
	cardPins: {},
	physicalOrders: {},
};



export type { CardDesign, WalletKind, PhysicalOrder, Preferences };

export { DEFAULT_PREFERENCES };