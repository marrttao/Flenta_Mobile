import type { ComponentType } from 'react';
import type { SvgProps } from 'react-native-svg';
import type { AppTheme } from '@/features/theme';

import { useTheme, useThemedStyles } from '@/features/theme';
import { useTranslation } from '@/features/localization';

import { Text, View } from 'react-native';
import { Button } from '../../Button';
import { Loader } from '../../Loader';
import { BasicModal } from './BasicModal';

import CheckIcon from '@/assets/icons/check.svg';
import XIcon from '@/assets/icons/x.svg';
import InfoIcon from '@/assets/icons/info.svg';
import TriangleAlertIcon from '@/assets/icons/triangle-alert.svg';



type ModalType = 'success' | 'error' | 'info' | 'warning';

type ModalIconConfig =
{
	Icon: ComponentType<SvgProps>;

	color: string;
	backgroundColor: string;
};



const createModalIconConfig = (theme: AppTheme): Record<ModalType, ModalIconConfig> =>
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
		content:
		{
			width: '100%',

			alignItems: 'center',
		},

		iconView:
		{
			height: (theme.iconSizes.md + (theme.iconSizes.sm / 2)) * 2,
			width: (theme.iconSizes.md + (theme.iconSizes.sm / 2)) * 2,
			
			marginBottom: theme.spacing.lg,

			alignItems: 'center',
			justifyContent: 'center',

			borderRadius: theme.radii.xl
		},
		icon:
		{
			width: theme.iconSizes.md + (theme.iconSizes.sm / 2),
			height: theme.iconSizes.md + (theme.iconSizes.sm / 2)
		},
		title:
		{
			marginBottom: theme.spacing.md,

			textAlign: 'center',
			
			color: theme.colors.neutral.primary,

			...theme.typography.h3
		},
		message:
		{
			color: theme.colors.neutral.secondary,

			textAlign: 'center',

			...theme.typography.bodySmall
		},

		footer:
		{
			width: '100%',

			gap: theme.spacing.sm
		}
	}
);



interface ConfirmModalProps
{
	isOpen: boolean;

	title?: string;
	message?: string;
	type?: ModalType;

	confirmText?: string;
	cancelText?: string;

	loading?: boolean;

	onClose?: () => void;
	onConfirm?: () => void;
}



function ConfirmModal({ isOpen, title, message, type = 'success', confirmText, cancelText, loading = false, onClose, onConfirm }: ConfirmModalProps)
{
	const { theme } = useTheme();
	const { translate } = useTranslation();

	// @ts-expect-error
	const styles = useThemedStyles(createStyles);

	const { Icon, color: iconColor, backgroundColor: iconBackgroundColor } = createModalIconConfig(theme)[type];

	return (
		<BasicModal
			isOpen={isOpen}
			onClose={onClose}

			showCloseButton={!loading}
			closeOnEscapeClick={!loading}
			closeOnBackdropClick={!loading}

			overlay={loading ? <Loader/> : undefined}

			footer=
			{
				<View style={styles.footer}>
					<Button title={confirmText ?? translate('common.confirm')} disabled={loading} onPress={onConfirm ?? (() => {})}/>
					<Button title={cancelText ?? translate('common.cancel')} disabled={loading} secondary onPress={onClose ?? (() => {})}/>
				</View>
			}
		>
			<View style={styles.content}>
				<View style={[styles.iconView, { backgroundColor: iconBackgroundColor }]}>
					<Icon color={iconColor} style={styles.icon}/>
				</View>
				
				{title && <Text style={styles.title}>{title}</Text>}
				{message && <Text style={styles.message}>{message}</Text>}
			</View>
		</BasicModal>
	);
}



export type { ModalType, ConfirmModalProps };

export { ConfirmModal };