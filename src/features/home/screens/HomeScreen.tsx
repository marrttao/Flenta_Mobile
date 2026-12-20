import { useCallback, useMemo, useState } from 'react';
import type { AppTheme } from '../../theme/types';

import { router } from 'expo-router';
import { Image, Pressable, ScrollView, Text, useWindowDimensions, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomNav, Icon, Loader, Message, SectionHeader, type IconName } from '../../../components/ui';

import { useAuth } from '../../auth/providers/AuthProvider';
import { useFormatters, useTranslation } from '../../localization';
import { usePreferences } from '../../preferences';
import { useThemedStyles } from '../../theme/hooks/useThemedStyles';
import { useTheme } from '../../theme';

import { createBankingApi } from '../../banking/api/bankingApi';
import { TransactionRow } from '../../banking/components/TransactionRow';
import { BankCard } from '../../cards/components/BankCard';
import { isBlocked, maskedLabel } from '../../cards/utils/card';
import { createFinanceApi } from '../../finance/api/financeApi';
import { createNotificationsApi } from '../../notifications/api/notificationsApi';

import { useResource } from '../../../hooks/useResource';



const createStyles = (theme: AppTheme) =>
(
	{
		safe:
		{
			flex: 1,
			backgroundColor: theme.colors.neutral.bg,
		},
		content:
		{
			width: '100%',
			maxWidth: 700,

			alignSelf: 'center' as const,

			padding: theme.spacing.lg,
			paddingBottom: theme.spacing.xxl,
			gap: theme.spacing.xl,
		},

		header:
		{
			flexDirection: 'row' as const,
			alignItems: 'center' as const,
			gap: theme.spacing.md,
		},
		avatar:
		{
			width: 44,
			height: 44,

			alignItems: 'center' as const,
			justifyContent: 'center' as const,
			overflow: 'hidden' as const,

			borderRadius: 22,
			backgroundColor: theme.colors.action.secondary,
		},
		avatar_text:
		{
			...theme.typography.h6,

			color: theme.colors.action.link,
		},
		who:
		{
			flex: 1,
		},
		caption:
		{
			...theme.typography.secondaryLabel,
			fontSize: 12,

			color: theme.colors.neutral.secondary,
		},
		name:
		{
			...theme.typography.bodyText,
			fontFamily: theme.typography.buttonText.fontFamily,

			color: theme.colors.neutral.primary,
		},
		bell:
		{
			width: 44,
			height: 44,

			alignItems: 'center' as const,
			justifyContent: 'center' as const,

			borderRadius: 22,
			backgroundColor: theme.colors.neutral.base,
		},
		dot:
		{
			position: 'absolute' as const,
			top: 10,
			right: 11,

			width: 8,
			height: 8,

			borderRadius: 4,
			backgroundColor: theme.colors.action.link,
		},

		balance_row:
		{
			flexDirection: 'row' as const,
			alignItems: 'center' as const,
			justifyContent: 'space-between' as const,
		},
		balance_label:
		{
			...theme.typography.secondaryLabel,

			color: theme.colors.neutral.secondary,
		},
		balance_amount:
		{
			...theme.typography.h2,

			color: theme.colors.neutral.primary,
		},

		cards:
		{
			gap: theme.spacing.md,
		},
		pager:
		{
			flexDirection: 'row' as const,
			alignItems: 'center' as const,
			justifyContent: 'space-between' as const,
		},

		empty:
		{
			alignItems: 'center' as const,
			gap: theme.spacing.sm,

			padding: theme.spacing.xl,

			borderRadius: theme.radii.xl,
			backgroundColor: theme.colors.neutral.base,
		},
		empty_title:
		{
			...theme.typography.bodyText,
			fontFamily: theme.typography.buttonText.fontFamily,

			color: theme.colors.neutral.primary,
		},
		empty_text:
		{
			...theme.typography.secondaryLabel,

			textAlign: 'center' as const,
			color: theme.colors.neutral.secondary,
		},

		actions:
		{
			flexDirection: 'row' as const,
			justifyContent: 'space-between' as const,
			gap: theme.spacing.sm,
		},
		action:
		{
			flex: 1,

			alignItems: 'center' as const,
			gap: theme.spacing.sm,
		},
		action_button:
		{
			width: '100%' as const,
			height: 56,

			alignItems: 'center' as const,
			justifyContent: 'center' as const,

			borderRadius: theme.radii.lg,
			backgroundColor: theme.colors.neutral.base,
		},
		action_label:
		{
			...theme.typography.secondaryLabel,
			fontSize: 12,

			textAlign: 'center' as const,
			color: theme.colors.neutral.primary,
		},

		section:
		{
			gap: theme.spacing.sm,
		},
		list:
		{
			paddingHorizontal: theme.spacing.lg,

			borderRadius: theme.radii.xl,
			backgroundColor: theme.colors.neutral.base,
		},
		list_text:
		{
			...theme.typography.secondaryLabel,

			padding: theme.spacing.lg,
			color: theme.colors.neutral.secondary,
		},

		rates:
		{
			flexDirection: 'row' as const,
			gap: theme.spacing.md,
		},
		rate:
		{
			flex: 1,

			gap: theme.spacing.xs,

			padding: theme.spacing.lg,

			borderRadius: theme.radii.xl,
			backgroundColor: theme.colors.neutral.base,
		},
		rate_pair:
		{
			...theme.typography.secondaryLabel,

			color: theme.colors.neutral.secondary,
		},
		rate_value:
		{
			...theme.typography.h5,

			color: theme.colors.neutral.primary,
		},

		goal:
		{
			gap: theme.spacing.sm,

			padding: theme.spacing.lg,

			borderRadius: theme.radii.xl,
			backgroundColor: theme.colors.neutral.base,
		},
		goal_row:
		{
			flexDirection: 'row' as const,
			justifyContent: 'space-between' as const,
			gap: theme.spacing.md,
		},
		goal_title:
		{
			flex: 1,

			...theme.typography.bodyText,

			color: theme.colors.neutral.primary,
		},
		goal_amount:
		{
			...theme.typography.secondaryLabel,

			color: theme.colors.neutral.secondary,
		},
		track:
		{
			height: 8,

			overflow: 'hidden' as const,

			borderRadius: 4,
			backgroundColor: theme.colors.neutral.divider,
		},
		fill:
		{
			height: 8,

			borderRadius: 4,
			backgroundColor: theme.colors.action.link,
		},

		cashback:
		{
			gap: theme.spacing.sm,

			padding: theme.spacing.lg,

			borderRadius: theme.radii.xl,
			backgroundColor: theme.colors.action.secondary,
		},
		badge:
		{
			alignSelf: 'flex-start' as const,

			paddingHorizontal: theme.spacing.sm,
			paddingVertical: theme.spacing.xxs,

			borderRadius: 6,
			backgroundColor: theme.colors.action.primary,
		},
		badge_text:
		{
			...theme.typography.secondaryLabel,
			fontSize: 11,

			color: theme.colors.action.primaryText,
		},
		cashback_text:
		{
			...theme.typography.bodyText,

			color: theme.colors.action.secondaryText,
		},
	}
);



