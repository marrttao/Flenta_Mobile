import { useMemo } from 'react';

import type { ImageStyle, TextStyle, ViewStyle } from 'react-native'
import type { AppTheme } from '../types';

import { useTheme } from './useTheme';

import { StyleSheet } from 'react-native';



type NamedStyles<Type> = { [P in keyof Type]: ViewStyle | TextStyle | ImageStyle };



function useThemedStyles<Type extends NamedStyles<any>>(factory: (theme: AppTheme) => Type): Type
{
	const { theme } = useTheme();

	return useMemo(() => StyleSheet.create(factory(theme)), [theme, factory]);
}


export { useThemedStyles };