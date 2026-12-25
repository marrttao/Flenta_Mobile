import { useCallback, useMemo, useState } from 'react';
import type { AppTheme } from '../../theme/types';

import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { Loader, Message, Screen, Segmented } from '../../../components/ui';

import { useAuth } from '../../auth/providers/AuthProvider';
import { useFormatters, useTranslation } from '../../localization';
import { useThemedStyles } from '../../theme/hooks/useThemedStyles';
import { useTheme } from '../../theme';

import { createFinanceApi } from '../../finance/api/financeApi';
import { createBankingApi } from '../../banking/api/bankingApi';
import type { AnalyticsSummary } from '../../finance/types';
import type { Account, Transaction } from '../../banking/types';
import { useResource } from '../../../hooks/useResource';

import { Donut } from '../components/Donut';



const createStyles = (theme: AppTheme) =>
(
	{
		period:
		{
			flexDirection: 'row' as const,
			alignItems: 'center' as const,
			justifyContent: 'space-between' as const,
			gap: theme.spacing.md,

			paddingHorizontal: theme.spacing.lg,
			paddingVertical: theme.spacing.md,

			borderRadius: theme.radii.lg,
			backgroundColor: theme.colors.neutral.input,
			borderWidth: 1,
			borderColor: theme.colors.neutral.divider,
		},
		period_label:
		{
			...theme.typography.secondaryLabel,

			color: theme.colors.neutral.secondary,
		},
		period_value:
		{
			...theme.typography.bodyText,

			color: theme.colors.neutral.primary,
		},
		chart:
		{
			alignItems: 'center' as const,
		},
		center:
		{
			alignItems: 'center' as const,
			gap: theme.spacing.xxs,
		},
		center_label:
		{
			...theme.typography.secondaryLabel,

			color: theme.colors.neutral.secondary,
		},
		center_value:
		{
			...theme.typography.h5,

			color: theme.colors.neutral.primary,
		},
		panel:
		{
			paddingHorizontal: theme.spacing.lg,

			borderRadius: theme.radii.xl,
			backgroundColor: theme.colors.neutral.base,
		},
		row:
		{
			minHeight: 56,

			flexDirection: 'row' as const,
			alignItems: 'center' as const,
			gap: theme.spacing.md,
		},
		dot:
		{
			width: 10,
			height: 10,

			borderRadius: 5,
		},
		row_label:
		{
			flex: 1,

			...theme.typography.bodyText,

			color: theme.colors.neutral.primary,
		},
		row_value:
		{
			...theme.typography.bodyText,
			fontFamily: theme.typography.buttonText.fontFamily,

			color: theme.colors.neutral.primary,
		},
		row_date:
		{
			...theme.typography.secondaryLabel,
			fontSize: 12,

			color: theme.colors.neutral.secondary,
		},
		heading:
		{
			...theme.typography.h5,

			color: theme.colors.neutral.primary,
		},
		text:
		{
			...theme.typography.secondaryLabel,

			color: theme.colors.neutral.secondary,
		},
	}
);

type Mode = 'spending' | 'income';

const COLORS = ['#4F3CFB', '#A99AFF', '#B8F0D5', '#7A6F9B', '#E8E4FF', '#FFD591'];

