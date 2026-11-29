import { useEffect } from 'react';

import type { AppTheme } from '../../../../../features/theme/types';

import { useThemedStyles } from '../../../../../features/theme/hooks/useThemedStyles';
import { useTranslation } from '../../../../../features/localization';
import { useTheme } from '../../../../../features/theme';

import { Animated, Easing, Modal, Text, View, useAnimatedValue } from 'react-native';



const CORNER_RANGE = [0, 0.25, 0.5, 0.75, 1] as const;



const createStyles = (theme: AppTheme) =>
(
	{
		container:
		{
			alignItems: 'center' as const,
			justifyContent: 'center' as const,
			gap: theme.spacing.md,
		},

		overlay:
		{
			flex: 1,
			alignItems: 'center' as const,
			justifyContent: 'center' as const,

			backgroundColor: theme.colors.neutral.bg + 'E6',
		},

		ring:
		{
			borderWidth: 4,
			borderColor: theme.colors.action.primary,
		},
		label:
		{
			...theme.typography.secondaryLabel,
			color: theme.colors.neutral.tertiary,
		},
	}
);

const createSizes = (theme: AppTheme) =>
(
	{
		"small": theme.iconSizes.md * 1.5,
		"medium": theme.iconSizes.lg * 2,
		"large": theme.iconSizes.xl * 2.5
	}
)


interface LoaderProps
{
	size?: 'small' | 'medium' | 'large';
	label?: string;
	overlay?: boolean;
}



function Loader({ size = 'medium', label, overlay = false }: LoaderProps)
{
	const { translate } = useTranslation();
	const { theme } = useTheme();

	const progress = useAnimatedValue(0);

	const styles = useThemedStyles(createStyles);
	const ringSize = createSizes(theme)[size]

	useEffect
	(
		() =>
		{
			const animation = Animated.loop
			(
				Animated.timing
				(
					progress,
					{
						toValue: 1,
						duration: 2000,
						easing: Easing.linear,
						useNativeDriver: false,
					}
				)
			);

			animation.start();
			return () => { animation.stop(); };
		},
		[progress]
	);

	const half = ringSize / 2;

	const round = [2, half, half, half, 2];
	const sharp = [2, half, 2, half, 2];

	const rotate = progress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

	const tl = progress.interpolate({ inputRange: CORNER_RANGE as unknown as number[], outputRange: round });
	const tr = progress.interpolate({ inputRange: CORNER_RANGE as unknown as number[], outputRange: sharp });
	const br = progress.interpolate({ inputRange: CORNER_RANGE as unknown as number[], outputRange: round });
	const bl = progress.interpolate({ inputRange: CORNER_RANGE as unknown as number[], outputRange: sharp });

	const content =
	(
		<View style={styles.container}>
			<Animated.View
				style=
				{
					[
						styles.ring,
						{
							width: ringSize,
							height: ringSize,
							borderTopLeftRadius: tl,
							borderTopRightRadius: tr,
							borderBottomRightRadius: br,
							borderBottomLeftRadius: bl,
							transform: [{ rotate }],
						},
					]
				}
			/>
			{label ? <Text style={styles.label}>{label}</Text> : null}
		</View>
	);

	if (overlay)
	{
		return (
			<Modal transparent visible animationType="fade" statusBarTranslucent onRequestClose={() => {}}>
				<View
					style={styles.overlay}
					accessibilityRole="progressbar" accessibilityLabel={label ?? translate('common.loading')}
				>
					{content}
				</View>
			</Modal>
		);
	}

	return content;
}



export type { LoaderProps };

export { Loader };