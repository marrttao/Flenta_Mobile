import { router } from 'expo-router';

import type { Href } from 'expo-router';
import type { ElementRef } from 'react';
import type { AppTheme } from '@/features/theme/types';

import { useState, useCallback, useEffect, useRef } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { useThemedStyles } from '@/features/theme';
import { useTranslation } from '@/features/localization';
import { useSignUpDraft } from '../../hooks/useSignUpDraft';
import { useAuth } from '../../providers/AuthProvider';
import { useAction } from '@/components/ui';
import { useToast } from '@/components/ui';

import { View, Text, Keyboard, TouchableWithoutFeedback, TextInput, Pressable } from 'react-native';
import { Page, Button, Loader } from '@/components/ui';
import { ProgressBar } from '@/components/ProgressBar';
import { HeaderWithBack } from '@/components/Header';
import { AnimatedLink } from '@/components/AnimatedLink';
import { BadgeMessage } from '@/components/BadgeMessage';



type ApplyOtpMode = 'reset' | 'registration';
type OtpMethod = 'email' | 'phone';



const formatTimer = (seconds: number) =>
{
    const minutes = Math.floor(seconds / 60).toString().padStart(2, '0');
    const rest = (seconds % 60).toString().padStart(2, '0');
    return `${minutes}:${rest}`;
};

const maskPhone = (phone: string) =>
{
    const compact = phone.replace(/\s+/g, '');
    if (compact.length <= 8) { return phone; }
    return `${compact.slice(0, 6)} ••• •• ${compact.slice(-2)}`;
};



