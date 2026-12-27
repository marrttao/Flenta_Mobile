import { router, useLocalSearchParams } from 'expo-router';

import type { AppTheme } from "@/features/theme";

import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '@/api/httpClient';
import { useAuth } from "../../providers/AuthProvider";
import { useTranslation } from "@/features/localization";
import { useThemedStyles } from "@/features/theme";
import { useAction, useToast } from "@/components/ui";

import { View, Text, Keyboard, TouchableWithoutFeedback } from 'react-native';
import { Page, Button, Loader, PasswordField } from "@/components/ui";
import { ProgressBar } from '@/components/ProgressBar';
import { PasswordFields } from '../../components/PasswordFields';



const createStyles = (theme: AppTheme) =>
(
	{
        innerMain:
		{
			height: "100%",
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

        inputView:
        {
            marginTop: theme.spacing.xxl,

            gap: theme.spacing.lg
        },

        footerView:
        {
            marginTop: 'auto',

            gap: theme.spacing.md
        },
        footerDescription:
        {
            alignSelf: 'center',

            ...theme.typography.secondaryLabel
        }
    }
);



function ChangePasswordPage()
{
    // @ts-expect-error
    const styles = useThemedStyles(createStyles);

    const { translate } = useTranslation();
    const { request, user, logout } = useAuth();
    const action = useAction();
    const toast = useToast();

    const [isPasswordValid, setIsPasswordValid] = useState(false);
    const [password, setPassword] = useState('');
    const [currentPassword, setCurrentPassword] = useState('');
    const [passwordKey, setPasswordKey] = useState(0);

    // After recovery the one-time code already proved who the user is; from the profile the current password does.
    const askCurrent = useLocalSearchParams<{ from?: string }>().from === 'profile';
    const canContinue = isPasswordValid && (!askCurrent || currentPassword.length > 0) && !action.busy;

    const completedRef = useRef(false);



    useEffect
    (
        () =>
        {
            if (user || completedRef.current) { return; }

            toast.showToast
            (
                {
                    type: 'error',
                    title: translate('auth.errors.no_otp_was_entered.title'),
                    message: translate('auth.errors.no_otp_was_entered.description'),
                }
            );

            router.push('/auth/send-otp');
        },
        [user, toast, translate]
    );



    const handleContinue = useCallback
    (
        () =>
        {
            if (!canContinue) { return; }

            void action.run
            (
                async () =>
                {
                    try
                    {
                        await request
                        (
                            '/api/auth/password',
                            {
                                method: 'PUT',
                                body: { newPassword: password, ...(askCurrent && { currentPassword }) }
                            }
                        );

                        completedRef.current = true;

                        try { await logout(); }
                        catch { }

                        setPassword('');
                        setCurrentPassword('');
                        setIsPasswordValid(false);
                        setPasswordKey((current) => current + 1);

                        router.replace('/auth/forgot-password/password-reset-confirmation');
                    }
                    catch (error)
                    {
                        const wrongPassword = error instanceof ApiError && error.code === 'auth.invalid_current_password';
                        toast.showToast
                        (
                            {
                                type: 'error',
                                title: translate('auth.forgot_password.change_password.toast.error.title'),
                                message: translate(`auth.forgot_password.change_password.toast.error.${wrongPassword ? 'wrong_password' : 'description'}`),
                            }
                        );
                    }
                }
            );
        },
        [action, askCurrent, canContinue, currentPassword, password, request, logout, toast, translate]
    ); 



    return (
        <Page title={translate('auth.forgot_password.change_password.title')} non_scrollable>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
                <View style={styles.innerMain}>
                    <View style={styles.headerView}>
                        {!askCurrent && <ProgressBar countOfSteps={3} currentStep={3}/>}

                        {!askCurrent && <Text style={styles.stepText}>{translate('auth.forgot_password.change_password.header.step').toUpperCase()}</Text>}
                        <Text style={styles.titleText}>{translate('auth.forgot_password.change_password.title')}</Text>
                        <Text style={styles.descriptionText}>{translate('auth.forgot_password.change_password.header.description')}</Text>
                    </View>

                    <View style={styles.inputView}>
                        {
                            askCurrent &&
                            <PasswordField
                                label={translate('auth.forgot_password.change_password.current_password')}
                                value={currentPassword} onChangeText={setCurrentPassword}
                            />
                        }
                        <PasswordFields key={passwordKey} setPassword={setPassword} onValidationChange={setIsPasswordValid}/>
                    </View>

                    <View style={styles.footerView}>
                        <Button
                            title={translate('common.continue')}

                            disabled={!canContinue}
                            onPress={handleContinue}
                        />

                        <Text style={[styles.descriptionText, styles.footerDescription]}>
                            {translate('auth.forgot_password.change_password.footer.description')}
                        </Text>
                    </View>

                    { action.busy && <Loader overlay/> }
                </View>
            </TouchableWithoutFeedback>
        </Page>
    );
}



export { ChangePasswordPage };