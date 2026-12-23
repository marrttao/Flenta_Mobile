import type { AppTheme } from '../../theme/types';
import type { Account, Transaction } from '../types';

import { useThemedStyles } from '../../theme/hooks/useThemedStyles';
import { useTheme } from '../../theme';
import { useFormatters, useTranslation } from '../../localization';

import { Text, View } from 'react-native';

import { Icon } from '../../../components/ui';

import { transactionDirection, transactionIcon } from '../utils/direction';



const createStyles = (theme: AppTheme) =>
(
	{
		row:
		{
			minHeight: 87,

			flexDirection: 'row' as const,
			alignItems: 'center' as const,
			gap: theme.spacing.md,

			paddingVertical: theme.spacing.md,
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

		details:
		{
			flex: 1,
			gap: theme.spacing.xxs,
		},
		title:
		{
			...theme.typography.bodyText,

			color: theme.colors.neutral.primary,
		},
		meta:
		{
			...theme.typography.secondaryLabel,
			fontSize: 12,

			color: theme.colors.neutral.secondary,
		},

		trailing:
		{
			alignItems: 'flex-end' as const,
			gap: theme.spacing.xs,
		},
		amount:
		{
			...theme.typography.bodyText,
			fontFamily: theme.typography.buttonText.fontFamily,
			fontSize: 14,

			color: theme.colors.neutral.primary,
		},
		amount_income:
		{
			color: theme.colors.feedback.color.success,
		},

		pill:
		{
			height: 20,

			justifyContent: 'center' as const,

			paddingHorizontal: theme.spacing.sm,

			borderRadius: 6,
		},
		pill_text:
		{
			...theme.typography.secondaryLabel,
			fontSize: 11,
		},
	}
);



interface TransactionRowProps
{
	transaction: Transaction;
	accounts: readonly Account[];
}



function TransactionRow({ transaction, accounts }: TransactionRowProps)
{
	const { theme } = useTheme();
	const { translate } = useTranslation();
	const { formatDate, formatAmount } = useFormatters();

	const styles = useThemedStyles(createStyles);

	const direction = transactionDirection(transaction, accounts);
	const sign = direction === 'income' ? '+' : direction === 'expense' ? '−' : '';

	const pill =
		transaction.status === 'Completed' ? { background: theme.colors.feedback.bg.success, color: theme.colors.feedback.color.success }
		: transaction.status === 'Pending' ? { background: theme.colors.feedback.bg.warning, color: theme.colors.feedback.color.warning }
		: { background: theme.colors.feedback.bg.error, color: theme.colors.feedback.color.error };

	return (
		<View style={styles.row}>
			<View style={styles.icon}><Icon name={transactionIcon(transaction.kind)} size={20} color={theme.colors.action.link}/></View>

			<View style={styles.details}>
				<Text numberOfLines={1} style={styles.title}>{translate(`transactions.kind.${transaction.kind}`)}</Text>
				<Text style={styles.meta}>{formatDate(transaction.createdAt, { dateStyle: 'medium', timeStyle: 'short' })}</Text>
			</View>

			<View style={styles.trailing}>
				<Text style={[styles.amount, direction === 'income' && styles.amount_income]}>{`${sign}${formatAmount(transaction.amount)} ${transaction.currency}`}</Text>

				<View style={[styles.pill, { backgroundColor: pill.background }]}>
					<Text style={[styles.pill_text, { color: pill.color }]}>{translate(`transactions.status.${transaction.status}`)}</Text>
				</View>
			</View>
		</View>
	);
}



export type { TransactionRowProps };

export { TransactionRow };
