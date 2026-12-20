import type { AppTheme } from '../../../../../features/theme/types';

import { useThemedStyles } from '../../../../../features/theme/hooks/useThemedStyles';

import { Pressable, View } from 'react-native';



const createStyles = (theme: AppTheme) =>
(
	{
		track:
		{
			width: 40,
			height: 24,

			paddingHorizontal: 4,

			justifyContent: 'center' as const,

			borderRadius: 12,
			backgroundColor: theme.colors.neutral.divider,
		},
		track_on:
		{
			backgroundColor: theme.colors.action.primary,
		},

		thumb:
		{
			width: 16,
			height: 16,

			borderRadius: 8,
			backgroundColor: theme.colors.neutral.secondary,
		},
		thumb_on:
		{
			alignSelf: 'flex-end' as const,

			backgroundColor: theme.colors.action.primaryText,
		},
	}
);



interface ToggleProps
{
	value: boolean;
	label: string;

	disabled?: boolean;

	onChange: (value: boolean) => void;
}



function Toggle({ value, label, disabled = false, onChange }: ToggleProps)
{
	const styles = useThemedStyles(createStyles);

	return (
		<Pressable
			accessibilityRole="switch" accessibilityLabel={label} accessibilityState={{ checked: value, disabled }}
			disabled={disabled}
			onPress={() => onChange(!value)}
			style={[styles.track, value && styles.track_on, disabled && { opacity: 0.5 }]}
		>
			<View style={[styles.thumb, value && styles.thumb_on]}/>
		</Pressable>
	);
}



export type { ToggleProps };

export { Toggle };
