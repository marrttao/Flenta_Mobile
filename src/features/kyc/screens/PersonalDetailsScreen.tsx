import { router, Redirect } from 'expo-router';

import { kycApi } from '../api/kycApi';

import type { AppTheme } from "@/features/theme";
import type { FieldBlurToast } from "@/components/ui";

import { useState, useCallback } from "react";
import { useSignUpDraft } from '@/features/auth';
import { useThemedStyles } from "@/features/theme";
import { useTranslation, useFormatters } from "@/features/localization";
import { useAction } from '@/components/ui';
import { useAuth } from "@/features/auth/providers/AuthProvider";
import { useKyc } from '../providers/KycProvider';

import { View, Text } from "react-native";
import { Page, Field, TaxField, DateTimePickerModal, Button, Loader } from "@/components/ui";
import { isValidTax } from '@/components/ui';
import { ProgressBar } from "@/components/ProgressBar";
import { HeaderWithBack } from "@/components/Header";
import { SegmentedControl } from "@/components/SegmentedControl";
import { BadgeMessage } from "@/components/BadgeMessage";

import ShieldTickIcon from '@/assets/icons/shield-tick.svg';
import UserRoundIcon from '@/assets/icons/user-round.svg';
import CalendarIcon from '@/assets/icons/calendar-days.svg';
import LockIcon from '@/assets/icons/lock.svg';



enum DocumentType
{
    ID_CARD = 'kyc.personal_details.fields.segmented_control.options.id',
    PASSPORT = 'kyc.personal_details.fields.segmented_control.options.passport',
}

const PLACEHOLDER_DATE_OF_ISSUE = new Date(2015, 4, 18);
const DATE_OF_ISSUE_MIN_DATE = new Date(1950, 0, 1);
const DATE_OF_ISSUE_MAX_DATE = new Date();



