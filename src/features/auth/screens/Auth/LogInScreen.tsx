import { router } from 'expo-router';

import type { AppTheme } from '@/features/theme/types';

import { MIN_PASSWORD_LENGTH } from '@/components/ui';

import { normalizePhone, isValidPhone } from '@/components/ui';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useAuth } from '../../providers/AuthProvider';
import { useTranslation } from '@/features/localization';
import { useThemedStyles } from '@/features/theme';
import { useToast } from '@/components/ui';
import { useAction } from '@/components/ui';

import { Text, View, Keyboard, TouchableWithoutFeedback } from 'react-native';
import { Button, Page, PhoneField, PasswordField, Loader } from '@/components/ui';
import { FlentaLogo } from '@/components/FlentaLogo';
import { HeaderWithBack } from '@/components/Header';
import { AnimatedLink } from '@/components/AnimatedLink';



const createStyles = (theme: AppTheme) =>
(
	{
		innerMain:
		{
			height: "100%",
		},

		logo:
		{
			marginVertical: theme.spacing.xxl,
		},
		welcomeBackText:
		{
			marginBottom: theme.spacing.sm,

			color: theme.colors.action.primary,

			...theme.typography.secondaryLabel,
		},
		titleText:
		{
			color: theme.colors.neutral.primary,

			...theme.typography.h2
		},
		descriptionText:
		{
			marginTop: theme.spacing.sm,

			color: theme.colors.neutral.secondary,

			...theme.typography.bodySmall
		},

		fieldsView:
		{
			marginTop: theme.spacing.xxl,
			gap: theme.spacing.lg
		},

		forgotPasswordView:
		{
			marginTop: theme.spacing.lg,
			
			display: 'flex',
			alignItems: 'flex-end'
		},
		forgotPasswordTest:
		{
			color: theme.colors.action.primary,

			...theme.typography.smallButtonText
		},

		footer:
		{
			marginTop: 'auto',
			paddingTop: theme.spacing.lg,
			paddingBottom: theme.spacing.md,
			
			gap: theme.spacing.md
		},
		footerTextsView:
		{
			display: 'flex',
			alignItems: 'center',

			gap: theme.spacing.md
		},

		newToFlentaView:
		{
			display: 'flex',
			flexDirection: 'row',
			gap: theme.spacing.xs
		},
		newToFlentaText:
		{
			color: theme.colors.action.primary,

			...theme.typography.smallButtonText
		},
		securedText:
		{
			color: theme.colors.neutral.secondary,

			...theme.typography.secondaryLabel
		}
	}
);



function LogInScreen()
{
	// @ts-expect-error
	const styles = useThemedStyles(createStyles);

	const auth = useAuth();
	const action = useAction();
	const toast  = useToast();
	const { translate } = useTranslation();



	const toastRef = useRef(toast);
	const translateRef = useRef(translate);
	useEffect(() => { toastRef.current = toast; }, [toast]);
	useEffect(() => { translateRef.current = translate; }, [translate]);



	const [phone, setPhone] = useState('');
	const [password, setPassword] = useState('');

	const shownErrorRef = useRef<string | null>(null);



	useEffect
	(
		() =>
		{
			const next = action.error || auth.error || '';

			if (next && next !== shownErrorRef.current)
			{
				shownErrorRef.current = next;
				toastRef.current.showToast
				(
					{
						type: 'error',
						title: translateRef.current('auth.errors.generic.description'),
						message: next,
					}
				);
			}

			if (!next) { shownErrorRef.current = null; }
		},
		[action.error, auth.error]
	);



	const handleForgotPassword = useCallback
	(
		() =>
		{
			router.push
			(
				{
					pathname: '/auth/send-otp',
					params: { backButtonTitle: translateRef.current('auth.forgot_password.send_to_recover_password.header.backButton') }
				}
			)
		},
		[]
	);


	const isDisabled =
		action.busy
		|| !phone.trim()
		|| !password
		|| !isValidPhone(phone)
		|| password.length < MIN_PASSWORD_LENGTH;


		
	return (
		<Page title={translate('auth.log_in.header.title')} non_scrollable>
			<TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
				<View style={styles.innerMain}>
					<HeaderWithBack textForBackButton={translate("auth.log_in.header.title")} onBackPress={() => router.push('/')}/>

					<View>
						<FlentaLogo size="small" style={styles.logo}/>

						<View>
							<Text style={styles.welcomeBackText}>{translate('auth.log_in.header.welcome_back').toUpperCase()}</Text>

							<View>
								<Text style={styles.titleText}>{translate('splash.slogan_1')}</Text>
								<Text style={styles.titleText}>{translate('splash.slogan_2')}</Text>

								<Text style={styles.descriptionText}>{translate('auth.log_in.header.description')}</Text>
							</View>
						</View>
					</View>

					<View>
						<View style={styles.fieldsView}>
							<PhoneField label={translate('auth.log_in.fields.phone_number')} value={phone} onChangeText={setPhone}/>
							<PasswordField label={translate('auth.log_in.fields.password')} value={password} onChangeText={setPassword}/>
						</View>

						<View style={styles.forgotPasswordView}>
							<AnimatedLink onPress={handleForgotPassword}>
								<Text style={styles.forgotPasswordTest}>{translate('auth.log_in.fields.forgot_password?')}</Text>
							</AnimatedLink>
						</View>
					</View>

					<View style={styles.footer}>
						<Button
							title={translate('auth.log_in.footer.button')}
							
							disabled={isDisabled}
							
							onPress=
							{
								() => void action.run
								(
									async () =>
									{
										try
										{
											await auth.login(normalizePhone(phone), password);

											setPassword('');
											router.replace('/');
										}
										catch (error: any)
										{
											console.log('[login] ERROR:', JSON.stringify({name: error?.name, message: error?.message, status: error?.status, code: error?.code,}));
											throw error;
										}
									}
								)
							}
						/>

						<View style={styles.footerTextsView}>
							<View style={styles.newToFlentaView}>
								<Text style={styles.newToFlentaText}>{translate('auth.log_in.footer.new?')}</Text>
								<AnimatedLink onPress={() => router.push('/auth/sign-up')}>
									<Text style={styles.newToFlentaText}>{translate('auth.log_in.footer.create_account')}</Text>
								</AnimatedLink>
							</View>

							<Text style={styles.securedText}>{translate('auth.log_in.footer.secured')}</Text>
						</View>
					</View>

					{action.busy && <Loader overlay />}
				</View>
			</TouchableWithoutFeedback>
		</Page>
	);
}



export { LogInScreen };