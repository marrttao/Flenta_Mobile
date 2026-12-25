import { useState } from 'react';
import type { AppTheme } from '../../theme/types';

import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { Button, Icon, Screen } from '../../../components/ui';

import { useTranslation } from '../../localization';
import { useThemedStyles } from '../../theme/hooks/useThemedStyles';
import { useTheme } from '../../theme';



const createStyles = (theme: AppTheme) =>
(
	{
		option:
		{
			flexDirection: 'row' as const,
			alignItems: 'center' as const,
			justifyContent: 'space-between' as const,
			gap: theme.spacing.md,

			paddingHorizontal: theme.spacing.lg,
			paddingVertical: theme.spacing.md,

			borderRadius: theme.radii.lg,
			backgroundColor: theme.colors.neutral.base,
		},
		option_active:
		{
			backgroundColor: theme.colors.action.secondary,
		},
		option_text:
		{
			flex: 1,

			...theme.typography.bodyText,

			color: theme.colors.neutral.primary,
		},
		option_text_active:
		{
			color: theme.colors.action.link,
		},
		note:
		{
			...theme.typography.secondaryLabel,

			color: theme.colors.neutral.secondary,
		},
	}
);

type Preset = { key: string; label: string; params: Record<string, string> };

function TransactionFiltersScreen()
{
	const { theme } = useTheme();
	const { translate } = useTranslation();
	const styles = useThemedStyles(createStyles);

	const params = useLocalSearchParams<{ q?: string; category?: string; status?: string; direction?: string; from?: string; through?: string; cardId?: string }>();

	const current = params.direction === 'incoming' ? 'incoming'
		: params.direction === 'outgoing' ? 'outgoing'
		: params.status === 'Pending' ? 'pending'
		: params.category === 'Groceries' && params.status === 'Completed' ? 'groceries'
		: 'all';

	const presets: Preset[] =
	[
		{ key: 'all', label: translate('transactions.filters.all'), params: {} },
		{ key: 'incoming', label: translate('transactions.filters.incoming'), params: { direction: 'incoming' } },
		{ key: 'outgoing', label: translate('transactions.filters.outgoing'), params: { direction: 'outgoing' } },
		{ key: 'pending', label: translate('transactions.filters.pending'), params: { status: 'Pending' } },
		{ key: 'groceries', label: translate('transactions.filters.groceries'), params: { category: 'Groceries', status: 'Completed' } },
	];

	const apply = (preset: Preset) =>
	{
		const next: Record<string, string> = { ...preset.params };
		if (params.q) { next.q = params.q; }
		if (params.from) { next.from = params.from; }
		if (params.through) { next.through = params.through; }
		router.replace({ pathname: '/transactions', params: next });
	};

	const clear = () => router.replace('/transactions');

	return (
		<Screen title={translate('transactions.filters.title')}>
			{
				presets.map
				(
					(preset) =>
					(
						<Pressable key={preset.key} accessibilityRole="button" accessibilityState={{ selected: current === preset.key }} onPress={() => apply(preset)} style={[styles.option, current === preset.key && styles.option_active]}>
							<Text style={[styles.option_text, current === preset.key && styles.option_text_active]}>{preset.label}</Text>
							{current === preset.key && <Icon name="check" size={18} color={theme.colors.action.link}/>}
						</Pressable>
					)
				)
			}

			{params.from && params.through && <Text style={styles.note}>{`${translate('transactions.filters.reportingPeriod')}: ${params.from}–${params.through}`}</Text>}

			<Button title={translate('transactions.filters.clear')} secondary onPress={clear}/>
		</Screen>
	);
}



export { TransactionFiltersScreen };