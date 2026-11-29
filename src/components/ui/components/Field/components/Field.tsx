import type { TextInputProps } from 'react-native';
import type { AppTheme } from '../../../../../features/theme/types';

import { useTheme } from '../../../../../features/theme/hooks/useTheme';
import { useThemedStyles } from '../../../../../features/theme/hooks/useThemedStyles';

import { Text, TextInput, View,  } from 'react-native';



const createStyles = (theme: AppTheme) =>
(
	{
		container:
		{
			gap: theme.spacing.xs,
		},

		label:
		{
			color: theme.colors.neutral.tertiary,
			
			...theme.typography.secondaryLabel,
		},

		input:
		{
			padding: theme.spacing.md,

			color: theme.colors.neutral.primary,
			
			backgroundColor: theme.colors.neutral.base,
			borderColor: theme.colors.neutral.divider,
			borderWidth: 1,
			borderRadius: theme.radii.md,

			...theme.typography.bodyText,
		},
	}
);



type FieldProps = TextInputProps & { label: string };



function Field({ label, ...props }: FieldProps)
{
	const { theme } = useTheme();
	const styles = useThemedStyles(createStyles);

	return (
		<View style={styles.container}>
			<Text style={styles.label}>{label}</Text>
			<TextInput
				accessibilityLabel={label}
				placeholderTextColor={theme.colors.neutral.tertiary}
				style={styles.input}
				
				{...props}
			/>
		</View>
	);
}



export type { FieldProps };

export { Field };