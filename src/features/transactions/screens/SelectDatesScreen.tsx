import { useState } from 'react';
import type { AppTheme } from '../../theme/types';

import { router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';

import { Button, DateField, Screen } from '../../../components/ui';

import { useTranslation } from '../../localization';
import { useThemedStyles } from '../../theme/hooks/useThemedStyles';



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
		note:
		{
			...theme.typography.secondaryLabel,

			color: theme.colors.neutral.secondary,
		},
		error:
		{
			...theme.typography.secondaryLabel,

			color: theme.colors.feedback.color.error,
		},
	}
);

const toIso = (date: Date) => date.toISOString().slice(0, 10);
const fromIso = (value?: string) => (value ? new Date(`${value}T00:00:00Z`) : null);
const today = () => new Date();
const monthStart = () => { const d = new Date(); d.setDate(1); return d; };

function SelectDatesScreen()
{
	const { translate } = useTranslation();
	const styles = useThemedStyles(createStyles);

	const params = useLocalSearchParams<{ from?: string; through?: string; q?: string; category?: string; status?: string; direction?: string; cardId?: string; returnTo?: string }>();

	const [from, setFrom] = useState<Date | null>(fromIso(params.from) ?? monthStart());
	const [through, setThrough] = useState<Date | null>(fromIso(params.through) ?? today());

	const invalid = !!from && !!through && from.getTime() > through.getTime();

	const apply = () =>
	{
		if (!from || !through || invalid) { return; }
		const next: Record<string, string> = { from: toIso(from), through: toIso(through) };
		if (params.q) { next.q = params.q; }
		if (params.category) { next.category = params.category; }
		if (params.status) { next.status = params.status; }
		if (params.direction) { next.direction = params.direction; }
		if (params.cardId) { next.cardId = params.cardId; }

		if (params.returnTo === 'analytics')
		{
			router.replace({ pathname: '/analytics', params: { from: toIso(from), through: toIso(through) } });
			return;
		}

		router.replace({ pathname: '/transactions', params: next });
	};

	const full = () =>
	{
		if (params.returnTo === 'analytics') { router.replace('/analytics'); return; }
		router.replace('/transactions');
	};

	return (
		<Screen title={translate('transactions.dates.title')}>
			<Text style={styles.note}>{translate('transactions.dates.subtitle')}</Text>

			<View style={styles.panel}>
				<DateField label={translate('transactions.dates.from')} value={from} onChange={setFrom} maximumDate={new Date()}/>
				<DateField label={translate('transactions.dates.to')} value={through} onChange={setThrough} maximumDate={new Date()}/>
				<Text style={styles.note}>{translate('transactions.dates.presetHint')}</Text>

				{invalid && <Text style={styles.error}>{translate('transactions.dates.invalidRange')}</Text>}

				<Button title={`${translate('transactions.dates.apply')} · ${from ? toIso(from) : '—'}–${through ? toIso(through) : '—'}`} disabled={invalid} onPress={apply}/>
				<Button title={translate('transactions.dates.full')} secondary onPress={full}/>
			</View>
		</Screen>
	);
}



export { SelectDatesScreen };