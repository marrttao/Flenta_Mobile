import type { AppTheme } from '../../../../../features/theme/types';

import { useThemedStyles } from '../../../../../features/theme/hooks/useThemedStyles';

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
		secondary:
		{
			backgroundColor: theme.colors.transparent,
			
			borderWidth: 1,
			borderColor: theme.colors.action.primary,
		},

		button_text:
		{
			...theme.typography.buttonText,
			
			color: theme.colors.action.primaryText,
		},
		secondary_text:
		{
			color: theme.colors.action.primary,
		},

		icon:
		{
			marginLeft: theme.spacing.lg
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
	// @ts-expect-error
	const styles = useThemedStyles(createStyles);

	return (
		<Pressable
			accessibilityRole="button" accessibilityState={{ disabled: Boolean(disabled) }}
			disabled={disabled}
			onPress={onPress}
			style={({ pressed }) => [styles.button, secondary && styles.secondary, { opacity: disabled ? 0.5 : pressed ? 0.7 : 1 }]}
		>
			{icon && iconPosition === "left" && <ArrowIconComponent style={styles.icon} turned/>}
			<Text style={[styles.button_text, secondary && styles.secondary_text]}>{title}</Text>
			{icon && iconPosition === "right" && <ArrowIconComponent style={styles.icon}/>}
		</Pressable>
	);
}



export type { ButtonProps };

export { Button };