import type { StyleProp, ViewStyle } from 'react-native';
import type { ReactNode } from 'react';

import { useMemo, useCallback, useState } from 'react';

import { Animated, Easing, Pressable } from 'react-native';



interface AnimatedLinkProps
{
	isScaling?: boolean;

	style?: StyleProp<ViewStyle>;
	children: ReactNode;

	onPress: () => void;
}



function AnimatedLink({ isScaling = false, style, children, onPress }: AnimatedLinkProps)
{
	const [hover] = useState(() => new Animated.Value(0));
	const [press] = useState(() => new Animated.Value(0));

	const animate = useCallback
	(
		(value: Animated.Value, toValue: number) =>
		{
			Animated.timing
			(
				value,
				{
					toValue,
					duration: 140,
					easing: Easing.out(Easing.quad),
					useNativeDriver: true,
				}
			).start();
		},
		[]
	);

	const scale = useMemo
	(
		() =>
		{
			if (!isScaling) { return 1; }

			return Animated.multiply
			(
				hover.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] }),
				press.interpolate({ inputRange: [0, 1], outputRange: [1, 0.94] })
			);
		},
		[isScaling, hover, press]
	);

	const opacity = useMemo
	(
		() => Animated.multiply
		(
			hover.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }),
			press.interpolate({ inputRange: [0, 1], outputRange: [1, 0.6] })
		),
		[hover, press]
	);

	return (
		<Pressable
			onPress={onPress}

			onHoverIn={() => animate(hover, 1)}
			onHoverOut={() => animate(hover, 0)}
			onPressIn={() => animate(press, 1)}
			onPressOut={() => animate(press, 0)}
			
			hitSlop={8}
		>
			<Animated.View style={[style, { opacity, transform: [{ scale }] }]}>
				{children}
			</Animated.View>
		</Pressable>
	);
}


export { AnimatedLink };