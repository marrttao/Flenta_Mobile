import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { AppTheme } from '@/features/theme';

import { useTheme, useThemedStyles } from '@/features/theme';

import { ToastItem } from './ToastItem';
import type { ToastItemData } from '../providers/ToastProvider';



const createStyles = (theme: AppTheme) =>
(
	{
		container:
		{
			maxWidth: 360,

			alignSelf: 'flex-end',

			position: 'absolute',
			right: theme.spacing.lg,
			left: theme.spacing.lg,
			gap: theme.spacing.sm,
		}
	}
);


interface ToastViewProps
{
	toasts: ToastItemData[];
	removeToast: (id: string) => void;
}



function ToastView({ toasts, removeToast }: ToastViewProps)
{
	// @ts-expect-error
	const styles = useThemedStyles(createStyles);
	const insets = useSafeAreaInsets();

	return (
		<View pointerEvents="box-none" style={[styles.container, { top: insets.top + 16 }]}>
			{toasts.map((toast) => <ToastItem key={toast.id} toast={toast} removeToast={removeToast}/>)}
		</View>
	);
}



export type { ToastViewProps };
export { ToastView };