import { useEffect } from 'react';
import { Redirect, router } from 'expo-router';

import type { AppTheme } from '@/features/theme';

import { LANGUAGES } from '@/features/localization/';

import { useDeviceProperties } from '@/hooks/useDeviceProperties';
import { useAuth } from '@/features/auth/providers/AuthProvider';
import { useThemedStyles } from '@/features/theme';
import { useTranslation } from '@/features/localization';

import { Image } from 'react-native';
import { View, Text } from 'react-native';
import { Button, Loader, Page } from '../components/ui';
import { FlentaLogo } from '@/components/FlentaLogo';
import { useKyc } from '@/features/kyc/providers/KycProvider';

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
	const kyc = useKyc();
	const { translate, setLanguage } = useTranslation();

	
	
	// @ts-expect-error
	const styles = useThemedStyles(createStyles);
	const { width: screenWidth } = useDeviceProperties();

	useEffect
	(
		() =>
		{
			if (__DEV__)
			{
				const lang_num: number = 0;
				setLanguage(LANGUAGES[lang_num].reduction);
			}
		},
		[setLanguage]
	);

	if (isRestoringSession) { return <Page title="Flenta"><Loader overlay size='large'/></Page>; }
	if (user)
    {
        if (kyc.pending) { return <Page title="Flenta"><Loader overlay size='large'/></Page>; }
        if (kyc.error || !kyc.status) { return <Redirect href="/kyc"/>; }
        if (kyc.status.canAccess) { return <Redirect href="/home"/>; }

        if (kyc.status.status === 'InProgress' || kyc.status.status === 'PendingReview') { return <Redirect href="/kyc/status"/>; }

        return <Redirect href="/kyc/personal-details"/>;
    }
	if (__DEV__)
	{
		const testing_mode: boolean = false;
		if (testing_mode) { return <Redirect href="/tests"/>; }
	}
	
	return (
		<Page title="Welcome" non_scrollable>
			<View style={styles.header}>
				<FlentaLogo size='small'/>
			</View>

			<View style={styles.texts}>
				<Text style={styles.title}>{translate('welcome.title_1')}</Text>
				<Text style={styles.title}>{translate('welcome.title_2')}</Text>

				<Text style={styles.description}>{translate('welcome.slogan')}</Text>
			</View>

			{
				// @ts-expect-error
				<Image source={ribbonsSource} style={[styles.ribbons, { width: screenWidth }]}/>
			}

			<Button title={translate('welcome.create_account')} onPress={() => router.push('/auth/sign-up')} icon/>
			<Button title={translate('welcome.login')} onPress={() => router.push('/auth/log-in')} secondary/>
		</Page>
	);
}



export default Index;