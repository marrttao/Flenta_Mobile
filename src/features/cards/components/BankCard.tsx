import type { AppTheme } from '../../theme/types';
import type { CardDesign } from '../../preferences';

import { useThemedStyles } from '../../theme/hooks/useThemedStyles';
import { useTheme } from '../../theme';
import hexWithOpacity from '../../theme/utils/hexWithOpacity';

import { Text, View } from 'react-native';

import LogoDark from '../../../../assets/images/logo/logo-dark.svg';



const createStyles = (theme: AppTheme) =>
(
	{
		card:
		{
			height: 196,

			overflow: 'hidden' as const,

			borderRadius: theme.radii.xl,
			borderWidth: 2,
			borderColor: theme.colors.brand.flentaViolet,
			backgroundColor: theme.colors.brand.flentaViolet,
		},
		card_selected:
		{
			borderColor: theme.colors.brand.softLavender,
		},
		card_blocked:
		{
			opacity: 0.7,
		},

		motif:
		{
			position: 'absolute' as const,
			top: -64,
			right: -35,

			width: 174,
			height: 174,

			borderRadius: 87,
			backgroundColor: hexWithOpacity(theme.colors.brand.softLavender, 0.45),
		},

		content:
		{
			flex: 1,

			padding: 18,
			justifyContent: 'space-between' as const,
		},

		identity:
		{
			flexDirection: 'row' as const,
			justifyContent: 'space-between' as const,
			alignItems: 'center' as const,
		},
		type:
		{
			...theme.typography.secondaryLabel,
			fontSize: 12,

			color: theme.colors.white,
		},

		number:
		{
			...theme.typography.bodyText,
			fontFamily: theme.typography.buttonText.fontFamily,
			letterSpacing: 1,

			color: theme.colors.white,
		},
		holder:
		{
			marginTop: theme.spacing.sm,

			...theme.typography.secondaryLabel,
			fontSize: 12,

			color: theme.colors.white,
		},

		balance:
		{
			flexDirection: 'row' as const,
			justifyContent: 'space-between' as const,
			alignItems: 'flex-end' as const,
		},
		balance_label:
		{
			...theme.typography.secondaryLabel,
			fontSize: 12,

			color: theme.colors.white,
		},
		balance_amount:
		{
			...theme.typography.h4,

			color: theme.colors.white,
		},
	}
);



interface BankCardProps
{
	typeLabel: string;
	maskedNumber: string;
	holder: string;

	balanceLabel: string;
	balance: string;

	design?: CardDesign;
	selected?: boolean;
	blocked?: boolean;
}



function BankCard({ typeLabel, maskedNumber, holder, balanceLabel, balance, design = 'original', selected = false, blocked = false }: BankCardProps)
{
	const { theme } = useTheme();
	const styles = useThemedStyles(createStyles);

	return (
		<View accessible accessibilityLabel={`${typeLabel} ${maskedNumber}`} style={[styles.card, selected && styles.card_selected, blocked && styles.card_blocked]}>
			{design === 'original' && <View style={styles.motif}/>}

			<View style={styles.content}>
				<View style={styles.identity}>
					<LogoDark width={86} height={20} color={theme.colors.white}/>
					<Text style={styles.type}>{typeLabel}</Text>
				</View>

				<View>
					<Text style={styles.number}>{maskedNumber}</Text>
					<Text style={styles.holder}>{holder.toUpperCase()}</Text>
				</View>

				<View style={styles.balance}>
					<Text style={styles.balance_label}>{balanceLabel}</Text>
					<Text style={styles.balance_amount}>{balance}</Text>
				</View>
			</View>
		</View>
	);
}



export type { BankCardProps };

export { BankCard };
