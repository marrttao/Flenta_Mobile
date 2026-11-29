import type { ReactNode } from 'react';
import { Text } from 'react-native';

import type { AppTheme } from '../../../features/theme/types';



function renderChildren(children: ReactNode, theme: AppTheme): ReactNode
{
	return typeof children === 'string' || typeof children === 'number'
		? <Text style={{ ...theme.typography.bodyText, color: theme.colors.neutral.secondary }}>{children}</Text>
		: children;
}



export { renderChildren };