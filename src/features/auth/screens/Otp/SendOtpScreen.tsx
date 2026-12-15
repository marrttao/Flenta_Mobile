import { router } from 'expo-router';

import type { AppTheme } from '@/features/theme/types';

import { telegramApi } from '@/features/telegram';

import { useState, useCallback } from "react";
import { useThemedStyles } from '@/features/theme';
import { useTranslation } from "@/features/localization";
import { useAuth } from "../../providers/AuthProvider";
import { Loader, useAction } from '@/components/ui';
import { useToast } from '@/components/ui';

import { isValidPhone, isValidEmail } from '@/components/ui';

import { View, Text, Keyboard, TouchableWithoutFeedback } from 'react-native';
import { Page, EmailField, PhoneField, Button } from "@/components/ui";
import { BadgeMessage } from '@/components/BadgeMessage';
import { SegmentedControl } from '@/components/SegmentedControl';
import { ProgressBar } from '@/components/ProgressBar';
import { TelegramLinkModal } from '@/features/telegram';

import LockIcon from '@/assets/icons/lock.svg';
import { HeaderWithBack } from '@/components/Header';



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

        iconView:
        {
            marginVertical: theme.spacing.xxl,
            paddingVertical: theme.spacing.xxl,
            
            alignItems: 'center',
        },
        iconWrapper:
        {
            width: (theme.iconSizes.xl * 3) + (theme.iconSizes.sm / 2),
            height: (theme.iconSizes.xl * 3) + (theme.iconSizes.sm / 2),
            
            alignItems: 'center',
            justifyContent: 'center',
            
            backgroundColor: theme.colors.action.secondary,
            
            borderRadius: theme.radii.xxl
        },
        icon:
        {
            width: theme.iconSizes.xxl,
            height: theme.iconSizes.xxl,

            color: theme.colors.action.primary
        },

        fieldsView:
        {
            gap: theme.spacing.xl
        },

        footerView:
        {
            marginTop: 'auto',
            gap: theme.spacing.md
        }
	}
);



interface SendToRecoverPasswordProps
{
    backButtonTitle: string;
}



function SendOtpScreen({ backButtonTitle }: SendToRecoverPasswordProps)
{
    // @ts-expect-error
    const styles = useThemedStyles(createStyles);

    const { translate } = useTranslation();
    const { sendEmailOtp, sendPhoneOtp, request } = useAuth();
    const action = useAction();
    const toast = useToast();

    const [method, setMethod] = useState<'email' | 'phone'>('email');
    const [value, setValue] = useState('');

    const [showLinkModal, setShowLinkModal] = useState(false);
    const [pendingSend, setPendingSend] = useState(false);

    const emailLabel = translate('auth.forgot_password.send_otp.fields.email.title');
    const phoneLabel = translate('auth.forgot_password.send_otp.fields.phone_number.title');


	
    const handleMethodChange = (selectedLabel: string) =>
	{
        const newMethod = selectedLabel === emailLabel ? 'email' : 'phone';
        
        if (method !== newMethod)
		{
            setMethod(newMethod);
            setValue('');
        }
    };
    
    const handleContinue = useCallback
    (
        () =>
        {
            void action.run
            (
                async () =>
                {
                    try
                    {
                        if (method === 'email') { await sendEmailOtp(value); }
                        else { await sendPhoneOtp(value); }
                        
                        router.push
                        (
                            {
                                pathname: '/auth/forgot-password/apply-otp',
                                params: { method, value },
                            }
                        );
                    }
                    catch (failure)
                    {
                        toast.showToast
                        (
                            {
                                type: 'error',
                                title: failure instanceof Error && failure.message
                                    ? failure.message
                                    : translate('auth.errors.generic.description')
                            }
                        );
                    }
                }
            );
        },
        [action, method, value, sendEmailOtp, sendPhoneOtp, request, toast, translate]
    );

    const handleTelegramLinked = useCallback
    (
        () =>
        {
            setShowLinkModal(false);
            if (!pendingSend) { return; }
            setPendingSend(false);

            void action.run
            (
                async () =>
                {
                    try
                    {
                        await sendPhoneOtp(value);

                        router.push
                        (
                            {
                                pathname: '/auth/forgot-password/apply-otp',
                                params: { method, value },
                            }
                        );
                    }
                    catch (failure)
                    {
                        toast.showToast
                        (
                            {
                                type: 'error',
                                title: failure instanceof Error && failure.message ? failure.message : translate('auth.errors.generic.description')
                            }
                        );
                    }
                }
            );
        },
        [pendingSend, action, sendPhoneOtp, value, method, toast, translate]
    );

    const handleModalClose = useCallback
    (
        () =>
        {
            setShowLinkModal(false);
            setPendingSend(false);
        },
        []
    );



    return (
        <Page title={translate('auth.forgot_password.send_otp.title')} non_scrollable>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
                <View style={styles.innerMain}>
                    <View style={styles.headerView}>
                        <HeaderWithBack textForBackButton={backButtonTitle ?? translate('common.back')}/>

                        <ProgressBar countOfSteps={3} currentStep={1}/>

                        <Text style={styles.stepText}>{translate('auth.forgot_password.send_otp.header.step').toUpperCase()}</Text>
                        <Text style={styles.titleText}>{translate('auth.forgot_password.send_otp.title')}</Text>
                        <Text style={styles.descriptionText}>{translate('auth.forgot_password.send_otp.header.description')}</Text>
                    </View>
                    
                    <View style={styles.iconView}>
                        <View style={styles.iconWrapper}>
                            <LockIcon style={styles.icon}/>
                        </View>
                    </View>

                    <View style={styles.fieldsView}>
                        <View>
                            <SegmentedControl options={[emailLabel, phoneLabel]} value={method === 'email' ? emailLabel : phoneLabel} onChange={handleMethodChange}/>
                        </View>

                        {
                            method === 'email'
                            ?
                            (<EmailField label={emailLabel} value={value} onChangeText={setValue}/>)
                            :
                            (<PhoneField label={phoneLabel} value={value} onChangeText={setValue}/>)
                        }

                        {
                            method === 'phone'
                            ?
                            (<BadgeMessage translation_root='auth.forgot_password.send_otp.phone_warning'/>)
                            :
                            (<BadgeMessage translation_root='auth.forgot_password.send_otp'/>)
                        }
                    </View>

                    <View style={styles.footerView}>
                        <Button
                            title={translate('common.continue')}

                            disabled={method === 'email' ? !isValidEmail(value) : !isValidPhone(value)}
                            onPress={handleContinue}
                        />

                        <Button
                            title={translate('auth.forgot_password.send_otp.buttons.back')}
                            
                            icon
                            iconPosition='left'
                            secondary

                            onPress={() => router.back()}
                        />
                    </View>

                    { action.busy && <Loader overlay/>}

                    <TelegramLinkModal
                        isOpen={showLinkModal}

                        onClose={handleModalClose}
                        onLinked={handleTelegramLinked}
                    />
                </View>
            </TouchableWithoutFeedback>
        </Page>
    );
}



export { SendOtpScreen };