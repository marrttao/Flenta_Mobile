import type { ComponentType } from 'react';
import type { SvgProps } from 'react-native-svg';
import type { StyleProp, ViewStyle } from 'react-native'
import type { AppTheme } from '@/features/theme/types';

import { hexWithOpacity } from '@/features/theme/';

import { useTheme, useThemedStyles } from '@/features/theme';

import { router } from 'expo-router';
import { Text, View } from 'react-native';

import ChevronIcon from '@/assets/icons/chevron.svg'
import HelpCircleIcon from '@/assets/icons/help-circle.svg'

import { AnimatedIcon } from '@/components/AnimatedIcon';



const createStyles = (theme: AppTheme) =>
(
	{
		header:
		{
			marginVertical: theme.spacing.lg,
		
			flexDirection: 'row',
			alignItems: 'center',
			justifyContent: 'space-between'
		},
		
		headerIcon:
		{
			width: 20,
			height: 20
		},
		
		headerTitle:
		{
			flexDirection: 'row',
			alignItems: 'center',
			gap: theme.spacing.md
		},
		headerTitleText:
		{
			color: theme.colors.action.secondaryText,

			...theme.typography.bodyText
		},
	}
);



interface HeaderWithBackProps
{
	textForBackButton: string,

	iconVisible?: boolean;
	Icon?: ComponentType<SvgProps> | null;
	iconStyles?: StyleProp<ViewStyle> | null;

	onBackPress?: () => void;
	onIconPress?: () => void;

	headerStyle?: StyleProp<ViewStyle> | null;
}

function HeaderWithBack({textForBackButton = 'undefined', iconVisible = false, Icon, iconStyles, onBackPress, onIconPress, headerStyle}: HeaderWithBackProps)
{
	const { theme } = useTheme();

	// @ts-expect-error
	const styles = useThemedStyles(createStyles);

	return (
		<View style={[styles.header, headerStyle]}>
			<AnimatedIcon style={styles.headerTitle} onPress={onBackPress || (() => void router.back())}>
				<ChevronIcon color={theme.colors.action.secondaryText} style={styles.headerIcon}/>
				<Text style={styles.headerTitleText}>{textForBackButton}</Text>
			</AnimatedIcon>

			{
				iconVisible && Icon &&
				(
					<AnimatedIcon onPress={onIconPress}>
						<Icon style={iconStyles}/>
					</AnimatedIcon>
				)
			}
		</View>
	);
}



export { HeaderWithBack };