import type { ReactNode } from 'react';
import type { AppTheme } from '../../../../../features/theme/types';

import { useThemedStyles } from '../../../../../features/theme/hooks/useThemedStyles';
import { useTranslation } from '../../../../../features/localization';

import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomNav } from '../../BottomNav/components/BottomNav';
import { ScreenHeader } from '../../ScreenHeader/components/ScreenHeader';



const createStyles = (theme: AppTheme) =>
(
	{
		safe:
		{
			flex: 1,
			backgroundColor: theme.colors.neutral.bg,
		},

		scroll:
		{
			width: '100%',
			maxWidth: 700,

			alignSelf: 'center' as const,

			padding: theme.spacing.lg,
			paddingBottom: theme.spacing.xxl,
			gap: theme.spacing.xl,
		},

		footer:
		{
			width: '100%',
			maxWidth: 700,

			alignSelf: 'center' as const,

			padding: theme.spacing.lg,
			gap: theme.spacing.md,
		},
	}
);



interface ScreenProps
{
	title: string;
	children: ReactNode;

	/** Shows the back button (Figma: every screen outside the four bottom tabs). */
	back?: boolean;
	onBack?: () => void;
	headerAction?: ReactNode;

	/** Fixed block under the scrollable content, e.g. the primary action. */
	footer?: ReactNode;

	/** Floating bottom navigation (Figma: every screen except Notifications and Help center). */
	nav?: boolean;

	refreshing?: boolean;
	onRefresh?: () => void;
}



function Screen({ title, children, back = true, onBack, nav = true, headerAction, footer, refreshing, onRefresh }: ScreenProps)
{
	const { translate } = useTranslation();
	const styles = useThemedStyles(createStyles);

	return (
		<SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
			<ScreenHeader title={title} backLabel={back ? translate('ui.back') : undefined} onBack={onBack} action={headerAction}/>

			<KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
				<ScrollView
					contentContainerStyle={styles.scroll}
					keyboardShouldPersistTaps="handled"
					refreshControl={onRefresh ? <RefreshControl refreshing={refreshing ?? false} onRefresh={onRefresh}/> : undefined}
				>
					{children}
				</ScrollView>

				{footer ? <View style={styles.footer}>{footer}</View> : null}
			</KeyboardAvoidingView>

			{nav && <BottomNav/>}
		</SafeAreaView>
	);
}



export type { ScreenProps };

export { Screen };
