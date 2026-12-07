import type { ComponentType } from 'react';
import type { SvgProps } from 'react-native-svg';
import type { AppTheme } from '@/features/theme';
import type { ToastType } from '../providers/ToastProvider';

import { useEffect, useState } from 'react';
import { useTranslation } from '@/features/localization/index';
import { useTheme, useThemedStyles } from '@/features/theme';

import { hexWithOpacity, hexSaturate } from '@/features/theme';

import type { ToastItemData } from '../providers/ToastProvider';

import { Animated, Easing, Pressable, Text, View, useAnimatedValue } from 'react-native';

import XIcon from '@/assets/icons/x.svg';
import CheckIcon from '@/assets/icons/check.svg';
import InfoIcon from '@/assets/icons/info.svg';
import TriangleAlertIcon from '@/assets/icons/triangle-alert.svg';



function getToastIconConfig(type: ToastType, theme: AppTheme): { Icon: ComponentType<SvgProps>; color: string }
{
	switch (type)
	{
		case 'success': return { Icon: CheckIcon, color: theme.colors.feedback.success };
		case 'error': return { Icon: XIcon, color: theme.colors.feedback.error };
		case 'info': return { Icon: InfoIcon, color: theme.colors.feedback.info };
		case 'warning': return { Icon: TriangleAlertIcon, color: theme.colors.feedback.warning };
	}
}



const createStyles = (theme: AppTheme) =>
(
	{
		container:
		{
			padding: theme.spacing.md,

			flexDirection: 'row',
			alignItems: 'center',
			gap: theme.spacing.md,

			backgroundColor: theme.colors.neutral.primary,

			borderWidth: 0.5,
			borderColor: theme.colors.neutral.divider,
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
			color: theme.colors.action.primaryText,

			...theme.typography.bodyText
		},
		message:
		{
			color: theme.colors.action.primaryText,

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
	const opacity = useAnimatedValue(0);
	const translateX = useAnimatedValue(20);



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
			).start(() => removeToast(toast.id));
		},
		[exiting, opacity, translateX, removeToast, toast.id]
	);



	const { Icon, color: iconColor } = getToastIconConfig(toast.type, theme);



	return (
		<Animated.View style={[styles.container, { opacity, transform: [{ translateX }] }]}>
			<View style={[styles.icon_container, { backgroundColor: hexWithOpacity(hexSaturate(iconColor, 1), 0.3)}]}>
				<Icon color={iconColor} style={styles.icon}/>
			</View>

			<View style={styles.content}>
				<Text style={styles.title}>{toast.title}</Text>
				{toast.message ? <Text style={styles.message}>{toast.message}</Text> : null}
			</View>

			<Pressable accessibilityRole="button" accessibilityLabel={translate('common.close')} onPress={() => removeToast(toast.id)} hitSlop={8}>
				<XIcon color={theme.colors.neutral.divider} style={styles.close_x}/>
			</Pressable>
		</Animated.View>
	);
}



export { ToastItem };