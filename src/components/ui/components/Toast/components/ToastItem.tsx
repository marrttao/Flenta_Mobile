/* eslint-disable react-hooks/refs -- ToastItem's refs (dismissed/removeToast/toastId) are read only in PanResponder gesture handlers; the rule can't prove this and false-positives */

import type { ComponentType } from 'react';
import type { SvgProps } from 'react-native-svg';
import type { AppTheme } from '@/features/theme';
import type { ToastType } from '../providers/ToastProvider';

import { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { useTranslation } from '@/features/localization/index';
import { useTheme, useThemedStyles } from '@/features/theme';

import type { ToastItemData } from '../providers/ToastProvider';

import { Animated, Easing, Pressable, Text, View, PanResponder } from 'react-native';

import XIcon from '@/assets/icons/x.svg';
import CheckIcon from '@/assets/icons/check.svg';
import InfoIcon from '@/assets/icons/info.svg';
import TriangleAlertIcon from '@/assets/icons/triangle-alert.svg';



type ToastIconConfig =
{
	Icon: ComponentType<SvgProps>;

	color: string;
	backgroundColor: string;
};



const ACTIVATION_DISTANCE = 2;
const DISMISS_DISTANCE = 40;
const DISMISS_VELOCITY = 0.25;
const SWIPE_OFFSCREEN_OFFSET = 800;
const FADE_DISTANCE = 120;



const createToastIconConfig = (theme: AppTheme): Record<ToastType, ToastIconConfig> =>
(
	{
		success:
		{
			Icon: CheckIcon,

			color: theme.colors.feedback.color.success,
			backgroundColor: theme.colors.feedback.bg.success
		},
		error:
		{
			Icon: XIcon,

			color: theme.colors.feedback.color.error,
			backgroundColor: theme.colors.feedback.bg.error
		},
		info:
		{
			Icon: InfoIcon,

			color: theme.colors.feedback.color.info,
			backgroundColor: theme.colors.feedback.bg.info
		},
		warning:
		{
			Icon: TriangleAlertIcon,

			color: theme.colors.feedback.color.warning,
			backgroundColor: theme.colors.feedback.bg.warning
		}
	}
);



const createStyles = (theme: AppTheme) =>
(
	{
		container:
		{
			padding: theme.spacing.md,

			flexDirection: 'row',
			alignItems: 'center',
			gap: theme.spacing.md,

			backgroundColor: theme.scheme === 'dark' ? theme.colors.brand.deepIris : theme.colors.neutral.base,

			borderWidth: 1,
			borderColor: theme.colors.action.primary,
			borderRadius: theme.radii.lg,

			zIndex: theme.zIndex.toast
		},

		content:
		{
			minWidth: 0,
		
			flex: 1
		},

		icon_container:
		{
			width: 32,
			height: 32,

			display: 'flex',
			alignItems: "center",
			justifyContent: "center",

			borderRadius: theme.radii.sm
		},
		icon:
		{
			width: theme.iconSizes.md,
			height: theme.iconSizes.md,
		},

		title:
		{
			color: theme.colors.neutral.primary,

			...theme.typography.bodyText
		},
		message:
		{
			color: theme.colors.neutral .secondary,

			...theme.typography.bodySmall
		},

		close_x:
		{
			width: theme.iconSizes.sm,
			height: theme.iconSizes.sm,
		},
	}
);



interface ToastItemProps
{
	toast: ToastItemData;
	
	removeToast: (id: string) => void;
}



function ToastItem({ toast, removeToast }: ToastItemProps)
{
	const { theme } = useTheme()
	const { translate } = useTranslation();

	// @ts-expect-error
	const styles = useThemedStyles(createStyles);
	
	const [exiting, setExiting] = useState(false);
	const [opacity] = useState(() => new Animated.Value(0));
	const [translateX] = useState(() => new Animated.Value(20));
	
	
	
	const [panX] = useState(() => new Animated.Value(0));

	const dragOpacity = useMemo
	(
		() =>
		panX.interpolate
		(
			{
				inputRange: [-FADE_DISTANCE, 0, FADE_DISTANCE],
				outputRange: [0.2, 1, 0.2],
				extrapolate: 'clamp',
			}
		),
		[panX]
	);

	const removeToastRef = useRef(removeToast);
	useEffect(() => { removeToastRef.current = removeToast; }, [removeToast]);

	const toastIdRef = useRef(toast.id);
	useEffect(() => { toastIdRef.current = toast.id; }, [toast.id]);

	const dismissedRef = useRef(false);
	const dismiss = useCallback
	(
		() =>
		{
			if (dismissedRef.current) { return; }
			dismissedRef.current = true;
			removeToastRef.current(toastIdRef.current);
		},
		[]
	);

	const snapBack = useCallback
	(
		() =>
		{
			Animated.parallel([Animated.spring(panX, { toValue: 0, tension: 400, friction: 28, useNativeDriver: false }),]).start();
		},
		[panX]
	);

	const panResponder = useMemo
	(
		() =>
			PanResponder.create
		(
			{
				onStartShouldSetPanResponder: () => false,

				onMoveShouldSetPanResponder: (_, g) =>
					Math.abs(g.dx) > ACTIVATION_DISTANCE &&
					Math.abs(g.dx) > Math.abs(g.dy),

				onPanResponderMove: Animated.event
				(
					[null, { dx: panX }],
					{ useNativeDriver: false }
				),

				onPanResponderRelease: (_, g) =>
				{
					const shouldDismiss =
						Math.abs(g.dx) > DISMISS_DISTANCE ||
						Math.abs(g.vx) > DISMISS_VELOCITY;

					if (!shouldDismiss)
					{
						snapBack();
						return;
					}

					const dirX =
						Math.abs(g.dx) > 1
							? Math.sign(g.dx)
							: (Math.abs(g.vx) > 0.1 ? Math.sign(g.vx) : 1);

					const toX = dirX * SWIPE_OFFSCREEN_OFFSET;

					Animated.parallel
					(
						[
							Animated.timing(panX, { toValue: toX, duration: 150, easing: Easing.out(Easing.quad), useNativeDriver: false }),
							Animated.timing(opacity, { toValue: 0, duration: 120, easing: Easing.out(Easing.quad), useNativeDriver: true }),
						]
					).start(() => dismiss());
				},

				onPanResponderTerminate: snapBack,
			}
		),
		[panX, opacity, dismiss, snapBack]
	);


	useEffect
	(
		() =>
		{
			Animated.parallel
			(
				[
					Animated.timing(opacity, { toValue: 1, duration: 200, easing: Easing.out(Easing.quad), useNativeDriver: true }),
					Animated.timing(translateX, { toValue: 0, duration: 200, easing: Easing.out(Easing.quad), useNativeDriver: true }),
				]
			).start();
		},
		[opacity, translateX]
	);

	useEffect
	(
		() =>
		{
			if (toast.duration <= 0) { return; }

			const timer = setTimeout(() => setExiting(true), toast.duration);
			return () => clearTimeout(timer);
		},
		[toast.duration]
	);

	useEffect
	(
		() =>
		{
			if (!exiting) { return; }

			Animated.parallel
			(
				[
					Animated.timing(opacity, { toValue: 0, duration: 200, easing: Easing.in(Easing.quad), useNativeDriver: true }),
					Animated.timing(translateX, { toValue: 20, duration: 200, easing: Easing.in(Easing.quad), useNativeDriver: true }),
				]
			).start(() => dismiss());
		},
		[exiting, opacity, translateX, dismiss]
	);



	const { Icon, color: iconColor, backgroundColor: iconBackgroundColor } = createToastIconConfig(theme)[toast.type];



	return (
		<Animated.View style={{ opacity: dragOpacity, transform: [{ translateX: panX }] }} {...panResponder.panHandlers}>
			<Animated.View style={[styles.container, { opacity, transform: [{ translateX }] }]}>
				<View style={[styles.icon_container, { backgroundColor: iconBackgroundColor }]}>
					<Icon color={iconColor} style={styles.icon}/>
				</View>

				<View style={styles.content}>
					<Text style={styles.title}>{toast.title}</Text>
					{toast.message ? <Text style={styles.message}>{toast.message}</Text> : null}
				</View>

				<Pressable accessibilityRole="button" accessibilityLabel={translate('common.close')} onPress={dismiss} hitSlop={8}>
					<XIcon color={theme.colors.neutral.primary} style={styles.close_x}/>
				</Pressable>
			</Animated.View>
		</Animated.View>
	);
}



export { ToastItem };