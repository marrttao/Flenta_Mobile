import { router } from 'expo-router';

import type { AppTheme } from '@/features/theme/types';
import type { FieldBlurToast } from '@/components/ui/';

import { isValidEmail } from '@/components/ui';
import { isValidPhone } from '@/components/ui/';
import { isValidTax } from '@/components/ui/';

import { useState, useCallback } from 'react';
import { useTranslation, useFormatters } from '@/features/localization';
import { useTheme, useThemedStyles } from '@/features/theme';
import { useSignUpDraft } from '../../hooks/useSignUpDraft';
import { useKyc } from '@/features/kyc/providers/KycProvider';
import { useAuth } from '../../providers/AuthProvider';
import { telegramApi, TelegramLinkModal } from '@/features/telegram';

import { Text, View, Keyboard, TouchableWithoutFeedback, Pressable } from 'react-native';
import { Page, Field, PhoneField, EmailField, TaxField, DateTimePickerModal, Button, Loader } from '@/components/ui';
import { AnimatedLink } from '@/components/AnimatedLink';
import { FlentaLogo } from '@/components/FlentaLogo';

import { KycStatusCard } from '../../../kyc/components/KycStatusCard';
import { PasswordFields } from '../../components/PasswordFields';

import UserRoundIcon from '@/assets/icons/user-round.svg';
import CalendarIcon from '@/assets/icons/calendar-days.svg';
import CheckIcon from '@/assets/icons/check.svg'


const PLACEHOLDER_DATE = new Date(1996, 4, 18);
const MIN_DATE = new Date(1900, 0, 1);
const MAX_DATE = new Date();
MAX_DATE.setFullYear(MAX_DATE.getFullYear() - 18);
MAX_DATE.setDate(MAX_DATE.getDate() - 1);



