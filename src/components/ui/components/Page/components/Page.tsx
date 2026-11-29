import type { PropsWithChildren } from 'react';
import type { AppTheme } from '../../../../../features/theme/types';

import { useThemedStyles } from '../../../../../features/theme/hooks/useThemedStyles';

import { renderChildren } from '../../../utils/renderChildren';

import { KeyboardAvoidingView, Platform, ScrollView, Text } from 'react-native';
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
			paddingBottom: theme.spacing.huge,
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
}



function Page({ title, children, headerShown = false }: PropsWithChildren<PageProps>)
{
	const styles = useThemedStyles(createStyles);

	return (
		<SafeAreaView style={styles.safe} edges={headerShown ? ['left', 'right', 'bottom'] : ['top', 'left', 'right', 'bottom']}>
			<KeyboardAvoidingView style={styles.keyboard_view} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
				<ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
					<Text accessibilityRole="header" style={styles.title}>{title}</Text>

					{renderChildren(children, styles.text)}
				</ScrollView>
			</KeyboardAvoidingView>
		</SafeAreaView>
	);
}



export type { PageProps };

export { Page };