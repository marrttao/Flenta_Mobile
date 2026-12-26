import { useCallback, useMemo, useState } from 'react';
import type { AppTheme } from '../../theme/types';

import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Pressable, Text, TextInput, View } from 'react-native';

import { Button, Icon, Loader, Message, Screen } from '../../../components/ui';

import { groupByDay } from '../../localization/utils/days';
import { useAuth } from '../../auth/providers/AuthProvider';
import { useFormatters, useTranslation } from '../../localization';
import { useThemedStyles } from '../../theme/hooks/useThemedStyles';
import { useTheme } from '../../theme';

import { TransactionRow } from '../../banking/components/TransactionRow';
import { transactionDirection } from '../../banking/utils/direction';
import type { Account, Card, Transaction } from '../../banking/types';

import { resolveErrorMessage } from '@/api/errors';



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
		chip:
		{
			flexDirection: 'row' as const,
			alignItems: 'center' as const,
			justifyContent: 'space-between' as const,
			gap: theme.spacing.md,

			paddingHorizontal: theme.spacing.lg,
			paddingVertical: theme.spacing.md,

			borderRadius: theme.radii.lg,
			backgroundColor: theme.colors.action.secondary,
		},
		chip_text:
		{
			flex: 1,

			...theme.typography.secondaryLabel,

			color: theme.colors.action.link,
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



const PAGE_SIZE = 20;

type Direction = '' | 'incoming' | 'outgoing';

function TransactionsScreen()
{
	const { theme } = useTheme();
	const { translate } = useTranslation();
	const { formatDate } = useFormatters();
	const { request } = useAuth();

	const styles = useThemedStyles(createStyles);

	const params = useLocalSearchParams<{ q?: string; category?: string; status?: string; direction?: string; from?: string; through?: string; cardId?: string }>();

	const query = params.q ?? '';
	const category = params.category ?? '';
	const status = params.status ?? '';
	const direction = (params.direction ?? '') as Direction;
	const from = params.from ?? '';
	const through = params.through ?? '';
	const cardId = params.cardId ?? '';

	const [text, setText] = useState(query);
	const [accounts, setAccounts] = useState<Account[]>([]);
	const [cards, setCards] = useState<Card[]>([]);
	const [items, setItems] = useState<Transaction[]>([]);
	const [more, setMore] = useState(false);
	const [pending, setPending] = useState(true);
	const [error, setError] = useState('');

	const hasFilter = !!(category || status || direction || from || through || cardId);

	const chipLabel = useMemo
	(
		() =>
		{
			if (category && status) { return `${translate(`transactions.categories.${category}`)} · ${translate(`transactions.status.${status}`)}`; }
			if (category) { return translate(`transactions.categories.${category}`); }
			if (status) { return translate(`transactions.status.${status}`); }
			if (direction === 'incoming') { return translate('transactions.filters.incomingChip'); }
			if (direction === 'outgoing') { return translate('transactions.filters.outgoingChip'); }
			if (from && through) { return `${from}–${through}`; }
			if (cardId) { return cards.find((card) => card.id === cardId)?.maskedNumber ?? ''; }
			return '';
		},
		[category, status, direction, from, through, cardId, cards, translate]
	);

	const title = useMemo
	(
		() =>
		{
			if (query && !hasFilter) { return translate('transactions.searchResults'); }
			if (category) { return `${translate(`transactions.categories.${category}`)} transactions`; }
			if (direction === 'incoming') { return translate('transactions.incomingTitle'); }
			if (direction === 'outgoing') { return translate('transactions.outgoingTitle'); }
			if (status === 'Pending') { return translate('transactions.pendingTitle'); }
			if (from && through) { return translate('transactions.dateRangeTitle'); }
			return translate('transactions.title');
		},
		[query, hasFilter, category, direction, status, from, through, translate]
	);

	const load = useCallback
	(
		async (offset: number, reset: boolean) =>
		{
			setPending(true);
			setError('');

			try
			{
				const [own, list, page] = await Promise.all
				([
					request<Account[]>('/api/accounts'),
					request<Card[]>('/api/cards'),
					request<Transaction[]>(`/api/transactions?offset=${offset}&limit=${PAGE_SIZE}` +
						(query ? `&q=${encodeURIComponent(query)}` : '') +
						(category ? `&category=${encodeURIComponent(category)}` : '') +
						(status ? `&status=${encodeURIComponent(status)}` : '') +
						(direction ? `&direction=${encodeURIComponent(direction)}` : '') +
						(from ? `&from=${encodeURIComponent(from)}` : '') +
						(through ? `&through=${encodeURIComponent(through)}` : '') +
						(cardId ? `&cardId=${encodeURIComponent(cardId)}` : '')),
				]);

				setAccounts(own);
				setCards(list);
				setItems((current) => (reset ? page : [...current, ...page]));
				setMore(page.length === PAGE_SIZE);
			}
			catch (failure) { setError(resolveErrorMessage(failure, translate)); }
			finally { setPending(false); }
		},
		[query, category, status, direction, from, through, cardId, request, translate]
	);

	useFocusEffect(useCallback(() => { const timer = setTimeout(() => void load(0, true), 250); return () => clearTimeout(timer); }, [load]));

	const visible = items;

	const groups = useMemo
	(
		() => groupByDay(visible, (item) => item.createdAt, { today: translate('transactions.today'), yesterday: translate('transactions.yesterday'), format: (date) => formatDate(date, { dateStyle: 'long' }) }),
		[visible, translate, formatDate]
	);

	const applySearch = () =>
	{
		const next: Record<string, string> = {};
		if (text.trim()) { next.q = text.trim(); }
		if (category) { next.category = category; }
		if (status) { next.status = status; }
		if (direction) { next.direction = direction; }
		if (from) { next.from = from; }
		if (through) { next.through = through; }
		if (cardId) { next.cardId = cardId; }
		router.replace({ pathname: '/transactions', params: next });
	};

	const clearAll = () =>
	{
		setText('');
		router.replace('/transactions');
	};

	return (
		<Screen title={title}>
			<View style={styles.search}>
				<Icon name="search" size={20} color={theme.colors.neutral.secondary}/>
				<TextInput
					accessibilityLabel={translate('transactions.search')}
					placeholder={translate('transactions.search')}
					placeholderTextColor={theme.colors.neutral.secondary}
					value={text}
					onChangeText={setText}
					onSubmitEditing={applySearch}
					style={styles.input}
					returnKeyType="search"
					autoCorrect={false}
				/>
				{text.length > 0 && <Pressable accessibilityRole="button" accessibilityLabel={translate('common.close')} hitSlop={8} onPress={() => { setText(''); if (query) { applySearch(); } }}><Icon name="close" size={18} color={theme.colors.neutral.secondary}/></Pressable>}
			</View>

			<Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/transaction-filters', params: { q: query, category, status, direction, from, through, cardId } })} style={styles.chip}>
				<Text style={styles.chip_text}>{chipLabel || translate('transactions.filters.all')}</Text>
				<Icon name="chevron-down" size={18} color={theme.colors.action.link}/>
			</Pressable>

			<Message error={error}/>
			{pending && items.length === 0 && <Loader overlay/>}

			{
				groups.map
				(
					(group) =>
					(
						<View key={group.key}>
							<Text style={styles.day}>{group.title}</Text>
							<View style={styles.list}>
								{
									group.items.map
									(
										(item) =>
										(
											<Pressable key={item.id} accessibilityRole="button" onPress={() => router.push({ pathname: '/transaction-details/[id]', params: { id: item.id } })}>
												<TransactionRow transaction={item} accounts={accounts}/>
											</Pressable>
										)
									)
								}
							</View>
						</View>
					)
				)
			}

			{!pending && !error && groups.length === 0 && <Text style={styles.empty}>{translate('transactions.empty')}</Text>}

			{(query || hasFilter) && <Button title={translate('transactions.clear')} secondary onPress={clearAll}/>}
			{more && <Button title={translate('transactions.more')} secondary disabled={pending} onPress={() => void load(items.length, false)}/>}
		</Screen>
	);
}



export { TransactionsScreen };