function AnalyticsScreen()
{
	const { theme } = useTheme();
	const { translate } = useTranslation();
	const { formatAmount, formatMoney, formatDate } = useFormatters();
	const { request } = useAuth();
	const styles = useThemedStyles(createStyles);

	const params = useLocalSearchParams<{ from?: string; through?: string }>();
	const from = params.from ?? '';
	const through = params.through ?? '';

	const [mode, setMode] = useState<Mode>('spending');

	const api = useMemo(() => createFinanceApi(request), [request]);
	const banking = useMemo(() => createBankingApi(request), [request]);

	const resource = useResource
	(
		useCallback
		(
			async () =>
			{
				const [summary, accounts] = await Promise.all
				([
					api.analytics(from, through),
					request<Account[]>('/api/accounts'),
				]);
				const currency = summary.currency ?? accounts[0]?.currency ?? 'UAH';
				const transactions = await banking.transactions({
					from: summary.from,
					through: summary.through,
					limit: 200,
				});
				return { summary, transactions };
			},
			[api, banking, request, from, through]
		)
	);

	const summary: AnalyticsSummary | null = resource.data?.summary ?? null;
	const transactions: Transaction[] = resource.data?.transactions ?? [];
	const bucket = summary ? (mode === 'spending' ? summary.spending : summary.income) : null;

	const rows = bucket ? bucket.categories.map((category, index) => ({ ...category, color: COLORS[index % COLORS.length] })) : [];

	const visibleTransactions = useMemo
	(
		() =>
		{
			if (!summary) { return []; }
			return transactions
				.filter((item) => item.status === 'Completed')
				.filter((item) => item.currency === summary.currency)
				.slice(0, 10);
		},
		[transactions, summary]
	);

	return (
		<Screen title={translate('analytics.title')} back={false} refreshing={resource.pending} onRefresh={() => void resource.reload()}>
			<Message error={resource.error}/>
			{resource.pending && !summary && <Loader overlay/>}

			<Segmented value={mode} onChange={setMode} options={[{ value: 'spending', label: translate('analytics.spending') }, { value: 'income', label: translate('analytics.income') }]}/>

			<Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/select-dates', params: { from, through, returnTo: 'analytics' } })} style={styles.period}>
				<Text style={styles.period_label}>{translate('analytics.reportingPeriod')}</Text>
				<Text style={styles.period_value}>{`${summary?.from ?? (from || '—')}–${summary?.through ?? (through || '—')}`}</Text>
			</Pressable>

			{
				summary && bucket && (
					<>
						<View style={styles.chart}>
							<Donut track={theme.colors.neutral.divider} segments={rows.map((row) => ({ value: row.amount, color: row.color }))}>
								<View style={styles.center}>
									<Text style={styles.center_value}>{formatMoney(bucket.total, summary.currency)}</Text>
									<Text style={styles.center_label}>{mode === 'spending' ? translate('analytics.totalSpent') : translate('analytics.totalReceived')}</Text>
								</View>
							</Donut>
						</View>

						<Text style={styles.text}>{`${bucket.changePercent > 0 ? '+' : ''}${bucket.changePercent.toFixed(1)}% ${translate('analytics.comparedWith')} ${previousLabel(summary)}`}</Text>

						<View style={styles.panel}>
							{
								rows.map
								(
									(row) =>
									(
										<View key={row.name} style={styles.row}>
											<View style={[styles.dot, { backgroundColor: row.color }]}/>
											<Text style={styles.row_label}>{translate(`transactions.categories.${row.name}`)}</Text>
											<Text style={styles.row_value}>{`${formatAmount(row.amount)} · ${row.percent.toFixed(0)}%`}</Text>
										</View>
									)
								)
							}
						</View>

						<View style={styles.panel}>
							<View style={styles.row}>
								<Text style={styles.row_label}>{translate('analytics.income')}</Text>
								<Text style={styles.row_value}>{formatMoney(summary.income.total, summary.currency)}</Text>
							</View>
							<View style={styles.row}>
								<Text style={styles.row_label}>{translate('analytics.expenses')}</Text>
								<Text style={styles.row_value}>{formatMoney(summary.spending.total, summary.currency)}</Text>
							</View>
						</View>

						<Text style={styles.heading}>{mode === 'spending' ? translate('analytics.expenses') : translate('analytics.income')}</Text>

						<View style={[styles.panel, { paddingVertical: 18 }]}>
							{
								visibleTransactions.length === 0
									? <Text style={styles.text}>{translate('analytics.empty')}</Text>
									: visibleTransactions.map
									(
										(item) =>
										(
											<View key={item.id} style={styles.row}>
												<View style={{ flex: 1 }}>
													<Text style={styles.row_label}>{item.merchant || translate(`transactions.kind.${item.kind}`)}</Text>
													<Text style={styles.row_date}>{formatDate(item.createdAt, { dateStyle: 'medium' })}</Text>
												</View>
												<Text style={styles.row_value}>{formatMoney(item.amount, item.currency)}</Text>
											</View>
										)
									)
							}
						</View>
					</>
				)
			}
		</Screen>
	);
}

function previousLabel(summary: AnalyticsSummary) { return `${summary.previousFrom}–${summary.previousThrough}`; }

export { AnalyticsScreen };