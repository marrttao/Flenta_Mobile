import type { ComponentType } from 'react';
import type { SvgProps } from 'react-native-svg';

import { useTheme } from '../../../features/theme/index';

import LogoLight from '../../../../assets/images/logo/logo-light.svg';
import LogoDark from '../../../../assets/images/logo/logo-dark.svg';



const LOGO_SIZE =
{
	normal:
	{
		width: 172,
		height: 40
	},
	small:
	{
		width: 117,
		height: 28
	}
}



interface FlentaLogoProps extends Omit<SvgProps, 'width' | 'height'>
{
	size?: 'small' | 'normal';
}



function FlentaLogo({ size = 'normal', ...rest }: FlentaLogoProps)
{
	const { scheme } = useTheme();

	const Logo: ComponentType<SvgProps> = scheme === 'dark' ? LogoDark : LogoLight;

	return <Logo width={LOGO_SIZE[size].width} height={LOGO_SIZE[size].height} {...rest}/>;
}



export { FlentaLogo };