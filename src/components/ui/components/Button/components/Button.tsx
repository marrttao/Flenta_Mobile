import type { AppTheme } from '@/features/theme/types';

import { useTheme, useThemedStyles } from '@/features/theme';

import { Pressable, Text } from 'react-native';
import { ArrowIconComponent } from './ArrowIcon';



const createStyles = (theme: AppTheme) =>
(
	{
		button:
		{
			paddingVertical: theme.spacing.md,

			display: "flex",
			flexDirection: "row",
			justifyContent: "center",

			borderRadius: theme.radii.lg,
			backgroundColor: theme.colors.action.primary,
		},
		secondary_button:
		{
			backgroundColor: theme.colors.transparent,
			
			borderWidth: 1,
			borderColor: theme.colors.action.primary,
		},

		text:
		{
			...theme.typography.buttonText,
			
			color: theme.colors.action.primaryText,
		},
		secondary_text:
		{
			color: theme.colors.action.primary,
		},

		secondary_icon:
		{
			color: theme.colors.action.primary,
		}
	}
);



interface ButtonProps
{
	title: string;

	disabled?: boolean;
	secondary?: boolean;
	
	icon?: boolean;
	iconPosition?: "left" | "right";

	onPress: () => void;
}



function Button({ title, onPress, disabled, secondary = false, icon = false, iconPosition = "right" }: ButtonProps)
{
	const { theme } = useTheme();

	// @ts-expect-error
	const styles = useThemedStyles(createStyles);

	return (
		<Pressable
			accessibilityRole="button" accessibilityState={{ disabled: Boolean(disabled) }}
			disabled={disabled}
			onPress={onPress}
			style={({ pressed }) => [styles.button, secondary && styles.secondary_button, { opacity: disabled ? theme.opacity.disabled : pressed ? theme.opacity.pressed : theme.opacity.muted }]}
		>
			{icon && iconPosition === "left" && <ArrowIconComponent style={[{ marginRight: theme.spacing.lg }, secondary && styles.secondary_icon]} turned/>}
			<Text style={[styles.text, secondary && styles.secondary_text]}>{title}</Text>
			{icon && iconPosition === "right" && <ArrowIconComponent style={[{ marginLeft: theme.spacing.lg }, secondary && styles.secondary_icon]}/>}
		</Pressable>
	);
}



export type { ButtonProps };

export { Button };