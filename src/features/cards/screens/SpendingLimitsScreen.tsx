import { isBlocked } from '../utils/card';

import type { AppTheme } from '../../theme/types';

import { useState } from 'react';

import { Text, View } from 'react-native';

import { Button, Field, Loader, Message, Screen, useAction, useToast } from '../../../components/ui';

import { useFormatters, useTranslation } from '../../localization';
import { useThemedStyles } from '../../theme/hooks/useThemedStyles';

import { parseAmount } from '../../banking/utils/money';

import { CardCaption } from '../components/CardCaption';
import { useCard } from '../hooks/useCard';
import { lastDigits } from '../utils/card';



const createStyles = (theme: AppTheme) =>
(
	{
		panel:
		{
			gap: theme.spacing.md,

			padding: theme.spacing.lg,

			borderRadius: theme.radii.xl,
			backgroundColor: theme.colors.neutral.base,
		},
		current:
		{
			flexDirection: 'row' as const,
			justifyContent: 'space-between' as const,
		},
		label:
		{
			...theme.typography.secondaryLabel,

			color: theme.colors.neutral.secondary,
		},
		value:
		{
			...theme.typography.bodyText,

			color: theme.colors.neutral.primary,
		},
		text:
		{
			...theme.typography.secondaryLabel,

			color: theme.colors.neutral.secondary,
		},
	}
);



/** The backend stores "no limit" as 10 billion, the same ceiling money operations accept. */
const NO_LIMIT = 10_000_000_000;



function SpendingLimitsScreen()
{
	const { translate } = useTranslation();
	const { formatAmount } = useFormatters();
	const { showToast } = useToast();

	const styles = useThemedStyles(createStyles);
	const action = useAction();

	const { card, currency, pending, error, api, reload } = useCard();
	const blocked = card ? isBlocked(card) : false;

	// An edit is only valid for the limit it started from; after a save or reload the field shows the stored limit again.
	// NOTE: must be called before any early return.
	const [edit, setEdit] = useState<{ base: number | undefined; text: string } | null>(null);

	if (card && blocked)
	{
		return (
			<Screen title={translate('limits.title')}>
				<Message error={error || translate('blocked.unavailable')}/>
			</Screen>
		);
	}

	const value = edit && edit.base === card?.monthlyLimit ? edit.text : null;
	const setValue = (text: string) => setEdit({ base: card?.monthlyLimit, text });

	const unlimited = !card || card.monthlyLimit >= NO_LIMIT;
	const shown = value ?? (unlimited ? '' : String(card?.monthlyLimit ?? ''));

	const save = () => void action.run
	(
		async () =>
		{
			if (!card) { return; }

			const monthlyLimit = shown.trim() === '' ? NO_LIMIT : parseAmount(shown);

			await api.updateCardSettings(card.id, { onlinePayments: card.onlinePayments, contactlessPayments: card.contactlessPayments, cashWithdrawals: card.cashWithdrawals, monthlyLimit });
			await reload();

			showToast({ type: 'success', title: translate('ui.saved') });
		}
	);

	return (
		<Screen title={translate('limits.title')}>
			<Message error={error || action.error}/>
			{pending && !card && <Loader overlay/>}

			{card && <CardCaption plain text={`${translate('limits.caption')} · Visa •••• ${lastDigits(card)}`}/>}

			{card && (
				<View style={styles.panel}>
					<View style={styles.current}>
						<Text style={styles.label}>{translate('limits.current')}</Text>
						<Text style={styles.value}>{unlimited ? translate('limits.none') : `${formatAmount(card.monthlyLimit)} ${currency}`}</Text>
					</View>

					<Field label={`${translate('limits.label')}${currency ? `, ${currency}` : ''}`} value={shown} onChangeText={setValue} keyboardType="decimal-pad" placeholder={translate('limits.none')} editable={!card.adminFrozen}/>
					<Button title={translate('ui.save')} disabled={action.busy || card.adminFrozen} onPress={save}/>
				</View>
			)}

			<Text style={styles.text}>{translate('limits.hint')}</Text>
			{card?.adminFrozen && <Message error={translate('cardSettings.frozen')}/>}
		</Screen>
	);
}



export { SpendingLimitsScreen };