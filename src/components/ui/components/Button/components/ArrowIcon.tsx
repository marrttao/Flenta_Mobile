import type { SvgProps } from 'react-native-svg';
import type { AppTheme } from '@/features/theme';

import { useTheme, useThemedStyles } from '@/features/theme';

import ArrowIcon from '@/assets/icons/arrow.svg'



const createStyles = (theme: AppTheme) =>
(
	{
		size:
		{
			width: theme.iconSizes.lg,
			height: theme.iconSizes.lg
		},

		turned:
		{
			transform: [{ rotate: '180deg' }]
		}
	}
);



interface ArrowIconComponentProps extends SvgProps
{
    turned?: boolean;
}



function ArrowIconComponent({ turned = false, style, ...props }: ArrowIconComponentProps)
{
	const { theme } = useTheme();

	const styles = useThemedStyles(createStyles);
    
    return <ArrowIcon color={theme.colors.action.primaryText} style={[turned && styles.turned, styles.size, style]} {...props}/>;
}



export { ArrowIconComponent };