function validateFullNameValue(value: string, translate: (key: string) => string): string | null
{
    const trimmed = value.trim();

    if (trimmed.length === 0) { return null; }
    if (trimmed.length < 2) { return translate('auth.errors.invalid_full_name.too_short.description'); }
    if (trimmed.length > 100) { return translate('auth.errors.invalid_full_name.too_long.description'); }
    if (!/^\p{L}+(?:[ '-]\p{L}+)*$/u.test(trimmed)) { return translate('auth.errors.invalid_full_name.invalid_format.description'); }
    return null;
}
const parseDate = (text: string | null | undefined): Date | null =>
{
	if (!text) { return null; }
	const parsed = new Date(text);
	return isNaN(parsed.getTime()) ? null : parsed;
};



const createStyles = (theme: AppTheme) =>
(
	{
		innerMain:
		{
			height: '100%',
			
			gap: theme.spacing.xxxl
		},

		header:
		{
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			gap: theme.spacing.xxl
		},

		headerTextsView:
		{
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			gap: theme.spacing.sm
		},
		headerTitle:
		{
			color: theme.colors.neutral.primary,

			...theme.typography.h1
		},
		headerDescription:
		{
			color: theme.colors.neutral.secondary,

			...theme.typography.bodySmall
		},

		detailsView:
		{
			gap: theme.spacing.xl
		},
		kycView:
		{
			gap: theme.spacing.md
		},
		passwordView:
		{
			gap: theme.spacing.lg
		},

		subheaderTitle:
		{
			color: theme.scheme === 'dark' ? theme.colors.brand.softLavender : theme.colors.action.primary,

			...theme.typography.inputLabel
		},
		fieldDescription:
		{
			color: theme.colors.neutral.secondary,

			...theme.typography.secondaryLabel
		},

		policyContainer:
		{
			flexDirection: 'row',
			alignItems: 'center',

			gap: theme.spacing.md,
		},
		policyIconWrapper:
		{
			width: theme.iconSizes.md,
			height: theme.iconSizes.md,

			alignItems: 'center',
			justifyContent: 'center',
			
			backgroundColor: theme.colors.action.primary,
			
			borderRadius: theme.radii.sm / 2,
		},
		policyIcon:
		{
			width: theme.iconSizes.xs,
			height: theme.iconSizes.xs,
			
			color: theme.colors.neutral.base
		},
		policyTextsView:
		{
			flexDirection: 'row',
			alignItems: 'center',
			flexWrap: 'wrap',
			flex: 1,
		},
		policyText:
		{
			color: theme.colors.neutral.secondary,
			
			...theme.typography.bodySmall,
		},
		policyLink:
		{
			color: theme.colors.action.primary,

			textDecorationLine: 'underline',
		},

		footer:
		{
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



function SignUpScreen()
{
	// @ts-expect-error
	const styles = useThemedStyles(createStyles);

	const { translate } = useTranslation();
	const { theme } = useTheme();
	const { formatDate } = useFormatters();
	const { draft, isLoaded, saveDraft, clearDraft } = useSignUpDraft();
	
	const kyc = useKyc();
	const auth = useAuth();

	const [isPending, setIsPending] = useState<boolean>(false);

	const [showDatePicker, setShowDatePicker] = useState(false);
	const [showLinkModal, setShowLinkModal] = useState(false);
	const [pendingSignUp, setPendingSignUp] = useState(false);

	const [fullName, setFullName] = useState('');
	const [dateOfBirth, setDateOfBirth] = useState<Date | null>(null);
	const [phone, setPhone] = useState('');
	const [email, setEmail] = useState('');
	const [taxNumber, setTaxNumber] = useState('');
	const [password, setPassword] = useState('');
	
    const [isPasswordValid, setIsPasswordValid] = useState(false);
	const [isAgreed, setIsAgreed] = useState(false);
	const isKycVerified = kyc.status?.status === 'Verified';
	// const isKycVerified = true;

	

	const [hydrated, setHydrated] = useState(false);
		if (isLoaded && !hydrated)
	{
		setHydrated(true);
		setFullName(draft.fullName);
		setDateOfBirth(parseDate(draft.dateOfBirth));
		setPhone(draft.phone);
		setEmail(draft.email);
		setTaxNumber(draft.taxNumber);
	}
	
	// clearDraft();

	const validateFullName = useCallback
	(
		(value: string) => validateFullNameValue(value, translate),
		[translate]
	);
	const validateFullNameBlur = useCallback
	(
		(value: string): FieldBlurToast | null =>
		{
			if (value.trim().length === 0) { return null; }

			const message = validateFullNameValue(value, translate);
			if (!message) { return null; }

			return {
				type: 'error',
				title: translate('auth.sign_up.your_details.fields.full_name.label'),
				message,
			};
		},
		[translate]
	);



	const handleSave = useCallback
	(
		async () =>
		{
			setIsPending(true);
			await saveDraft
			(
				{
					fullName,
					dateOfBirth: dateOfBirth ? dateOfBirth.toISOString() : null,
					phone,
					email,
					taxNumber,
				}
			);
			setIsPending(false);
		},
		[saveDraft, fullName, dateOfBirth, phone, email, taxNumber]
	);
	const handleBeforeKyc = useCallback
	(
		async () =>
		{
			setIsPending(true);
			await handleSave();
			if (auth.user) { return; }

			if (password.length < 12) { throw new Error(translate('auth.errors.passwords_mismatch.description')); }
			if (!dateOfBirth) { throw new Error(translate('auth.sign_up.your_details.fields.date_of_birth.label')); }

			const result = await auth.registerPending
			(
				{
					email: email.trim(),
					password,
					displayName: fullName.trim(),
					fullName: fullName.trim(),
					dateOfBirth: dateOfBirth.toISOString().slice(0, 10),
					phone: phone.trim() || null,
					taxNumber: taxNumber.trim(),
				}
			);
			if (!result.session)
			{
				// The account opens only after the code from the email.
				router.push('/auth/register/confirm-email');
				return false;
			}
		},
		[auth, dateOfBirth, email, fullName, handleSave, password, phone, taxNumber, translate]
	);



	const isDisabled =
		fullName.trim().length === 0 || validateFullName(fullName) !== null
		|| dateOfBirth === null
		|| phone.trim().length === 0 || !isValidPhone(phone)
		|| email.trim().length === 0 || !isValidEmail(email)
		|| taxNumber.trim().length === 0 || !isValidTax(taxNumber)
		|| !isKycVerified
		|| !isPasswordValid
		|| !isAgreed;



	const formattedDate = dateOfBirth ? formatDate(dateOfBirth, { day: 'numeric', month: 'short', year: 'numeric' }) : '';



	const handleSignUp = useCallback
	(
		async () =>
		{
			try
			{
				const status = await telegramApi.status(auth.request);
				if (!status.isLinked)
				{
					setPendingSignUp(true);
					setShowLinkModal(true);
					return;
				}
			}
			catch { }

			router.replace('/auth/register/confirm-phone');
		},
		[auth.request]
	);

	const handleTelegramLinked = useCallback
	(
		() =>
		{
			setShowLinkModal(false);
			if (!pendingSignUp) { return; }
			setPendingSignUp(false);

			router.replace('/auth/register/confirm-phone');
		},
		[pendingSignUp]
	);

	const handleModalClose = useCallback
	(
		() =>
		{
			setShowLinkModal(false);
			setPendingSignUp(false);
		},
		[]
	);



	return (
		<Page title={translate('auth.sign_up.header.title')}>
			<TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
				<View style={styles.innerMain}>
					<View style={styles.header}>
						<FlentaLogo size="small"/>

						<View style={styles.headerTextsView}>
							<Text style={styles.headerTitle}>{translate('auth.sign_up.header.title')}</Text>
							<Text style={styles.headerDescription}>{translate('auth.sign_up.header.description')}</Text>
						</View>
					</View>

					<View style={styles.detailsView}>
						<Text style={styles.subheaderTitle}>{translate('auth.sign_up.your_details.title')}</Text>

						<Field
							label={translate('auth.sign_up.your_details.fields.full_name.label')} value={fullName} placeholder={translate('auth.sign_up.your_details.fields.full_name.placeholder')}

							Icon={UserRoundIcon}

							validate={validateFullName}
    						validateBlur={validateFullNameBlur}
							onChangeText={setFullName}
						/>

						<Field
							label={translate('auth.sign_up.your_details.fields.date_of_birth.label')} value={formattedDate} placeholder={formatDate(PLACEHOLDER_DATE, { day: 'numeric', month: 'short', year: 'numeric' })}

							Icon={CalendarIcon}

							onPress={() => setShowDatePicker(true)}
						/>

						<PhoneField label={translate('auth.sign_up.your_details.fields.phone_number.label')} value={phone} onChangeText={setPhone}/>
						<EmailField
							label={translate('auth.sign_up.your_details.fields.email_address.label')} value={email} placeholder={translate('auth.sign_up.your_details.fields.email_address.placeholder')}
							
							onChangeText={setEmail}
						/>
						<TaxField
							label={translate('auth.sign_up.your_details.fields.tax_number.label')} value={taxNumber} placeholder={translate('auth.sign_up.your_details.fields.tax_number.placeholder')}
							
							onChangeText={setTaxNumber}
						/>
						<Text style={styles.fieldDescription}>{translate('auth.sign_up.your_details.fields.tax_number.description')}</Text>

						<DateTimePickerModal
							isOpen={showDatePicker}

							value={dateOfBirth || new Date()}
							minimumDate={MIN_DATE}
							maximumDate={MAX_DATE}

							title={translate('auth.sign_up.your_details.fields.date_of_birth.label')}

							onChange={setDateOfBirth}
							onClose={() => setShowDatePicker(false)}
						/>
					</View>

					<View style={styles.passwordView}>
						<Text style={styles.subheaderTitle}>{translate('auth.sign_up.password.title')}</Text>
						<PasswordFields setPassword={setPassword} onValidationChange={setIsPasswordValid}/>
					</View>

					<View style={styles.kycView}>
						<Text style={styles.subheaderTitle}>{translate('auth.sign_up.kyc.title')}</Text>
						<KycStatusCard onBeforeNavigate={handleBeforeKyc}/>
					</View>

					<Pressable style={styles.policyContainer} onPress={() => setIsAgreed(!isAgreed)}>
						<View style={[styles.policyIconWrapper, !isAgreed && { backgroundColor: 'transparent', borderWidth: 1, borderColor: theme.colors.neutral.secondary }]}>
							{isAgreed && <CheckIcon style={styles.policyIcon}/>}
						</View>

						<View style={styles.policyTextsView}>
							<Text style={styles.policyText}>{translate('auth.sign_up.policy.part_1')}</Text>
							
							<AnimatedLink onPress={() => {}}>
								<Text style={[styles.policyText, styles.policyLink]}>{translate('auth.sign_up.policy.part_2')}</Text>
							</AnimatedLink>
							
							<Text style={styles.policyText}>{translate('auth.sign_up.policy.part_3')}</Text>

							<AnimatedLink onPress={() => {}}>
								<Text style={[styles.policyText, styles.policyLink]}>{translate('auth.sign_up.policy.part_4')}</Text>
							</AnimatedLink>
							
							<Text style={styles.policyText}>{translate('auth.sign_up.policy.part_5')}</Text>
						</View>
					</Pressable>
					
					<View style={styles.footer}>
						<Button 
                            title={translate('auth.sign_up.footer.button')}
							
                            disabled={isDisabled}
							
							onPress={handleSignUp}
                        />

						<View style={styles.footerTextsView}>
							<View style={styles.newToFlentaView}>
								<Text style={styles.newToFlentaText}>{translate('auth.sign_up.footer.already_have?')}</Text>
								<AnimatedLink onPress={() => router.push('/auth/log-in')}>
									<Text style={styles.newToFlentaText}>{translate('auth.sign_up.footer.log_in')}</Text>
								</AnimatedLink>
							</View> 

							<Text style={styles.securedText}>{translate('auth.sign_up.footer.secured')}</Text>
						</View>
					</View>

					{!isLoaded && <Loader overlay/>}
					{isPending && <Loader overlay/>}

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



export { SignUpScreen };