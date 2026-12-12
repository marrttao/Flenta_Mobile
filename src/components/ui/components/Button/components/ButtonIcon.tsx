import type { ComponentType } from 'react';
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



interface ButtonIconComponentProps extends SvgProps
{
    turned?: boolean;
	Icon?: ComponentType<SvgProps> | null;
}



function ButtonIconComponent({ turned = false, style, Icon, color, ...props }: ButtonIconComponentProps)
{
	const { theme } = useTheme();

	const styles = useThemedStyles(createStyles);
	
	const IconComponent = Icon ?? ArrowIcon;
    const resolvedColor = color ?? theme.colors.action.primaryText;

    return (<IconComponent color={resolvedColor} style={[turned && styles.turned, styles.size, style]} {...props}/>);
}



export type { ButtonIconComponentProps };

export { ButtonIconComponent };