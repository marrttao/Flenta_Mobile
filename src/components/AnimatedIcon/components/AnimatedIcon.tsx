import type { StyleProp, ViewStyle } from 'react-native';
import type { ReactNode } from 'react';

import { useCallback, useState } from 'react';
import { useTheme } from '@/features/theme';

import { Animated, Easing, Pressable } from 'react-native';



interface AnimatedIconProps
{
	style?: StyleProp<ViewStyle>;
	children: ReactNode;

	onPress?: () => void;

	hitSlop?: number;
	accessibilityLabel?: string;
}



function AnimatedIcon({ style, children, onPress, hitSlop = 8, accessibilityLabel  }: AnimatedIconProps)
{
	const { theme } = useTheme();

	const [opacity] = useState(() => new Animated.Value(theme.opacity.muted));

	const animate = useCallback
	(
		(toValue: number) =>
		{
			Animated.timing
			(
				opacity,
				{
					toValue,
					duration: 150,
					easing: Easing.out(Easing.quad),
					useNativeDriver: true,
				}
			).start();
		},
		[opacity]
	);

	const showActive = useCallback(() => animate(theme.opacity.pressed), [animate, theme.opacity.pressed]);
	const showMuted  = useCallback(() => animate(theme.opacity.muted),   [animate, theme.opacity.muted]);

	return (
		<Pressable
			onPress={onPress}

			onHoverIn={showActive}
			onHoverOut={showMuted}
			onPressIn={showActive}
			onPressOut={showMuted}

			hitSlop={hitSlop}
			
			accessibilityRole="button"
			accessibilityLabel={accessibilityLabel}
		>
			<Animated.View style={[style, { opacity }]}>
				{children}
			</Animated.View>
		</Pressable>
	);
}



export { AnimatedIcon };
export type { AnimatedIconProps };