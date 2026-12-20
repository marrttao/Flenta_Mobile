type CardDesign = 'original' | 'minimal';
type WalletKind = 'apple' | 'google';



interface Preferences
{
	hideBalance: boolean;

	cardDesigns: Record<string, CardDesign>;
	wallets: Record<string, Partial<Record<WalletKind, boolean>>>;
}



const DEFAULT_PREFERENCES: Preferences =
{
	hideBalance: false,

	cardDesigns: {},
	wallets: {},
};



export type { CardDesign, WalletKind, Preferences };

export { DEFAULT_PREFERENCES };
