import type { ReactNode } from 'react';
import type { AppTheme } from '@/features/theme';

import { hexWithOpacity, zIndex } from '@/features/theme';

import { useThemedStyles } from '@/features/theme';
import { useTranslation } from '../../../../../features/localization';

import { Modal, Pressable, Text, View } from 'react-native';
import { AnimatedIcon } from '@/components/AnimatedIcon';

import XIcon from '@/assets/icons/x.svg';


const createStyles = (theme: AppTheme) =>
(
    {
		backdrop:
		{
			padding: theme.spacing.lg,

			alignItems: 'center',
			justifyContent: 'center',
			flex: 1,

			backgroundColor: hexWithOpacity(theme.colors.black, 0.7)
		},

		dialog:
		{
			width: '100%',
			maxHeight: '85%',

			padding: theme.spacing.xxl,
			
			display: 'flex',
			gap: theme.spacing.xxl,

			backgroundColor: theme.scheme === 'dark' ? theme.colors.brand.deepIris : theme.colors.neutral.base,
			
			borderWidth: 1,
			borderColor: theme.colors.action.primary,
			borderRadius: theme.radii.sm,
			
			overflow: 'hidden',
			zIndex: theme.zIndex.modal
		},

		closeButtonView:
		{
			alignItems: 'flex-end'
		},
		closeButton:
		{
			height: theme.iconSizes.xs + (theme.iconSizes.xs / 3),
			width: theme.iconSizes.xs + (theme.iconSizes.xs / 3),

			color: theme.colors.neutral.secondary
		},

		body:
		{
			alignItems: 'center',
			gap: theme.spacing.md,

			color: theme.colors.neutral.secondary,

			...theme.typography.bodySmall
		},
		title:
		{
			color: theme.colors.neutral.primary,

			...theme.typography.h3
		},

		overlay:
		{
			position: 'absolute',
			top: 0,
			right: 0,
			bottom: 0,
			left: 0,

			alignItems: 'center',
			justifyContent: 'center',

			backgroundColor: hexWithOpacity(theme.colors.black, 0.6)
		}
	}
);



interface BasicModalProps
{
	isOpen: boolean;

	closeOnBackdropClick?: boolean;
	closeOnEscapeClick?: boolean;
	showCloseButton?: boolean;
	
	title?: string;
	children?: ReactNode;
	footer?: ReactNode;
	overlay?: ReactNode;
	
	onClose?: () => void;
}



function BasicModal({ isOpen, closeOnBackdropClick = true, closeOnEscapeClick = true, showCloseButton = true, title, children, footer, overlay, onClose }: BasicModalProps)
{
	const { translate } = useTranslation();

	// @ts-expect-error
	const styles = useThemedStyles(createStyles);
	const requestClose = closeOnEscapeClick ? onClose : undefined;

	return (
		<Modal visible={isOpen} transparent animationType="fade" onRequestClose={requestClose}>
			<Pressable style={styles.backdrop} onPress={closeOnBackdropClick ? onClose : undefined}>
				<Pressable style={styles.dialog} onPress={() => {}}>
					{
						showCloseButton &&
						(
							<AnimatedIcon onPress={onClose} style={styles.closeButtonView} hitSlop={8} accessibilityLabel={translate('common.close')}>
								<XIcon style={styles.closeButton}/>
							</AnimatedIcon>
						)
					}
					
					<View style={styles.body}>
						{title && <Text style={styles.title}>{title}</Text>}
						<View>{children}</View>
					</View>

					{footer && <View>{footer}</View>}
					
					{overlay && <View style={styles.overlay}>{overlay}</View>}
				</Pressable>
			</Pressable>
		</Modal>
	);
}



export type { BasicModalProps };

export { BasicModal };