interface QuickAction
{
	icon: IconName;
	label: string;
	onPress: () => void;
}

const MASK = '••••••';



function HomeScreen()
{
	const { theme } = useTheme();
	const { translate } = useTranslation();
	const { formatAmount, formatRate } = useFormatters();
	const { preferences } = usePreferences();
	const { request, user } = useAuth();
	const { width } = useWindowDimensions();

	const styles = useThemedStyles(createStyles);

	const banking = useMemo(() => createBankingApi(request), [request]);
	const finance = useMemo(() => createFinanceApi(request), [request]);
	const notificationsApi = useMemo(() => createNotificationsApi(request), [request]);

	const resource = useResource
	(
		useCallback
		(
			async () =>
			{
				const [snapshot, rates, goals, cashback, notifications, avatar] = await Promise.all
				([
					banking.snapshot(0),
					finance.rates().catch(() => null),
					finance.goals().catch(() => []),
					finance.cashback().catch(() => null),
					notificationsApi.list().catch(() => []),
					request<{ dataUrl: string | null }>('/api/settings/avatar').catch(() => ({ dataUrl: null })),
				]);

				return { ...snapshot, rates, goals, cashback, notifications, avatar: avatar.dataUrl };
			},
			[banking, finance, notificationsApi, request]
		)
	);

	const [cardIndex, setCardIndex] = useState(0);

	const data = resource.data;
	const cards = data?.cards ?? [];
	const accounts = useMemo(() => data?.accounts ?? [], [data?.accounts]);
	const cardWidth = Math.min(width, 700) - theme.spacing.lg * 2;

	const total = useMemo
	(
		() => accounts.reduce((sum, account) => sum + account.balance * (account.currency === 'UAH' ? 1 : data?.rates?.uahPerUnit[account.currency] ?? 0), 0),
		[accounts, data?.rates]
	);

	const hidden = preferences.hideBalance;
	const name = user?.displayName || user?.email || '';
	const unread = (data?.notifications ?? []).some((notification) => !notification.isRead);
	const goal = (data?.goals ?? []).find((item) => !item.archived);
	const selected = cards[Math.min(cardIndex, Math.max(cards.length - 1, 0))];

	const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => setCardIndex(Math.round(event.nativeEvent.contentOffset.x / (cardWidth + theme.spacing.md)));
	const openCards = (id?: string) => router.push({ pathname: '/cards', params: id ? { id } : {} });

	const actions: QuickAction[] =
	[
		{ icon: 'plus-circle', label: translate('home.topUp'), onPress: () => router.push('/top-up') },
		{ icon: 'arrow-up-right', label: translate('home.transfer'), onPress: () => router.push('/transfer') },
		{ icon: 'phone', label: translate('home.mobileTopUp'), onPress: () => router.push('/mobile-top-up') },
		{ icon: 'swap', label: translate('home.buyCurrency'), onPress: () => router.push('/exchange') },
	];

	return (
		<SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
			<ScrollView contentContainerStyle={styles.content}>
				<View style={styles.header}>
					<View style={styles.avatar}>
						{data?.avatar ? <Image source={{ uri: data.avatar }} style={{ width: 44, height: 44 }} accessibilityIgnoresInvertColors/> : <Text style={styles.avatar_text}>{name.slice(0, 1).toUpperCase()}</Text>}
					</View>

					<View style={styles.who}>
						<Text style={styles.caption}>{translate('home.overview')}</Text>
						<Text numberOfLines={1} style={styles.name}>{`${translate('home.greeting')} ${name}`}</Text>
					</View>

					<Pressable accessibilityRole="button" accessibilityLabel={unread ? `${translate('home.notifications')}. ${translate('home.unread')}` : translate('home.notifications')} onPress={() => router.push('/notifications')} style={styles.bell}>
						<Icon name="bell" size={20}/>
						{unread && <View style={styles.dot}/>}
					</Pressable>
				</View>

				<Message error={resource.error}/>
				{resource.pending && !data && <Loader overlay/>}

				<View style={styles.balance_row}>
					<View>
						<Text style={styles.balance_label}>{translate('home.totalBalance')}</Text>
						<Text style={styles.balance_amount}>{hidden ? `${MASK} UAH` : `${formatAmount(total)} UAH`}</Text>
					</View>
				</View>

				{data && cards.length === 0 && (
					<View style={styles.empty}>
						<Text style={styles.empty_title}>{translate('home.noCards')}</Text>
						<Text style={styles.empty_text}>{translate('home.noCardsHint')}</Text>
						<Pressable accessibilityRole="button" onPress={() => openCards()}><Text style={styles.balance_label}>{translate('home.issueCard')}</Text></Pressable>
					</View>
				)}

				{cards.length > 0 && (
					<View style={styles.cards}>
						<ScrollView horizontal pagingEnabled={false} snapToInterval={cardWidth + theme.spacing.md} decelerationRate="fast" showsHorizontalScrollIndicator={false} onMomentumScrollEnd={onScroll} contentContainerStyle={{ gap: theme.spacing.md }}>
							{
								cards.map
								(
									(card) =>
									{
										const account = accounts.find((item) => item.id === card.accountId);

										return (
											<Pressable key={card.id} accessibilityRole="button" onPress={() => openCards(card.id)} style={{ width: cardWidth }}>
												<BankCard
													typeLabel={`${account?.currency ?? ''} · ${translate('cards.debit')}`}
													maskedNumber={maskedLabel(card)}
													holder={name}
													balanceLabel={translate('cards.balance')}
													balance={hidden ? MASK : `${formatAmount(account?.balance ?? 0)} ${account?.currency ?? ''}`}
													design={preferences.cardDesigns[card.id]}
													blocked={isBlocked(card)}
												/>
											</Pressable>
										);
									}
								)
							}
						</ScrollView>

						<View style={styles.pager}>
							<Text style={styles.caption}>{`${Math.min(cardIndex, cards.length - 1) + 1} ${translate('home.of')} ${cards.length} ${translate('home.cardsWord')}`}</Text>

							{selected && <Pressable accessibilityRole="button" hitSlop={8} onPress={() => router.push({ pathname: '/card-details', params: { id: selected.id } })}><Text style={styles.balance_label}>{translate('home.cardDetails')}</Text></Pressable>}
						</View>
					</View>
				)}

				<View style={styles.actions}>
					{
						actions.map
						(
							(action) =>
							(
								<Pressable key={action.label} accessibilityRole="button" accessibilityLabel={action.label} onPress={action.onPress} style={styles.action}>
									<View style={styles.action_button}><Icon name={action.icon} size={24} color={theme.colors.action.link}/></View>
									<Text style={styles.action_label}>{action.label}</Text>
								</Pressable>
							)
						)
					}
				</View>

				<View style={styles.section}>
					<SectionHeader title={translate('home.recent')} actionLabel={translate('ui.seeAll')} onAction={() => router.push('/transactions')}/>

					<View style={styles.list}>
						{(data?.transactions ?? []).slice(0, 4).map((transaction) => <TransactionRow key={transaction.id} transaction={transaction} accounts={accounts}/>)}
						{data && data.transactions.length === 0 && <Text style={styles.list_text}>{translate('home.noTransactions')}</Text>}
					</View>
				</View>

				{data?.rates && (
					<View style={styles.section}>
						<SectionHeader title={translate('home.rates')}/>

						<View style={styles.rates}>
							{
								['EUR', 'USD'].filter((code) => data.rates?.uahPerUnit[code]).map
								(
									(code) =>
									(
										<View key={code} style={styles.rate}>
											<Text style={styles.rate_pair}>{`${code}/UAH`}</Text>
											<Text style={styles.rate_value}>{formatRate(data.rates?.uahPerUnit[code] ?? 0)}</Text>
										</View>
									)
								)
							}
						</View>
					</View>
				)}

				<View style={styles.section}>
					<SectionHeader title={translate('home.savings')}/>

					<View style={styles.goal}>
						{
							goal
								?
								<>
									<View style={styles.goal_row}>
										<Text numberOfLines={1} style={styles.goal_title}>{goal.name}</Text>
										<Text style={styles.goal_amount}>{`${formatAmount(goal.balance)} / ${formatAmount(goal.target)} ${goal.currency}`}</Text>
									</View>

									<View style={styles.track}><View style={[styles.fill, { width: `${Math.min(100, Math.max(0, goal.progressPercent))}%` }]}/></View>
								</>
								: <Text style={styles.goal_amount}>{translate('home.savingsEmpty')}</Text>
						}
					</View>
				</View>

				{data?.cashback && (
					<View style={styles.cashback}>
						<View style={styles.badge}><Text style={styles.badge_text}>{translate('home.moneyBack')}</Text></View>
						<Text style={styles.cashback_text}>{`${formatAmount(data.cashback.percentage)}% ${translate('home.cashbackText')}`}</Text>
					</View>
				)}
			</ScrollView>

			<BottomNav/>
		</SafeAreaView>
	);
}



export { HomeScreen };