const createStyles = (theme: AppTheme) =>
(
	{
        innerMain:
		{
			height: '100%',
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
        linkText:
        {
            color: theme.colors.action.primary,

            textDecorationLine: 'underline'
        },

        otpSection:
        {
            marginVertical: theme.spacing.lg * 2,
            gap: theme.spacing.lg
        },
        otpLabel:
        {
            color: theme.colors.neutral.secondary,

            ...theme.typography.inputLabel
        },
        otpContainer:
        {
            position: 'relative'
        },
        otpRow:
        {
            flexDirection: 'row',
            gap: theme.spacing.sm
        },
        otpBox:
        {
            maxWidth: theme.spacing.huge,
            height: theme.spacing.xl * 3,

            alignItems: 'center',
            justifyContent: 'center',
            flex: 1,

            backgroundColor: theme.colors.action.secondary,
            
            borderRadius: theme.radii.lg,

            borderWidth: 1,
            borderColor: 'transparent'
        },
        otpBoxActive:
        {
            borderColor: theme.colors.action.primary
        },
        otpDigit:
        {
            color: theme.colors.neutral.primary,

            ...theme.typography.h3
        },
        otpInput:
        {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,

            opacity: 0
        },

        otpActions:
        {
            gap: theme.spacing.sm,
            alignItems: 'flex-start'
        },
        timerText:
        {
            color: theme.colors.neutral.secondary,

            ...theme.typography.bodySmall
        },
        resendingRow:
        {
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.sm
        },

        footerView:
        {
            marginTop: 'auto',
            gap: theme.spacing.md
        }
	}
);



interface ApplyOtpProps
{
    mode: ApplyOtpMode;
    channel?: 'email' | 'phone';
    autoSend?: boolean;
    nextRoute?: Href;
}



function ApplyOtpScreen({ mode, channel, autoSend, nextRoute }: ApplyOtpProps)
{
    // @ts-expect-error
    const styles = useThemedStyles(createStyles);

    const { translate } = useTranslation();
    const
    {
        user,
        
        sendEmailOtp, sendPhoneOtp, verifyEmailOtp, verifyPhoneOtp, verifyRegistration, resendRegistration,
    } = useAuth();
    const { draft } = useSignUpDraft();

    const action = useAction();
    const toast = useToast();

    
    
    const inputRef = useRef<ElementRef<typeof TextInput>>(null);



    const params = useLocalSearchParams<{method?: string | string[]; value?: string | string[];}>();

    const rawMethod = Array.isArray(params.method) ? params.method[0] : params.method;
    const rawValue = Array.isArray(params.value) ? params.value[0] : params.value;

    const isRegistration = mode === 'registration';
    const isReset = mode === 'reset';

    const method: OtpMethod = isRegistration
        ? (channel ?? 'email')
        : isReset
            ? (rawMethod === 'phone' ? 'phone' : 'email')
            : 'email';

    const value = isRegistration
        ?
        (
            method === 'email'
            ? (user?.email ?? draft.email ?? '')
            : (user?.phone ?? user?.contactPhone ?? draft.phone ?? '')
        )
        : (rawValue ?? '');
    
    const isPhone = method === 'phone';

    const text = isRegistration ? 'auth.sign_up.confirm_otp' : 'auth.forgot_password.apply_otp';
    const badgeRoot = text;

    const recipient = isPhone ? maskPhone(value) : value;

    const [code, setCode] = useState('');
    const [secondsLeft, setSecondsLeft] = useState(28);
    const [isResending, setIsResending] = useState(false);

    useEffect(() => { const interval = setInterval(() => { setSecondsLeft((current) => (current > 0 ? current - 1 : 0)); }, 1000); return () => clearInterval(interval); }, []);
    useEffect(() => { const timeout = setTimeout(() => inputRef.current?.focus(), 300); return () => clearTimeout(timeout); }, []);
            


    const sendOtp = useCallback
    (
        async (): Promise<boolean> =>
        {
            if (!isRegistration && !isReset) { return false; }

            if (method === 'email') { await (isRegistration ? resendRegistration(value) : sendEmailOtp(value)); }
            else { await sendPhoneOtp(value); }
            return true;
        },
        [isRegistration, isReset, method, value, sendEmailOtp, sendPhoneOtp, resendRegistration]
    );


    const hasAutoSentRef = useRef(false);
    useEffect
    (
        () =>
        {
            if (!isRegistration || !autoSend) { return; }
            if (hasAutoSentRef.current) { return; }
            if (!value) { return; }

            hasAutoSentRef.current = true;
            void sendOtp().catch(() => {});
        },
        [isRegistration, autoSend, value, sendOtp]
    );



    const handleCodeChange = useCallback((text: string) => { setCode(text.replace(/\D/g, '').slice(0, 6)); }, []);

    const handleResend = useCallback
    (
        async () =>
        {
            if (secondsLeft > 0 || isResending) { return; }

            setIsResending(true);
            try
            {
                const sent = await sendOtp();
                if (!sent) { return; }

                setCode('');
                setSecondsLeft(30);
                inputRef.current?.focus();

                toast.showToast
                (
                    {
                        type: 'success',
                        title: translate(`${text}.toast.resend_success.title`),
                        message: translate(`${text}.toast.resend_success.description`),
                    }
                );
            }
            catch
            {
                toast.showToast
                (
                    {
                        type: 'error',
                        title: translate(`${text}.toast.resend_error.title`),
                        message: translate(`${text}.toast.resend_error.description`),
                    }
                );
            }
            finally { setIsResending(false); }
        },
        [secondsLeft, isResending, sendOtp, text, toast, translate]
    );

    const handleContinue = useCallback
    (
        () =>
        {
            if (code.length !== 6) { return; }

            void action.run
            (
                async () =>
                {
                    try
                    {
                        if (isRegistration)
                        {
                            if (method === 'email') { await verifyRegistration(value, code); }
                            else { await verifyPhoneOtp(value, code); }

                            if (nextRoute) { router.replace(nextRoute); }
                            return;
                        }
                        if (isReset)
                        {
                            if (method === 'phone') { await verifyPhoneOtp(value, code); }
                            else { await verifyEmailOtp(value, code); }
                        
                            router.push('/auth/forgot-password/change-password');
                        }
                        else
                        {
                            await verifyEmailOtp(value, code);
                            router.replace('/');
                        }
                    }
                    catch
                    {
                        setCode('');
                        requestAnimationFrame(() => inputRef.current?.focus());

                        toast.showToast
                        (
                            {
                                type: 'error',
                                title: translate(`${text}.toast.verify_error.title`),
                                message: translate(`${text}.toast.verify_error.description`),
                            }
                        );
                    }
                }
            );
        },
        [action, code, isRegistration, isReset, method, value, nextRoute, text, verifyPhoneOtp, verifyEmailOtp, verifyRegistration, toast, translate]
    );

    

    const changeRecipientLabel = method === 'phone' ? translate(`${text}.links.change_phone`) : translate(`${text}.links.change_email`);



    return (
        <Page title={translate(`${text}.title`)} non_scrollable>
            <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
                <View style={styles.innerMain}>
                    <View style={styles.headerView}>
                        <HeaderWithBack textForBackButton={translate('common.back')} onBackPress={isRegistration ? () => router.replace('/auth/sign-up') : undefined}/>

                        {isReset && <ProgressBar countOfSteps={3} currentStep={2}/>}
                        {isReset && (<Text style={styles.stepText}>{translate(`${text}.header.step`).toUpperCase()}</Text>)}

                        <Text style={styles.titleText}>{translate(`${text}.title`)}</Text>
                        <Text style={styles.descriptionText}>{translate(`${text}.header.description`)} {recipient}</Text>
                    </View>

                    <View style={styles.otpSection}>
                        <Text style={styles.otpLabel}>{translate(`${text}.code_label`)}</Text>

                        <Pressable style={styles.otpContainer} onPress={() => inputRef.current?.focus()}>
                            <View style={styles.otpRow}>
                                {
                                    Array.from({ length: 6 }).map
                                    (
                                        (_, index) =>
                                        {
                                            const isActive = index === code.length;
                                            return (
                                                <View key={index} style={[styles.otpBox, isActive && styles.otpBoxActive]}>
                                                    <Text style={styles.otpDigit}>{code[index] ?? '-'}</Text>
                                                </View>
                                            );
                                        }
                                    )
                                }
                            </View>

                            <TextInput
                                ref={inputRef} value={code}
                                
                                onChangeText={handleCodeChange}
                                
                                keyboardType="number-pad"
                                textContentType="oneTimeCode"
                                
                                maxLength={6}
                                
                                caretHidden
                                style={styles.otpInput}
                            />
                        </Pressable>

                        <View style={styles.otpActions}>
                            {
                                secondsLeft > 0
                                ?
                                (
                                    <Text style={styles.timerText}>
                                        {translate(`${text}.resend_in`)} {formatTimer(secondsLeft)}
                                    </Text>
                                )
                                :
                                isResending
                                ?
                                (
                                    <View style={styles.resendingRow}>
                                        <Loader size="small"/>
                                        <Text style={styles.timerText}>{translate(`${text}.sending`)}</Text>
                                    </View>
                                )
                                :
                                (
                                    <AnimatedLink onPress={handleResend}>
                                        <Text style={styles.linkText}>{translate(`${text}.resend`)}</Text>
                                    </AnimatedLink>
                                )
                            }

                            {
                                isReset && !isRegistration &&
                                (
                                    <AnimatedLink onPress={() => router.back()}>
                                        <Text style={styles.linkText}>{changeRecipientLabel}</Text>
                                    </AnimatedLink>
                                )
                            }
                        </View>
                    </View>

                    <BadgeMessage translation_root={badgeRoot} />

                    <View style={styles.footerView}>
                        <Button
                            title={translate(`${text}.buttons.continue`)}

                            disabled={code.length !== 6 || action.busy}
                            
                            onPress={handleContinue}
                        />
                    </View>

                    {action.busy && <Loader overlay />}
                </View>
            </TouchableWithoutFeedback>
        </Page>
    );
}



export type { ApplyOtpProps };

export { ApplyOtpScreen };