import { useLocalSearchParams } from 'expo-router';

import { useAuth } from '../../auth/providers/AuthProvider';
import { useFormatters, useTranslation } from '../../localization';
import { usePreferences } from '../../preferences';
import { useBanking } from '../../banking/hooks/useBanking';

import { isBlocked, maskedLabel } from '../utils/card';



/** The card a card screen works on: the one named by the `id` route param, or the first card. */
function useCard()
{
	const { id } = useLocalSearchParams<{ id?: string }>();

	const { user } = useAuth();
	const { translate } = useTranslation();
	const { formatAmount } = useFormatters();
	const { preferences } = usePreferences();

	const banking = useBanking();

	const card = banking.cards.find((item) => item.id === id) ?? banking.cards[0];
	const account = banking.accounts.find((item) => item.id === card?.accountId);
	const currency = account?.currency ?? '';

	const display = card
		? {
			typeLabel: `${currency} · ${translate('cards.debit')}`,
			maskedNumber: maskedLabel(card),
			holder: user?.displayName || user?.email || '',
			balanceLabel: translate('cards.balance'),
			balance: `${formatAmount(account?.balance ?? 0)} ${currency}`,
			design: preferences.cardDesigns[card.id],
			blocked: isBlocked(card),
		}
		: null;

	return { ...banking, card, account, currency, display };
}



export { useCard };
