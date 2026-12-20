import type { AppTheme } from '../../theme/types';
import type { Account } from '../types';

import { Pressable, Text, View } from 'react-native';

import { useFormatters } from '../../localization';
import { useThemedStyles } from '../../theme/hooks/useThemedStyles';



const createStyles = (theme: AppTheme) =>
(
	{
		group:
		{
			gap: theme.spacing.sm,
		},
		label:
		{
			...theme.typography.inputLabel,

			color: theme.colors.neutral.secondary,
		},
		chips:
		{
			flexDirection: 'row' as const,
			flexWrap: 'wrap' as const,
			gap: theme.spacing.sm,
		},
		chip:
		{
			paddingHorizontal: theme.spacing.md,
			paddingVertical: theme.spacing.sm,

			borderRadius: theme.radii.lg,
			borderWidth: 1,
			borderColor: theme.colors.neutral.divider,
			backgroundColor: theme.colors.neutral.base,
		},
		chip_active:
		{
			borderColor: theme.colors.action.link,
			backgroundColor: theme.colors.action.secondary,
		},
		chip_text:
		{
			...theme.typography.secondaryLabel,

			color: theme.colors.neutral.primary,
		},
	}
);



interface AccountChipsProps
{
	label: string;
	accounts: readonly Account[];

	value: string;
	onChange: (id: string) => void;
}



function AccountChips({ label, accounts, value, onChange }: AccountChipsProps)
{
	const { formatAmount } = useFormatters();
	const styles = useThemedStyles(createStyles);

	return (
		<View style={styles.group}>
			<Text style={styles.label}>{label}</Text>

			<View style={styles.chips}>
				{
					accounts.map
					(
						(account) =>
						(
							<Pressable key={account.id} accessibilityRole="radio" accessibilityState={{ selected: account.id === value }} onPress={() => onChange(account.id)} style={[styles.chip, account.id === value && styles.chip_active]}>
								<Text style={styles.chip_text}>{`${account.currency} · ${formatAmount(account.balance)}`}</Text>
							</Pressable>
						)
					)
				}
			</View>
		</View>
	);
}



export type { AccountChipsProps };

export { AccountChips };
