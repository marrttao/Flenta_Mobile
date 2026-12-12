import type { PropsWithChildren } from 'react';
import type { AppTheme } from '@/features/theme/types';

import { useDeviceProperties } from '@/hooks/useDeviceProperties'
import { useThemedStyles } from '@/features/theme/hooks/useThemedStyles';
import { useTheme } from '@/features/theme';

import { renderChildren } from '../../../utils/renderChildren';

import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';



const createStyles = (theme: AppTheme) =>
(
	{
		safe:
		{
			flex: 1,
			backgroundColor: theme.colors.neutral.bg,
		},

		keyboard_view:
		{
			flex: 1,
		},
		
        page:
		{
			width: '100%',
			maxWidth: 700,
            
            alignSelf: 'center' as const,
            
			padding: theme.spacing.xl,
			
			gap: theme.spacing.lg,
		},
		
        title:
		{
			...theme.typography.h4,
		
            color: theme.colors.neutral.primary,
		},
		text:
		{
			...theme.typography.bodyText,
		
            color: theme.colors.neutral.secondary,
		},
	}
);



interface PageProps
{
	title: string;
	headerShown?: boolean;
	
	non_scrollable?: boolean;
}



function Page({ title, children, headerShown = false, non_scrollable = false }: PropsWithChildren<PageProps>)
{
	const { theme } = useTheme();
	const { isIOS } = useDeviceProperties();

	const styles = useThemedStyles(createStyles);

	const content =
	(
		<>
			{headerShown && <Text accessibilityRole="header" style={styles.title}>{title}</Text>}

			{renderChildren(children, theme)}
		</>
	);


	return (
		<SafeAreaView style={styles.safe} edges={headerShown ? ['left', 'right', 'bottom'] : ['top', 'left', 'right', 'bottom']}>
			<KeyboardAvoidingView style={styles.keyboard_view} behavior={isIOS ? 'padding' : undefined}>
				{non_scrollable ? (<View style={styles.page}>{content}</View>) : (<ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">{content}</ScrollView>)}
			</KeyboardAvoidingView>
		</SafeAreaView>
	);
}



export type { PageProps };

export { Page };