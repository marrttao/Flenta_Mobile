import Svg, { Circle, Line, Path, Polyline, Rect } from 'react-native-svg';

import { useTheme } from '../../../../../features/theme';



type IconName =
	| 'home' | 'analytics' | 'cards' | 'profile'
	| 'bell' | 'eye' | 'eye-off' | 'search' | 'filter' | 'calendar'
	| 'chevron-left' | 'chevron-right' | 'chevron-up' | 'chevron-down'
	| 'plus-circle' | 'swap' | 'phone' | 'coins' | 'check' | 'close' | 'copy'
	| 'shield' | 'lock' | 'settings' | 'wallet' | 'sliders' | 'palette' | 'block'
	| 'truck' | 'star' | 'info' | 'chat' | 'help' | 'globe' | 'logout' | 'users' | 'key'
	| 'bag' | 'music' | 'trend-up' | 'trend-down' | 'card' | 'laptop' | 'arrow-up-right' | 'arrow-down-left' | 'headset';



interface IconProps
{
	name: IconName;

	size?: number;
	color?: string;
	strokeWidth?: number;
}



function renderShapes(name: IconName, color: string)
{
	switch (name)
	{
		case 'home': return <Path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>;
		case 'analytics': return <><Path d="M21 12A9 9 0 1 1 12 3v9z"/><Path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/></>;
		case 'cards': return <><Rect x="3" y="6" width="18" height="14" rx="3"/><Path d="M16 13h2"/><Path d="M5 6V5a2 2 0 0 1 2-2h11"/></>;
		case 'profile': return <><Circle cx="12" cy="8" r="4"/><Path d="M4 21a8 8 0 0 1 16 0"/></>;
		case 'bell': return <><Path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><Path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></>;
		case 'eye': return <><Path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z"/><Circle cx="12" cy="12" r="3"/></>;
		case 'eye-off': return <><Path d="M17.9 17.9A10.4 10.4 0 0 1 12 19C5.5 19 1.5 12 1.5 12a18 18 0 0 1 4.6-5.4M9.9 5.2A9.7 9.7 0 0 1 12 5c6.5 0 10.5 7 10.5 7a18 18 0 0 1-2.2 3.2"/><Path d="M14.1 14.1a3 3 0 1 1-4.2-4.2"/><Line x1="2" y1="2" x2="22" y2="22"/></>;
		case 'search': return <><Circle cx="11" cy="11" r="7"/><Line x1="21" y1="21" x2="16.1" y2="16.1"/></>;
		case 'filter': return <Path d="M3 5h18l-7 8v6l-4 2v-8z"/>;
		case 'calendar': return <><Rect x="3" y="4" width="18" height="17" rx="3"/><Line x1="3" y1="10" x2="21" y2="10"/><Line x1="8" y1="2" x2="8" y2="6"/><Line x1="16" y1="2" x2="16" y2="6"/></>;
		case 'chevron-left': return <Polyline points="15 18 9 12 15 6"/>;
		case 'chevron-right': return <Polyline points="9 18 15 12 9 6"/>;
		case 'chevron-up': return <Polyline points="18 15 12 9 6 15"/>;
		case 'chevron-down': return <Polyline points="6 9 12 15 18 9"/>;
		case 'plus-circle': return <><Circle cx="12" cy="12" r="9"/><Line x1="12" y1="8" x2="12" y2="16"/><Line x1="8" y1="12" x2="16" y2="12"/></>;
		case 'swap': return <><Polyline points="17 3 21 7 17 11"/><Path d="M21 7H8a4 4 0 0 0-4 4"/><Polyline points="7 21 3 17 7 13"/><Path d="M3 17h13a4 4 0 0 0 4-4"/></>;
		case 'phone': return <><Rect x="6" y="2" width="12" height="20" rx="3"/><Line x1="11" y1="18" x2="13" y2="18"/></>;
		case 'coins': return <><Circle cx="9" cy="9" r="6"/><Path d="M15.5 9.5A6 6 0 1 1 9.5 15.5"/><Path d="M7.5 9h3"/></>;
		case 'check': return <Polyline points="20 6 9 17 4 12"/>;
		case 'close': return <><Line x1="18" y1="6" x2="6" y2="18"/><Line x1="6" y1="6" x2="18" y2="18"/></>;
		case 'copy': return <><Rect x="9" y="9" width="12" height="12" rx="2"/><Path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/></>;
		case 'shield': return <><Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><Polyline points="9 12 11 14 15 10"/></>;
		case 'lock': return <><Rect x="4" y="11" width="16" height="10" rx="2"/><Path d="M8 11V7a4 4 0 0 1 8 0v4"/></>;
		case 'settings': return <><Circle cx="12" cy="12" r="3"/><Path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></>;
		case 'wallet': return <><Path d="M20 7H5a2 2 0 0 1 0-4h13v4"/><Path d="M3 5v14a2 2 0 0 0 2 2h15V7"/><Path d="M16 14h.01"/></>;
		case 'sliders': return <><Line x1="4" y1="21" x2="4" y2="14"/><Line x1="4" y1="10" x2="4" y2="3"/><Line x1="12" y1="21" x2="12" y2="12"/><Line x1="12" y1="8" x2="12" y2="3"/><Line x1="20" y1="21" x2="20" y2="16"/><Line x1="20" y1="12" x2="20" y2="3"/><Line x1="1" y1="14" x2="7" y2="14"/><Line x1="9" y1="8" x2="15" y2="8"/><Line x1="17" y1="16" x2="23" y2="16"/></>;
		case 'palette': return <><Path d="M12 3a9 9 0 1 0 0 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.300-.3-.4-.5-.8-.5-1.300 0-1.100.9-2 2-2h2.300A3.700 3.700 0 0 0 21 10.700C21 6.400 16.900 3 12 3z"/><Circle cx="7.500" cy="11" r="1"/><Circle cx="10.500" cy="7" r="1"/><Circle cx="15.500" cy="7.500" r="1"/></>;
		case 'block': return <><Circle cx="12" cy="12" r="9"/><Line x1="5.600" y1="5.600" x2="18.400" y2="18.400"/></>;
		case 'truck': return <><Rect x="1" y="6" width="14" height="11" rx="1"/><Path d="M15 10h4l3 3v4h-7"/><Circle cx="6" cy="18" r="2"/><Circle cx="18" cy="18" r="2"/></>;
		case 'star': return <Path d="m12 2 3.100 6.300 6.900 1-5 4.900 1.200 6.800L12 17.700 5.800 21l1.200-6.800-5-4.900 6.900-1z"/>;
		case 'info': return <><Circle cx="12" cy="12" r="9"/><Line x1="12" y1="16" x2="12" y2="12"/><Line x1="12" y1="8" x2="12.010" y2="8"/></>;
		case 'chat': return <Path d="M21 11.500a8.400 8.400 0 0 1-9 8.400 8.500 8.500 0 0 1-3.800-.9L3 21l2-5.200A8.400 8.400 0 0 1 3 11.500a8.500 8.500 0 0 1 9-8.500 8.500 8.500 0 0 1 9 8.500z"/>;
		case 'help': return <><Circle cx="12" cy="12" r="9"/><Path d="M9.100 9a3 3 0 0 1 5.800 1c0 2-3 3-3 3"/><Line x1="12" y1="17" x2="12.010" y2="17"/></>;
		case 'globe': return <><Circle cx="12" cy="12" r="9"/><Line x1="3" y1="12" x2="21" y2="12"/><Path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18z"/></>;
		case 'logout': return <><Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><Polyline points="16 17 21 12 16 7"/><Line x1="21" y1="12" x2="9" y2="12"/></>;
		case 'users': return <><Path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><Circle cx="9" cy="7" r="4"/><Path d="M23 21v-2a4 4 0 0 0-3-3.900M16 3.100a4 4 0 0 1 0 7.800"/></>;
		case 'key': return <><Circle cx="7.500" cy="15.500" r="4.500"/><Path d="m10.700 12.300 9.800-9.800M15 7l3 3"/></>;
		case 'bag': return <><Path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><Line x1="3" y1="6" x2="21" y2="6"/><Path d="M16 10a4 4 0 0 1-8 0"/></>;
		case 'music': return <><Path d="M9 18V5l12-2v13"/><Circle cx="6" cy="18" r="3"/><Circle cx="18" cy="16" r="3"/></>;
		case 'trend-up': return <><Polyline points="23 6 13.500 15.500 8.500 10.500 1 18"/><Polyline points="17 6 23 6 23 12"/></>;
		case 'trend-down': return <><Polyline points="23 18 13.500 8.500 8.500 13.500 1 6"/><Polyline points="17 18 23 18 23 12"/></>;
		case 'card': return <><Rect x="2" y="5" width="20" height="14" rx="3"/><Line x1="2" y1="10" x2="22" y2="10"/></>;
		case 'laptop': return <><Rect x="4" y="5" width="16" height="11" rx="2"/><Line x1="2" y1="20" x2="22" y2="20"/></>;
		case 'arrow-up-right': return <><Line x1="7" y1="17" x2="17" y2="7"/><Polyline points="7 7 17 7 17 17"/></>;
		case 'arrow-down-left': return <><Line x1="17" y1="7" x2="7" y2="17"/><Polyline points="17 17 7 17 7 7"/></>;
		case 'headset': return <><Path d="M3 14v-2a9 9 0 0 1 18 0v2"/><Path d="M21 19a2 2 0 0 1-2 2h-1v-6h3zM3 19a2 2 0 0 0 2 2h1v-6H3z"/></>;
		default: return <Circle cx="12" cy="12" r="1" fill={color}/>;
	}
}



function Icon({ name, size = 24, color, strokeWidth = 1.7 }: IconProps)
{
	const { theme } = useTheme();
	const stroke = color ?? theme.colors.neutral.primary;

	return (
		<Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
			{renderShapes(name, stroke)}
		</Svg>
	);
}



export type { IconName, IconProps };

export { Icon };
