import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';

import type { AppTheme } from '@/features/theme/types';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useThemedStyles } from '@/features/theme';
import { useTranslation } from '@/features/localization';
import { useAuth } from '@/features/auth/providers/AuthProvider';
import { useKyc } from '../providers/KycProvider';
import { kycApi } from '../api/kycApi';

import { View, Text } from 'react-native';
import { Redirect } from 'expo-router';
import { Page, Button, Loader } from '@/components/ui';
import { HeaderWithBack } from '@/components/Header';
import { ProgressBar } from '@/components/ProgressBar';

import ShieldTickIcon from '@/assets/icons/shield-tick.svg';



type Phase = 'opening' | 'refreshing' | 'error';



const createStyles = (theme: AppTheme) =>
(
    {
        innerMain:
        {
            height: "100%",
            gap: theme.spacing.xxl
        },

        headerView:
        {
            gap: theme.spacing.sm
        },
        stepText:
        {
            color: theme.colors.action.primary,

            ...theme.typography.secondaryLabel
        },
        headerIcon:
        {
            width: theme.iconSizes.md,
            height: theme.iconSizes.md,

            color: theme.colors.action.primary
        },
        titleText:
        {
            color: theme.colors.neutral.primary,

            ...theme.typography.h2
        },
        descriptionText:
        {
            color: theme.colors.neutral.secondary,

            ...theme.typography.bodySmall
        },

        footerView:
        {
            marginTop: 'auto',
            gap: theme.spacing.md
        }
    }
);



function DiditSessionPage()
{
    const styles = useThemedStyles(createStyles);

    const { translate } = useTranslation();

    const auth = useAuth();
    const kyc = useKyc();

    const [phase, setPhase] = useState<Phase>('opening');
    const [error, setError] = useState('');
    const hasStartedRef = useRef(false);

    const start = useCallback
    (
        async () =>
        {
            if (!auth.user) { return; }

            setPhase('opening');
            setError('');

            try
            {
                const session = await kycApi.session(auth.request);
                const url = new URL(session.url);
                if (url.protocol !== 'https:' || url.username || url.password) { throw new Error(translate('kyc.personal_details.errors.incorrect_url')); }

                await WebBrowser.openBrowserAsync(session.url);

                setPhase('refreshing');
                await kyc.load(true);

                router.replace('/kyc/status');
            }
            catch (failure)
            {
                setPhase('error');
                setError(failure instanceof Error ? failure.message : translate('auth.errors.generic.description'));
            }
        },
        [auth.request, kyc, translate]
    );

    useEffect
    (
        () =>
        {
            if (!auth.user) { return; }
            if (hasStartedRef.current) { return; }
            hasStartedRef.current = true;
            void start();
        },
        [start]
    );

    if (!auth.user) { return <Redirect href="/auth/log-in"/>; }

    return (
        <Page title={translate('kyc.didit.title')} non_scrollable>
            <View style={styles.innerMain}>
                <HeaderWithBack
                    textForBackButton={translate('kyc.didit.back_button')}
                    iconVisible
                    Icon={ShieldTickIcon}
                    iconStyles={styles.headerIcon}
                />

                <ProgressBar countOfSteps={3} currentStep={2}/>
                <Text style={styles.stepText}>{translate('kyc.didit.step').toUpperCase()}</Text>

                <View style={styles.headerView}>
                    <Text style={styles.titleText}>{translate(`kyc.didit.${phase}.title`)}</Text>
                    <Text style={styles.descriptionText}>{translate(`kyc.didit.${phase}.description`)}</Text>
                </View>

                {
                    phase === 'error' &&
                    (
                        <View style={styles.footerView}>
                            <Button title={translate('kyc.didit.error.retry')} onPress={() => void start()}/>
                        </View>
                    )
                }

                {(phase === 'opening' || phase === 'refreshing') && <Loader overlay size="large"/>}
            </View>
        </Page>
    );
}



export { DiditSessionPage };