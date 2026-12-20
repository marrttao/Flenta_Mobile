import type { AppTheme } from '../../theme/types';

import { Text } from 'react-native';

import { useThemedStyles } from '../../theme/hooks/useThemedStyles';



const createStyles = (theme: AppTheme) =>
(
	{
		caption:
		{
			...theme.typography.secondaryLabel,

			color: theme.colors.action.link,
		},
		caption_plain:
		{
			color: theme.colors.neutral.primary,
		},
	}
);



interface CardCaptionProps
{
	text: string;

	plain?: boolean;
}



function CardCaption({ text, plain = false }: CardCaptionProps)
{
	const styles = useThemedStyles(createStyles);

	return <Text style={[styles.caption, plain && styles.caption_plain]}>{text}</Text>;
}



export type { CardCaptionProps };

export { CardCaption };
