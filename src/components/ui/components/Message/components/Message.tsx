import type { AppTheme } from '../../../../../features/theme/types';

import { useThemedStyles } from '../../../../../features/theme/hooks/useThemedStyles';

import { Text, View } from 'react-native';



const createStyles = (theme: AppTheme) =>
(
	{
		base:
		{
			color: theme.colors.neutral.primary,
			
			paddingHorizontal: theme.spacing.md,
			paddingVertical: theme.spacing.sm,
			
			borderRadius: theme.radii.md,

			...theme.typography.bodyText,
		},

		error:
		{
			backgroundColor: theme.colors.feedback.color.error,
		},
		success:
		{
			backgroundColor: theme.colors.feedback.color.success,
		},
	}
);



interface MessageProps
{
	error?: string;
	text?: string;
}



function Message({ error, text }: MessageProps)
{
	const styles = useThemedStyles(createStyles);

	return (
		<>
			{
				error ?
				(
					<View style={[styles.base, styles.error]}>
						<Text accessibilityRole="alert">{error}</Text>
					</View>
				)
				:
				null
			}

			{
				text ?
				(
					<View style={[styles.base, styles.success]}>
						<Text>{text}</Text>
					</View>
				)
				:
				null
			}
		</>
	);
}



export type { MessageProps };

export { Message };