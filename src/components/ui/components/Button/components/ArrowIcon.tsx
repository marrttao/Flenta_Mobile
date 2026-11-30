import type { ComponentType } from 'react';
import type { SvgProps } from 'react-native-svg';
import type { AppTheme } from '@/features/theme/index';

import { useTheme } from '@/features/theme/index';
import { useThemedStyles } from '@/features/theme/index';

import ArrowDarkIcon from '@/assets/icons/arrow-dark.svg'
import ArrowLightIcon from '@/assets/icons/arrow-light.svg'



const createStyles = (theme: AppTheme) =>
(
	{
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
    const { scheme } = useTheme();
	const styles = useThemedStyles(createStyles);
    
    const Arrow: ComponentType<SvgProps> = scheme === 'dark' ? ArrowDarkIcon : ArrowLightIcon;
    
    return <Arrow style={[turned && styles.turned, style]} {...props}/>;
}



export { ArrowIconComponent };