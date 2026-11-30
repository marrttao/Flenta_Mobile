import { Text } from 'react-native';
import { Redirect, router } from 'expo-router';

import type { AppTheme } from '@/features/theme';

import { useDeviceProperties } from '@/hooks/useDeviceProperties';
import { useAuth } from '@/features/auth/providers/AuthProvider';
import { useThemedStyles } from '@/features/theme';

import { Image } from 'react-native';
import { View } from 'react-native';
import { Button, Loader, Page } from '../components/ui';
import { FlentaLogo } from '@/components/FlentaLogo';

const ribbonsSource = require('@/assets/images/screens/welcome/sculptural-ribbons.png');



const createStyles = (theme: AppTheme) =>
(
    {
		header:
		{
			width: "100%",

			padding: theme.spacing.lg * 2,

			display: "flex",
			justifyContent: "center",
			alignItems: "center",
		},

		texts:
		{
			padding: theme.spacing.md,
		},
		title:
		{
			color: theme.colors.neutral.primary,

			...theme.typography.h1,
		},
		description:
		{
			marginTop: theme.spacing.md,

			color: theme.colors.neutral.secondary,

			...theme.typography.bodySmall,
		},

		ribbons:
		{
			height: 200,
			
			marginVertical: theme.spacing.huge * 2,
			marginHorizontal: -theme.spacing.xl,
		},
	}
);



function Index()
{
	const { user, isRestoringSession } = useAuth();
	// @ts-expect-error
	const styles = useThemedStyles(createStyles);
	const { width: screenWidth } = useDeviceProperties();

	if (isRestoringSession) { return <Page title="Flenta"><Loader overlay size='large'/></Page>; }
	if (user) { return <Redirect href="/banking"/>; }
	if (!__DEV__) { return <Redirect href="/auth/sign-in"/>; }
	
	const testing_mode: boolean = true;
	if (testing_mode) { return <Redirect href="/tests"/>; }

	// return (
	// 	<Page title="Flenta">
	// 		<Text style={styles.text}>HELLO WORLD!</Text>

	// 		<Button title="Sign In" onPress={() => router.push('/auth/sign-in')}/>
	// 		<Button title="Sign Up" secondary onPress={() => router.push('/auth/sign-up')}/>

	// 		<Text style={styles.heading}>Developer</Text>
	// 		<Button title="Tests" secondary onPress={() => router.push('/tests')}/>
	// 	</Page>
	// );
	
	return (
		<Page title="Welcome" non_scrollable>
			<View style={styles.header}>
				<FlentaLogo size='small'/>
			</View>

			<View style={styles.texts}>
				<Text style={styles.title}>More Control.</Text>
				<Text style={styles.title}>Less noise.</Text>

				<Text style={styles.description}>Your finances, completely streamlined.</Text>
			</View>

			{
				// @ts-expect-error
				<Image source={ribbonsSource} style={[styles.ribbons, { width: screenWidth }]}/>
			}

			<Button title="Create account" onPress={() => router.push('/auth/sign-in')} icon/>
			<Button title="Log in" onPress={() => router.push('/auth/sign-in')} secondary/>
		</Page>
	)
}



export default Index;