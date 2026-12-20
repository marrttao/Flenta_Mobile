import type { ReactNode } from 'react';
import type { AppTheme } from '../../../../../features/theme/types';

import { useThemedStyles } from '../../../../../features/theme/hooks/useThemedStyles';
import { useTheme } from '../../../../../features/theme';

import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { Icon } from '../../Icon/components/Icon';



const createStyles = (theme: AppTheme) =>
(
	{
		header:
		{
			height: 56,

			paddingHorizontal: theme.spacing.lg,

			flexDirection: 'row' as const,
			alignItems: 'center' as const,
			gap: theme.spacing.md,
		},

		back:
		{
			width: 32,
			height: 40,

			justifyContent: 'center' as const,
		},

		title:
		{
			flex: 1,

			...theme.typography.h6,
			fontFamily: theme.typography.bodyText.fontFamily,
			fontWeight: theme.typography.bodyText.fontWeight,

			color: theme.colors.neutral.primary,
		},

		action:
		{
			minWidth: 32,
			height: 40,

			alignItems: 'flex-end' as const,
			justifyContent: 'center' as const,
		},
	}
);



interface ScreenHeaderProps
{
	title: string;

	backLabel?: string;
	onBack?: () => void;

	action?: ReactNode;
}



function ScreenHeader({ title, backLabel, onBack, action }: ScreenHeaderProps)
{
	const { theme } = useTheme();
	const styles = useThemedStyles(createStyles);

	const goBack = () => { if (onBack) { onBack(); } else if (router.canGoBack()) { router.back(); } else { router.replace('/home'); } };

	return (
		<View style={styles.header}>
			{backLabel !== undefined && (
				<Pressable accessibilityRole="button" accessibilityLabel={backLabel} onPress={goBack} hitSlop={8} style={styles.back}>
					<Icon name="chevron-left" size={20} color={theme.colors.neutral.primary}/>
				</Pressable>
			)}

			<Text accessibilityRole="header" numberOfLines={1} style={styles.title}>{title}</Text>

			<View style={styles.action}>{action}</View>
		</View>
	);
}



export type { ScreenHeaderProps };

export { ScreenHeader };
