import { useCallback, useState } from 'react';
import type { AppTheme } from '../../theme/types';

import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';

import { Button, Icon, Loader, Message, Screen } from '../../../components/ui';

import { useAuth } from '../../auth/providers/AuthProvider';
import { useFormatters, useTranslation } from '../../localization';
import { useThemedStyles } from '../../theme/hooks/useThemedStyles';
import { useTheme } from '../../theme';

import type { Account, Card, Transaction } from '../../banking/types';
import { transactionDirection } from '../../banking/utils/direction';
import { resolveErrorMessage } from '@/api/errors';



const createStyles = (theme: AppTheme) =>
(
	{
		head:
		{
			flexDirection: 'row' as const,
			alignItems: 'center' as const,
			justifyContent: 'space-between' as const,
			gap: theme.spacing.md,
		},
		head_left:
		{
			flexDirection: 'row' as const,
			alignItems: 'center' as const,
			gap: theme.spacing.md,
		},
		icon:
		{
			width: 40,
			height: 40,

			alignItems: 'center' as const,
			justifyContent: 'center' as const,

			borderRadius: theme.radii.lg,
			backgroundColor: theme.colors.neutral.input,
		},
		title:
		{
			...theme.typography.bodyText,

			color: theme.colors.neutral.primary,
		},
		subtitle:
		{
			...theme.typography.secondaryLabel,
			fontSize: 12,

			color: theme.colors.neutral.secondary,
		},
		amount:
		{
			...theme.typography.h4,

			color: theme.colors.neutral.primary,
		},
		row:
		{
			flexDirection: 'row' as const,
			justifyContent: 'space-between' as const,
			gap: theme.spacing.md,
		},
		text:
		{
			...theme.typography.bodyText,

			color: theme.colors.neutral.secondary,
		},
		value:
		{
			...theme.typography.bodyText,

			color: theme.colors.neutral.primary,
		},
	}
);

function TransactionDetailsScreen()
{
	const { theme } = useTheme();
	const { translate } = useTranslation();
	const { formatDate, formatMoney } = useFormatters();
	const { request } = useAuth();
	const styles = useThemedStyles(createStyles);

	const { id } = useLocalSearchParams<{ id: string }>();

	const [transaction, setTransaction] = useState<Transaction | null>(null);
	const [accounts, setAccounts] = useState<Account[]>([]);
	const [cards, setCards] = useState<Card[]>([]);
	const [pending, setPending] = useState(true);
	const [error, setError] = useState('');

	const load = useCallback
	(
		async () =>
		{
			setPending(true);
			setError('');
			try
			{
				const [tx, own, list] = await Promise.all
				([
					request<Transaction>(`/api/transactions/${encodeURIComponent(id)}`),
					request<Account[]>('/api/accounts'),
					request<Card[]>('/api/cards'),
				]);
				setTransaction(tx);
				setAccounts(own);
				setCards(list);
			}
			catch (failure) { setError(resolveErrorMessage(failure, translate)); }
			finally { setPending(false); }
		},
		[id, request, translate]
	);

	useFocusEffect(useCallback(() => { void load(); }, [load]));

	const direction = transaction ? transactionDirection(transaction, accounts) : 'neutral';
	const card = transaction?.cardId ? cards.find((item) => item.id === transaction.cardId) : undefined;
	const account = transaction ? accounts.find((item) => item.id === transaction.sourceAccountId || item.id === transaction.destinationAccountId) : undefined;
	const sign = direction === 'income' ? '+' : direction === 'expense' ? '−' : '';
	const last4 = card?.maskedNumber ? card.maskedNumber.slice(-4) : '';
	const paidWith = card && account ? `Visa ${translate('cards.debit')} · •••• ${last4}` : '';

	return (
		<Screen title={translate('transactions.details.title')}>
			<Message error={error}/>
			{pending && !transaction && <Loader overlay/>}

			{
				transaction && (
					<>
						<View style={styles.head}>
							<View style={styles.head_left}>
								<View style={styles.icon}><Icon name="bag" size={20} color={theme.colors.action.link}/></View>
								<View>
									<Text style={styles.title}>{transaction.merchant || translate(`transactions.kind.${transaction.kind}`)}</Text>
									<Text style={styles.subtitle}>{formatDate(transaction.createdAt, { dateStyle: 'medium', timeStyle: 'short' })}</Text>
								</View>
							</View>
							<Text style={styles.amount}>{`${sign}${formatMoney(transaction.amount, transaction.currency)}`}</Text>
						</View>

						<Text style={styles.text}>{`${translate(`transactions.status.${transaction.status}`)} · ${formatDate(transaction.createdAt, { dateStyle: 'medium', timeStyle: 'short' })}`}</Text>

						{paidWith ? <Text style={styles.text}>{`${translate('transactions.details.paidWith')} ${paidWith}`}</Text> : null}

						{transaction.category && <Text style={styles.text}>{`${translate('transactions.details.category')}: ${translate(`transactions.categories.${transaction.category}`)}`}</Text>}
						{transaction.merchant && <Text style={styles.text}>{`${translate('transactions.details.merchant')}: ${transaction.merchant}`}</Text>}
						{transaction.reference && <Text style={styles.text}>{`${translate('transactions.details.reference')}: ${transaction.reference}`}</Text>}
						{account && <Text selectable style={styles.text}>{`${translate('transactions.details.accountIban')}: ${account.iban}`}</Text>}

						<Button title={translate('transactions.details.back')} secondary onPress={() => (router.canGoBack() ? router.back() : router.replace('/transactions'))}/>
					</>
				)
			}
		</Screen>
	);
}



export { TransactionDetailsScreen };