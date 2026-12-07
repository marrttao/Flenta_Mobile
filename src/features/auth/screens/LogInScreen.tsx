import { router } from 'expo-router';

import type { AppTheme } from '@/features/theme/types';

import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { useAuth } from '../providers/AuthProvider';
import { useToast } from '@/components/ui';
import { useTranslation } from '@/features/localization';
import { useTheme, useThemedStyles } from '@/features/theme';
import { useAction } from '@/components/ui';

import { Button, Field, Page } from '@/components/ui';
import { Text, View, Keyboard, TouchableWithoutFeedback } from 'react-native';
import { FlentaLogo } from '@/components/FlentaLogo';
import { HeaderWithBack } from '@/components/Header';
import { AnimatedLink } from '@/components/AnimatedLink';

import PhoneIcon from '@/assets/icons/phone.svg';
import EyeIcon from '@/assets/icons/eye.svg';
import EyeOffIcon from '@/assets/icons/eye-off.svg';



const PHONE_REGEX = /^\+?\d{10,15}$/;
const MIN_PASSWORD_LENGTH = 12;
const MAX_PASSWORD_LENGTH = 128;

function normalizePhone(value: string): string { return value.replace(/[\s\-().]/g, ''); }
function isValidPhone(value: string): boolean { return PHONE_REGEX.test(normalizePhone(value)); }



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



	const [hidePassword, setHidePassword] = useState(true);

	const [phone, setPhone] = useState('');
	const [password, setPassword] = useState('');

	const shownErrorRef = useRef<string | null>(null);



	const validatePhone = useCallback
	(
		(value: string) =>
		{
			const trimmed = value.trim();
			if (!trimmed) { return null; }
	
			return isValidPhone(trimmed) ? null : translate('auth.errors.invalid_phone.description');
		},
		[translate]
	);
	const validatePhoneBlur = useCallback
	(
		(value: string) =>
		{
			const trimmed = value.trim();
			if (!trimmed || isValidPhone(trimmed)) { return null; }

			return {
				title: translate('auth.errors.invalid_phone.title'),
				message: translate('auth.errors.invalid_phone.description'),
			};
		},
		[translate]
	);

	const validatePassword = useCallback
	(
		(value: string) =>
		{
			if (!value) { return null; }
			return value.length < MIN_PASSWORD_LENGTH
				? translate('auth.errors.password_too_short.description')
				: null;
		},
		[translate]
	);
	const validatePasswordBlur = useCallback
	(
		(value: string) =>
		{
			if (!value) { return null; }

			if (value.length < MIN_PASSWORD_LENGTH)
			{
				return {
					title: translate('auth.errors.password_too_short.title'),
					message: translate('auth.errors.password_too_short.description'),
				};
			}

			if (value.length > MAX_PASSWORD_LENGTH)
			{
				return {
					title: translate('auth.errors.password_too_long.title'),
					message: translate('auth.errors.password_too_long.description'),
				};
			}

			return null;
		},
		[translate]
	);
	const passwordAction = useMemo
	(
		() =>
		(
			{
				icon: hidePassword ? EyeOffIcon : EyeIcon,
				onPress: () => setHidePassword(value => !value),
			}
		),
		[hidePassword]
	);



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
						title: translateRef.current('auth.errors.generic'),
						message: next,
					}
				);
			}

			if (!next) { shownErrorRef.current = null; }
		},
		[action.error, auth.error]
	);



	return (
		<Page title={translate('auth.login.header.title')} non_scrollable>
			<TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
				<View style={styles.innerMain}>
					<HeaderWithBack textForBackButton={translate("auth.login.header.title")} helpIconVisible/>

					<View>
						<FlentaLogo size="small" style={styles.logo}/>

						<View>
							<Text style={styles.welcomeBackText}>{translate('auth.login.header.welcome_back').toUpperCase()}</Text>

							<View>
								<Text style={styles.titleText}>{translate('splash.slogan_1')}</Text>
								<Text style={styles.titleText}>{translate('splash.slogan_2')}</Text>

								<Text style={styles.descriptionText}>{translate('auth.login.header.description')}</Text>
							</View>
						</View>
					</View>

					<View>
						<View style={styles.fieldsView}>
							<Field
								label={translate('auth.login.fields.phone_number')} value={phone}

								Icon={PhoneIcon}
								
								onChangeText={setPhone}

								validate={validatePhone}
								validateBlur={validatePhoneBlur}
								
								keyboardType="phone-pad"
								autoComplete="tel"
								autoCapitalize="none"
								textContentType="telephoneNumber"
							/>

							<Field
								label={translate('auth.login.fields.password')} value={password}
								
								Action={passwordAction}
								
								secureTextEntry={hidePassword}
								
								onChangeText={setPassword}

								validate={validatePassword}
								validateBlur={validatePasswordBlur}
								
								autoComplete="current-password"
								textContentType="password"
								autoCapitalize="none"
								autoCorrect={false}
								clearTextOnFocus={false}
							/>
						</View>

						<View style={styles.forgotPasswordView}>
							<AnimatedLink onPress={() => router.push('/auth/forgot-password')}>
								<Text style={styles.forgotPasswordTest}>{translate('auth.login.fields.forgot_password?')}</Text>
							</AnimatedLink>
						</View>
					</View>

					<View style={styles.footer}>
						<Button
							title={translate('auth.login.footer.button')}
							disabled={
								action.busy
								|| !phone.trim()
								|| !password
								|| !!validatePhone(phone)
								|| !!validatePassword(password)
							}
							onPress=
							{
								() => void action.run
								(
									async () =>
									{
										await auth.login(normalizePhone(phone), password);
										setPassword('');
										router.replace('/');
									}
								)
							}
						/>

						<View style={styles.footerTextsView}>
							<View style={styles.newToFlentaView}>
								<Text style={styles.newToFlentaText}>{translate('auth.login.footer.new?')}</Text>
								<AnimatedLink onPress={() => router.push('/auth/sign-up')}>
									<Text style={styles.newToFlentaText}>{translate('auth.login.footer.create_account')}</Text>
								</AnimatedLink>
							</View>
							
							<Text style={styles.securedText}>{translate('auth.login.footer.secured')}</Text>
						</View>
					</View>
				</View>
			</TouchableWithoutFeedback>
		</Page>
	);
}



export { LogInScreen };