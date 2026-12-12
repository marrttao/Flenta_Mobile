import { ComponentType } from 'react';
import { SvgProps } from 'react-native-svg';
import type { AppTheme } from '@/features/theme/types';

import { useTheme, useThemedStyles } from '@/features/theme';

import { Pressable, Text } from 'react-native';
import { ButtonIconComponent } from './ButtonIcon';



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
    Icon?: ComponentType<SvgProps> | null;
    iconStyles?: SvgProps['style'];

	buttonStyle?: SvgProps['style'];

	onPress: () => void;
}



function Button({ title, onPress, disabled, secondary = false, icon = false, iconPosition = "right", Icon = null, iconStyles, buttonStyle }: ButtonProps)
{
	const { theme } = useTheme();

	// @ts-expect-error
	const styles = useThemedStyles(createStyles);

	const iconColor = secondary ? theme.colors.action.primary : theme.colors.action.primaryText;
    const iconMargin = iconPosition === "left" ? { marginRight: theme.spacing.lg } : { marginLeft: theme.spacing.lg };

	return (
		<Pressable
			accessibilityRole="button" accessibilityState={{ disabled: Boolean(disabled) }}
			disabled={disabled}
			onPress={onPress}
			style={({ pressed }) =>
			[
                styles.button,
                secondary && styles.secondary_button,
                {
                    opacity:
						disabled
						?
							theme.opacity.disabled
						:
							pressed ? theme.opacity.pressed : theme.opacity.muted,
							
                    ...buttonStyle,
                },
            ]}
		>
			{icon && iconPosition === "left" && (<ButtonIconComponent Icon={Icon} color={iconColor} turned style={[iconMargin, iconStyles]}/>)}
            <Text style={[styles.text, secondary && styles.secondary_text]}>{title}</Text>
            {icon && iconPosition === "right" && (<ButtonIconComponent Icon={Icon} color={iconColor} style={[iconMargin, iconStyles]}/>)}
		</Pressable>
	);
}



export type { ButtonProps };

export { Button };