import { useCallback, useMemo, useState } from 'react';
import type { AppTheme } from '../../theme/types';

import { Pressable, Text, TextInput, View } from 'react-native';

import { Button, Icon, Loader, Message, Screen, Segmented } from '../../../components/ui';

import { groupByDay } from '../../localization/utils/days';
import { useAuth } from '../../auth/providers/AuthProvider';
import { useFormatters, useTranslation } from '../../localization';
import { useThemedStyles } from '../../theme/hooks/useThemedStyles';
import { useTheme } from '../../theme';

import { TransactionRow } from '../../banking/components/TransactionRow';
import { transactionDirection } from '../../banking/utils/direction';
import type { Account, Transaction } from '../../banking/types';

import { resolveErrorMessage } from '@/api/errors';
import { useFocusEffect } from 'expo-router';



const createStyles = (theme: AppTheme) =>
(
	{
		search:
		{
			height: 52,

			flexDirection: 'row' as const,
			alignItems: 'center' as const,
			gap: theme.spacing.md,

			paddingHorizontal: theme.spacing.lg,

			borderRadius: theme.radii.lg,
			backgroundColor: theme.colors.neutral.input,
			borderWidth: 1,
			borderColor: theme.colors.neutral.divider,
		},
		input:
		{
			flex: 1,

			...theme.typography.bodyText,

			color: theme.colors.neutral.primary,
		},
		day:
		{
			...theme.typography.secondaryLabel,

			paddingTop: theme.spacing.sm,
			color: theme.colors.neutral.secondary,
		},
		list:
		{
			paddingHorizontal: theme.spacing.lg,

			borderRadius: theme.radii.xl,
			backgroundColor: theme.colors.neutral.base,
		},
		empty:
		{
			...theme.typography.bodyText,

			textAlign: 'center' as const,
			color: theme.colors.neutral.secondary,
		},
	}
);



type Filter = 'all' | 'income' | 'expense';

const PAGE_SIZE = 20;



function TransactionsScreen()
{
	const { theme } = useTheme();
	const { translate } = useTranslation();
	const { formatDate } = useFormatters();
	const { request } = useAuth();

	const styles = useThemedStyles(createStyles);

	const [query, setQuery] = useState('');
	const [filter, setFilter] = useState<Filter>('all');

	const [accounts, setAccounts] = useState<Account[]>([]);
	const [items, setItems] = useState<Transaction[]>([]);
	const [more, setMore] = useState(false);
	const [pending, setPending] = useState(true);
	const [error, setError] = useState('');

	const load = useCallback
	(
		async (offset: number, reset: boolean) =>
		{
			setPending(true);
			setError('');

			try
			{
				const q = query.trim();
				const [own, page] = await Promise.all
				([
					request<Account[]>('/api/accounts'),
					request<Transaction[]>(`/api/transactions?offset=${offset}&limit=${PAGE_SIZE}${q ? `&q=${encodeURIComponent(q)}` : ''}`),
				]);

				setAccounts(own);
				setItems((current) => (reset ? page : [...current, ...page]));
				setMore(page.length === PAGE_SIZE);
			}
			catch (failure) { setError(resolveErrorMessage(failure, translate)); }
			finally { setPending(false); }
		},
		[query, request, translate]
	);

	useFocusEffect(useCallback(() => { const timer = setTimeout(() => void load(0, true), 250); return () => clearTimeout(timer); }, [load]));

	const visible = useMemo
	(
		() => items.filter((item) => filter === 'all' || transactionDirection(item, accounts) === (filter === 'income' ? 'income' : 'expense')),
		[items, accounts, filter]
	);

	const groups = useMemo
	(
		() => groupByDay(visible, (item) => item.createdAt, { today: translate('transactions.today'), yesterday: translate('transactions.yesterday'), format: (date) => formatDate(date, { dateStyle: 'long' }) }),
		[visible, translate, formatDate]
	);

	return (
		<Screen title={translate('transactions.title')}>
			<View style={styles.search}>
				<Icon name="search" size={20} color={theme.colors.neutral.secondary}/>
				<TextInput accessibilityLabel={translate('transactions.search')} placeholder={translate('transactions.search')} placeholderTextColor={theme.colors.neutral.secondary} value={query} onChangeText={setQuery} style={styles.input} returnKeyType="search" autoCorrect={false}/>
				{query.length > 0 && <Pressable accessibilityRole="button" accessibilityLabel={translate('common.close')} hitSlop={8} onPress={() => setQuery('')}><Icon name="close" size={18} color={theme.colors.neutral.secondary}/></Pressable>}
			</View>

			<Segmented
				value={filter}
				onChange={setFilter}
				options={[{ value: 'all', label: translate('transactions.all') }, { value: 'income', label: translate('transactions.income') }, { value: 'expense', label: translate('transactions.expenses') }]}
			/>

			<Message error={error}/>
			{pending && items.length === 0 && <Loader overlay/>}

			{
				groups.map
				(
					(group) =>
					(
						<View key={group.key}>
							<Text style={styles.day}>{group.title}</Text>
							<View style={styles.list}>{group.items.map((item) => <TransactionRow key={item.id} transaction={item} accounts={accounts}/>)}</View>
						</View>
					)
				)
			}

			{!pending && !error && groups.length === 0 && <Text style={styles.empty}>{translate('transactions.empty')}</Text>}

			{more && <Button title={translate('transactions.more')} secondary disabled={pending} onPress={() => void load(items.length, false)}/>}
		</Screen>
	);
}



export { TransactionsScreen };
