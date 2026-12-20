import type { AppTheme } from '../../../../../features/theme/types';

import { useThemedStyles } from '../../../../../features/theme/hooks/useThemedStyles';

import { Pressable, Text, View } from 'react-native';



const createStyles = (theme: AppTheme) =>
(
	{
		track:
		{
			flexDirection: 'row' as const,
			gap: theme.spacing.xxs,

			padding: theme.spacing.xxs,

			borderRadius: theme.radii.lg,
			backgroundColor: theme.colors.neutral.base,
		},

		option:
		{
			flex: 1,
			minHeight: 39,

			alignItems: 'center' as const,
			justifyContent: 'center' as const,

			borderRadius: theme.radii.lg,
		},
		option_active:
		{
			backgroundColor: theme.colors.action.secondary,
		},

		label:
		{
			...theme.typography.secondaryLabel,

			color: theme.colors.neutral.secondary,
		},
		label_active:
		{
			color: theme.colors.action.link,
		},
	}
);



interface SegmentedOption<Value extends string>
{
	value: Value;
	label: string;
}

interface SegmentedProps<Value extends string>
{
	options: readonly SegmentedOption<Value>[];
	value: Value;

	onChange: (value: Value) => void;
}



function Segmented<Value extends string>({ options, value, onChange }: SegmentedProps<Value>)
{
	const styles = useThemedStyles(createStyles);

	return (
		<View accessibilityRole="tablist" style={styles.track}>
			{
				options.map
				(
					(option) =>
					(
						<Pressable
							key={option.value}
							accessibilityRole="tab" accessibilityState={{ selected: option.value === value }}
							onPress={() => onChange(option.value)}
							style={[styles.option, option.value === value && styles.option_active]}
						>
							<Text style={[styles.label, option.value === value && styles.label_active]}>{option.label}</Text>
						</Pressable>
					)
				)
			}
		</View>
	);
}



export type { SegmentedOption, SegmentedProps };

export { Segmented };
