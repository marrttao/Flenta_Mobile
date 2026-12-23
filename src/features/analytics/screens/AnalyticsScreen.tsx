import { useCallback, useMemo, useState } from 'react';
import type { AppTheme } from '../../theme/types';

import { Pressable, Text, View } from 'react-native';

import { Loader, Message, Screen, Segmented } from '../../../components/ui';

import { useAuth } from '../../auth/providers/AuthProvider';
import { useFormatters, useTranslation } from '../../localization';
import { useThemedStyles } from '../../theme/hooks/useThemedStyles';
import { useTheme } from '../../theme';

import { createFinanceApi } from '../../finance/api/financeApi';
import { localDate } from '../../finance/utils/date';

import { useResource } from '../../../hooks/useResource';

import { Donut } from '../components/Donut';



const createStyles = (theme: AppTheme) =>
(
	{
		chips:
		{
			flexDirection: 'row' as const,
			gap: theme.spacing.sm,
		},
		chip:
		{
			paddingHorizontal: theme.spacing.md,
			paddingVertical: theme.spacing.sm,

			borderRadius: theme.radii.lg,
			backgroundColor: theme.colors.neutral.base,
		},
		chip_active:
		{
			backgroundColor: theme.colors.action.secondary,
		},
		chip_text:
		{
			...theme.typography.secondaryLabel,

			color: theme.colors.neutral.secondary,
		},
		chip_text_active:
		{
			color: theme.colors.action.link,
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
		heading:
		{
			...theme.typography.bodyText,
			fontFamily: theme.typography.buttonText.fontFamily,

			color: theme.colors.neutral.primary,
		},
		text:
		{
			...theme.typography.secondaryLabel,

			color: theme.colors.neutral.secondary,
		},
	}
);



type Period = 'week' | 'month' | 'year';

function periodStart(period: Period): Date
{
	const date = new Date();

	if (period === 'week') { date.setDate(date.getDate() - 6); }
	else if (period === 'month') { date.setDate(1); }
	else { date.setMonth(0, 1); }

	return date;
}



function AnalyticsScreen()
{
	const { theme } = useTheme();
	const { translate } = useTranslation();
	const { formatAmount } = useFormatters();
	const { request } = useAuth();

	const styles = useThemedStyles(createStyles);

	const api = useMemo(() => createFinanceApi(request), [request]);

	const [period, setPeriod] = useState<Period>('month');
	const [currency, setCurrency] = useState<string | null>(null);

	const resource = useResource(useCallback(() => api.analytics(localDate(periodStart(period)), localDate()), [api, period]));

	const currencies = resource.data?.currencies ?? [];
	const current = currencies.find((item) => item.currency === currency) ?? currencies[0];

	const net = current ? current.income - current.expenses - current.fees : 0;
	const active = current ? current.income + current.expenses + current.fees > 0 : false;

	const rows = current
		?
		[
			{ label: translate('analytics.income'), value: current.income, color: theme.colors.feedback.color.success },
			{ label: translate('analytics.expenses'), value: current.expenses, color: theme.colors.action.link },
			{ label: translate('analytics.fees'), value: current.fees, color: theme.colors.feedback.color.warning },
		]
		: [];

	return (
		<Screen title={translate('analytics.title')} back={false} refreshing={resource.pending} onRefresh={() => void resource.reload()}>
			<Message error={resource.error}/>
			{resource.pending && !resource.data && <Loader overlay/>}

			<Segmented
				value={period}
				onChange={setPeriod}
				options={[{ value: 'week', label: translate('analytics.week') }, { value: 'month', label: translate('analytics.month') }, { value: 'year', label: translate('analytics.year') }]}
			/>

			{currencies.length > 1 && (
				<View style={styles.chips}>
					{
						currencies.map
						(
							(item) =>
							(
								<Pressable key={item.currency} accessibilityRole="button" accessibilityState={{ selected: item.currency === current?.currency }} onPress={() => setCurrency(item.currency)} style={[styles.chip, item.currency === current?.currency && styles.chip_active]}>
									<Text style={[styles.chip_text, item.currency === current?.currency && styles.chip_text_active]}>{item.currency}</Text>
								</Pressable>
							)
						)
					}
				</View>
			)}

			{current && (
				<>
					<Text style={styles.heading}>{translate('analytics.breakdown')}</Text>

					<View style={styles.chart}>
						<Donut track={theme.colors.neutral.divider} segments={rows.map((row) => ({ value: row.value, color: row.color }))}>
							<View style={styles.center}>
								<Text style={styles.center_label}>{translate('analytics.net')}</Text>
								<Text style={styles.center_value}>{`${net > 0 ? '+' : net < 0 ? '−' : ''}${formatAmount(Math.abs(net))}`}</Text>
								<Text style={styles.center_label}>{current.currency}</Text>
							</View>
						</Donut>
					</View>

					{!active && <Text style={styles.text}>{translate('analytics.empty')}</Text>}

					<View style={styles.panel}>
						{
							rows.map
							(
								(row) =>
								(
									<View key={row.label} style={styles.row}>
										<View style={[styles.dot, { backgroundColor: row.color }]}/>
										<Text style={styles.row_label}>{row.label}</Text>
										<Text style={styles.row_value}>{`${formatAmount(row.value)} ${current.currency}`}</Text>
									</View>
								)
							)
						}
					</View>

					<View style={styles.panel}>
						<View style={styles.row}><Text style={styles.row_label}>{translate('analytics.cashback')}</Text><Text style={styles.row_value}>{`${formatAmount(current.cashback)} ${current.currency}`}</Text></View>
						<View style={styles.row}><Text style={styles.row_label}>{translate('analytics.available')}</Text><Text style={styles.row_value}>{`${formatAmount(current.availableBalance)} ${current.currency}`}</Text></View>
						<View style={styles.row}><Text style={styles.row_label}>{translate('analytics.savingsBalance')}</Text><Text style={styles.row_value}>{`${formatAmount(current.savingsBalance)} ${current.currency}`}</Text></View>
					</View>
				</>
			)}

			{resource.data && currencies.length === 0 && <Text style={styles.text}>{translate('analytics.empty')}</Text>}
		</Screen>
	);
}



export { AnalyticsScreen };