function validateFullNameValue(value: string, translate: (key: string) => string): string | null
{
    const trimmed = value.trim();

    if (trimmed.length === 0) { return null; }
    if (trimmed.length < 2) { return translate('auth.errors.invalid_full_name.too_short.description'); }
    if (trimmed.length > 100) { return translate('auth.errors.invalid_full_name.too_long.description'); }
    if (!/^\p{L}+(?:[ '-]\p{L}+)*$/u.test(trimmed)) { return translate('auth.errors.invalid_full_name.invalid_format.description'); }
    return null;
}

function validateIdCardNumber(value: string, translate: (key: string) => string): string | null
{
    const trimmed = value.trim();
    if (trimmed.length === 0) { return null; }

    if (!/^\d{9}$/.test(trimmed)) { return translate('kyc.personal_details.errors.number.id_card'); }
    return null;
}

function validatePassportNumber(value: string, translate: (key: string) => string): string | null
{
    const trimmed = value.trim();
    if (trimmed.length === 0) { return null; }

    const normalized = trimmed.toUpperCase().replace(/\s+/g, ' ');

    if (!/^[АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ]{2}\s?\d{6}$/.test(normalized)) { return translate('kyc.personal_details.errors.number.passport'); }
    return null;
}

function validateDateOfIssueValue(value: Date | null, translate: (key: string) => string): string | null
{
    if (!value) { return null; }

    if (value < DATE_OF_ISSUE_MIN_DATE) { return translate('kyc.personal_details.errors.date_of_issue.too_old'); }
    if (value > DATE_OF_ISSUE_MAX_DATE) { return translate('kyc.personal_details.errors.date_of_issue.in_future'); }
    return null;
}

function validateIdCardIssuingAuthority(value: string, translate: (key: string) => string): string | null
{
    const trimmed = value.trim();
    if (trimmed.length === 0) { return null; }

    if (!/^\d{4}$/.test(trimmed)) { return translate('kyc.personal_details.errors.issuing_authority.id_card'); }
    return null;
}

function validatePassportIssuingAuthority(value: string, translate: (key: string) => string): string | null
{
    const trimmed = value.trim();
    if (trimmed.length === 0) { return null; }

    if (trimmed.length < 2) { return translate('kyc.personal_details.errors.issuing_authority.passport.too_short'); }
    if (trimmed.length > 200) { return translate('kyc.personal_details.errors.issuing_authority.passport.too_long'); }

    if (!/^[\p{L}\d\s'\-\.№(),/]+$/u.test(trimmed)) { return translate('kyc.personal_details.errors.issuing_authority.passport.invalid_format'); }
    if (!/\p{L}/u.test(trimmed)) { return translate('kyc.personal_details.errors.issuing_authority.passport.invalid_format'); }

    return null;
}



const createStyles = (theme: AppTheme) =>
(
    {
        innerMain:
        {
            height: '100%',

            gap: theme.spacing.xxl
        },

        headerIcon:
        {
            width: theme.iconSizes.md,
            height: theme.iconSizes.md,

            color: theme.colors.action.primary
        },
        headerView:
        {
            gap: theme.spacing.sm
        },
        headerStepCount:
        {
            color: theme.colors.action.primary,

            ...theme.typography.secondaryLabel
        },
        headerTitle:
        {
            color: theme.colors.neutral.primary,

            ...theme.typography.h2
        },
        headerDescription:
        {
            color: theme.colors.neutral.secondary,

            ...theme.typography.bodySmall
        },

        fields:
        {
            gap: theme.spacing.lg
        },
        fieldDescription:
        {
            color: theme.colors.neutral.secondary,

            ...theme.typography.secondaryLabel
        },
    }
);



function PersonalDetailsScreen()
{
    const { translate } = useTranslation();
    const { formatDate } = useFormatters();
    const { draft, isLoaded: draftLoaded } = useSignUpDraft();

    const action = useAction();
    const auth = useAuth();
    const kyc = useKyc();

    const styles = useThemedStyles(createStyles);

    const [fullName, setFullName] = useState('');
    const [taxNumber, setTaxNumber] = useState('');

    const [documentType, setDocumentType] = useState<DocumentType>(DocumentType.ID_CARD);
    const [documentNumber, setDocumentNumber] = useState('');
    const [dateOfIssue, setDateOfIssue] = useState<Date | null>(null);
    const [issuingAuthority, setIssuingAuthority] = useState('');

    const idCardLabel = translate(DocumentType.ID_CARD);
    const passportLabel = translate(DocumentType.PASSPORT);

    const [showDatePicker, setShowDatePicker] = useState(false);



    const [hydrated, setHydrated] = useState(false);
    if (draftLoaded && !hydrated)
    {
        setHydrated(true);
        if (draft.fullName) { setFullName(draft.fullName); }
        if (draft.taxNumber) { setTaxNumber(draft.taxNumber); }
    }



    const handleDocumentTypeChange = useCallback
    (
        (selectedLabel: string) =>
        {
            const newDocumentType =
                selectedLabel === idCardLabel ? DocumentType.ID_CARD : DocumentType.PASSPORT;

            if (documentType !== newDocumentType)
            {
                setDocumentType(newDocumentType);
                setDocumentNumber('');
                setDateOfIssue(null);
                setIssuingAuthority('');
            }
        },
        [documentType, idCardLabel]
    );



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
                title: translate('kyc.personal_details.fields.full_name.label'),
                message,
            };
        },
        [translate]
    );

    const validateDocumentNumber = useCallback
    (
        (value: string): string | null =>
        {
            if (documentType === DocumentType.ID_CARD) { return validateIdCardNumber(value, translate); }
            return validatePassportNumber(value, translate);
        },
        [documentType, translate]
    );
    const validateDocumentNumberBlur = useCallback
    (
        (value: string): FieldBlurToast | null =>
        {
            if (value.trim().length === 0) { return null; }

            const message = validateDocumentNumber(value);
            if (!message) { return null; }

            return {
                type: 'error',
                title:
                    documentType === DocumentType.ID_CARD
                        ? translate('kyc.personal_details.fields.id_card_number.label')
                        : translate('kyc.personal_details.fields.passport_number.label'),
                message,
            };
        },
        [documentType, validateDocumentNumber, translate]
    );

    const validateDateOfIssue = useCallback
    (
        (_value: string): string | null => validateDateOfIssueValue(dateOfIssue, translate),
        [dateOfIssue, translate]
    );
    const validateDateOfIssueBlur = useCallback
    (
        (_value: string): FieldBlurToast | null =>
        {
            if (!dateOfIssue) { return null; }

            const message = validateDateOfIssueValue(dateOfIssue, translate);
            if (!message) { return null; }

            return {
                type: 'error',
                title: translate('kyc.personal_details.fields.date_of_issue.label'),
                message,
            };
        },
        [dateOfIssue, translate]
    );

    const validateIssuingAuthority = useCallback
    (
        (value: string): string | null =>
        {
            if (documentType === DocumentType.ID_CARD) { return validateIdCardIssuingAuthority(value, translate); }
            return validatePassportIssuingAuthority(value, translate);
        },
        [documentType, translate]
    );
    const validateIssuingAuthorityBlur = useCallback
    (
        (value: string): FieldBlurToast | null =>
        {
            if (value.trim().length === 0) { return null; }

            const message = validateIssuingAuthority(value);
            if (!message) { return null; }

            return {
                type: 'error',
                title: translate('kyc.personal_details.fields.issuing_authority.label'),
                message,
            };
        },
        [validateIssuingAuthority, translate]
    );



    const isFormValid =
        fullName.trim().length > 0 && !validateFullNameValue(fullName, translate)
        && taxNumber.trim().length > 0 && isValidTax(taxNumber)
        && documentNumber.trim().length > 0 && !validateDocumentNumber(documentNumber)
        && dateOfIssue !== null && !validateDateOfIssueValue(dateOfIssue, translate)
        && issuingAuthority.trim().length > 0 && !validateIssuingAuthority(issuingAuthority);

    const handleContinue = useCallback
    (
        () =>
        {
            if (!auth.user) { return; }
            if (!dateOfIssue || !isFormValid) { return; }

            void action.run
            (
                async () =>
                {
                    await kycApi.savePersonalDetails
                    (
                        auth.request,
                        {
                            fullName: fullName.trim(),
                            taxNumber: taxNumber.trim(),
                            documentType: documentType === DocumentType.ID_CARD ? 'id_card' : 'passport',
                            documentNumber: documentNumber.trim(),
                            dateOfIssue: dateOfIssue.toISOString().slice(0, 10),
                            issuingAuthority: issuingAuthority.trim(),
                        }
                    );

                    router.replace('/kyc/didit');
                }
            );
        },
        [action, auth.user, auth.request, dateOfIssue, documentNumber, documentType, fullName, isFormValid, issuingAuthority, taxNumber]
    );



    const isKycErrorStatus = (status: string | undefined): boolean => status === 'Rejected' || status === 'NeedsResubmission' || status === 'Expired';
    if (!auth.user) { return <Redirect href="/auth/log-in"/>; }
    if (isKycErrorStatus(kyc.status?.status)) { return <Redirect href='/kyc/status'/>; }



    const documentLabel = translate
    (
        documentType === DocumentType.ID_CARD
            ? 'kyc.personal_details.fields.id_card_number.label'
            : 'kyc.personal_details.fields.passport_number.label'
    );

    const documentPlaceholder = translate
    (
        documentType === DocumentType.ID_CARD
            ? 'kyc.personal_details.fields.id_card_number.placeholder'
            : 'kyc.personal_details.fields.passport_number.placeholder'
    );

    const formattedDateOfIssue = dateOfIssue
        ? formatDate(dateOfIssue, { day: 'numeric', month: 'short', year: 'numeric' })
        : '';

    const issuingAuthorityPlaceholder = translate
    (
        documentType === DocumentType.ID_CARD
            ? 'kyc.personal_details.fields.issuing_authority.placeholder.id'
            : 'kyc.personal_details.fields.issuing_authority.placeholder.passport'
    );



    return (
        <Page title="personal_details">
            <View style={styles.innerMain}>
                <HeaderWithBack
                    textForBackButton={translate('kyc.personal_details.header.backButton')}

                    iconVisible
                    Icon={ShieldTickIcon}
                    iconStyles={styles.headerIcon}

                    onBackPress={() => router.replace('/auth/sign-up')}
                />

                <ProgressBar countOfSteps={3} currentStep={1}/>

                <View style={styles.headerView}>
                    <Text style={styles.headerStepCount}>{translate('kyc.personal_details.header.step').toUpperCase()}</Text>
                    <Text style={styles.headerTitle}>{translate('kyc.personal_details.title')}</Text>
                    <Text style={styles.headerDescription}>{translate('kyc.personal_details.header.description')}</Text>
                </View>

                <View style={styles.fields}>
                    <Field
                        label={translate('kyc.personal_details.fields.full_name.label')}
                        value={fullName}
                        placeholder={translate('kyc.personal_details.fields.full_name.placeholder')}

                        Icon={UserRoundIcon}

                        validate={validateFullName}
                        validateBlur={validateFullNameBlur}
                        onChangeText={setFullName}
                    />

                    <TaxField
                        label={translate('kyc.personal_details.fields.tax_number.label')}
                        value={taxNumber}
                        placeholder={translate('kyc.personal_details.fields.tax_number.placeholder')}

                        onChangeText={setTaxNumber}
                    />
                    <Text style={styles.fieldDescription}>{translate('kyc.personal_details.fields.tax_number.description')}</Text>

                    <SegmentedControl options={[idCardLabel, passportLabel]} value={translate(documentType)} onChange={handleDocumentTypeChange}/>

                    <Field
                        key={documentType}

                        label={documentLabel}
                        value={documentNumber}
                        placeholder={documentPlaceholder}

                        validate={validateDocumentNumber}
                        validateBlur={validateDocumentNumberBlur}

                        onChangeText={setDocumentNumber}
                    />

                    <Field
                        label={translate('kyc.personal_details.fields.date_of_issue.label')}
                        value={formattedDateOfIssue}
                        placeholder={formatDate(PLACEHOLDER_DATE_OF_ISSUE, { day: 'numeric', month: 'short', year: 'numeric' })}

                        Icon={CalendarIcon}

                        validate={validateDateOfIssue}
                        validateBlur={validateDateOfIssueBlur}
                        onPress={() => setShowDatePicker(true)}
                    />

                    <DateTimePickerModal
                        isOpen={showDatePicker}

                        value={dateOfIssue || PLACEHOLDER_DATE_OF_ISSUE}
                        minimumDate={DATE_OF_ISSUE_MIN_DATE}
                        maximumDate={DATE_OF_ISSUE_MAX_DATE}

                        title={translate('kyc.personal_details.fields.date_of_issue.label')}

                        onChange={setDateOfIssue}
                        onClose={() => setShowDatePicker(false)}
                    />

                    <Field
                        key={`issuing_authority.${documentType}`}

                        label={translate('kyc.personal_details.fields.issuing_authority.label')}
                        value={issuingAuthority}
                        placeholder={issuingAuthorityPlaceholder}

                        validate={validateIssuingAuthority}
                        validateBlur={validateIssuingAuthorityBlur}

                        onChangeText={setIssuingAuthority}
                    />
                </View>

                <BadgeMessage translation_root="kyc.personal_details" Icon={LockIcon}/>

                <Button
                    title={translate('common.continue')}

                    icon

                    disabled={!isFormValid || action.busy}

                    onPress={handleContinue}
                />

                {action.busy && <Loader overlay/>}
            </View>
        </Page>
    );
}



export { PersonalDetailsScreen };