import type { AppTheme } from '../../../../../features/theme/types';

import { useThemedStyles } from '../../../../../features/theme/hooks/useThemedStyles';

import { Pressable, Text } from 'react-native';



const createStyles = (theme: AppTheme) =>
(
	{
		button:
		{
			paddingHorizontal: theme.spacing.xl,
			paddingVertical: theme.spacing.md,

			alignItems: 'center' as const,

			borderRadius: theme.radii.md,
			backgroundColor: theme.colors.action.primary,
		},
		secondary:
		{
			backgroundColor: theme.colors.action.secondary,
		},

		button_text:
		{
			...theme.typography.smallButtonText,
			
			color: theme.colors.action.primaryText,
		},
		secondary_text:
		{
			color: theme.colors.action.secondaryText,
		},
	}
);



interface ButtonProps
{
	title: string;
	disabled?: boolean;
	secondary?: boolean;

	onPress: () => void;
}



function Button({ title, onPress, disabled, secondary = false }: ButtonProps)
{
	const styles = useThemedStyles(createStyles);

	return (
		<Pressable
			accessibilityRole="button" accessibilityState={{ disabled: Boolean(disabled) }}
			disabled={disabled}
			onPress={onPress}
			style={({ pressed }) => [styles.button, secondary && styles.secondary, { opacity: disabled ? 0.5 : pressed ? 0.7 : 1 }]}
		>
			<Text style={[styles.button_text, secondary && styles.secondary_text]}>{title}</Text>
		</Pressable>
	);
}



export type { ButtonProps };

export { Button };