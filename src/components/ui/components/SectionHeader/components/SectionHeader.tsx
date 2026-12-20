import type { AppTheme } from '../../../../../features/theme/types';

import { useThemedStyles } from '../../../../../features/theme/hooks/useThemedStyles';

import { Pressable, Text, View } from 'react-native';



const createStyles = (theme: AppTheme) =>
(
	{
		row:
		{
			flexDirection: 'row' as const,
			alignItems: 'center' as const,
			justifyContent: 'space-between' as const,
			gap: theme.spacing.sm,
		},

		title:
		{
			flex: 1,

			...theme.typography.bodyText,
			fontFamily: theme.typography.buttonText.fontFamily,

			color: theme.colors.neutral.primary,
		},

		action:
		{
			...theme.typography.secondaryLabel,

			color: theme.colors.action.link,
		},
	}
);



interface SectionHeaderProps
{
	title: string;

	actionLabel?: string;
	onAction?: () => void;
}



function SectionHeader({ title, actionLabel, onAction }: SectionHeaderProps)
{
	const styles = useThemedStyles(createStyles);

	return (
		<View style={styles.row}>
			<Text accessibilityRole="header" style={styles.title}>{title}</Text>

			{actionLabel && onAction ? <Pressable accessibilityRole="button" hitSlop={8} onPress={onAction}><Text style={styles.action}>{actionLabel}</Text></Pressable> : null}
		</View>
	);
}



export type { SectionHeaderProps };

export { SectionHeader };
