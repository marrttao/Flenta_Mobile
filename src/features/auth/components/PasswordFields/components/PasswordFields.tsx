import type { AppTheme } from '@/features/theme/types';

import { useState, useCallback, useMemo, useEffect } from 'react';
import { useTranslation } from '@/features/localization';
import { useTheme, useThemedStyles } from '@/features/theme';
import { useToast, PasswordField } from '@/components/ui';

import { Text, View } from 'react-native';
import { ProgressBar } from '@/components/ProgressBar';
import { RequirementRow } from './RequirementRow';



const createStyles = (theme: AppTheme) =>
(
    {
        fieldsView:
        {
            gap: theme.spacing.lg
        },

        strengthContainer:
        {
            gap: theme.spacing.md
        },

        progressBar:
        {
            marginTop: theme.spacing.lg,
        },
        strengthLabel:
        {
            ...theme.typography.inputLabel
        },
        
        requirementsList:
        {
            gap: theme.spacing.xs 
        }
    }
);



type PasswordFieldsProps =
{
    setPassword: (password_fields: string) => void;

    onValidationChange?: (isValid: boolean) => void;
};



function PasswordFields({ setPassword, onValidationChange }: PasswordFieldsProps)
{
    const styles = useThemedStyles(createStyles);

    const { translate } = useTranslation();
    const { showToast } = useToast();
    const { theme } = useTheme();

    const [password_fields, setLocalPassword] = useState('');
    const [confirmedPassword, setConfirmedPassword] = useState('');



    const hasMinLength = password_fields.length >= 12;
    const hasNumber = /\d/.test(password_fields);
    const hasSpecialChar = /[^A-Za-z0-9]/.test(password_fields);


    
    const passwordsMatch = password_fields.length > 0 && password_fields === confirmedPassword;

    const strengthScore = [hasMinLength, hasNumber, hasSpecialChar].filter(Boolean).length;

    const isPasswordValid = strengthScore === 3 && passwordsMatch;

    useEffect(() => { onValidationChange?.(isPasswordValid); }, [isPasswordValid, onValidationChange]);

    const strengthColor = useMemo
    (
        () =>
        {
            if (password_fields.length === 0) { return theme.colors.neutral.secondary; }
            if (strengthScore <= 1) { return theme.colors.feedback.color.error; }
            if (strengthScore === 2) { return theme.colors.feedback.color.warning; }
            return theme.colors.feedback.color.success;
        },
        [password_fields.length, strengthScore, theme.colors.feedback.color]
    );

    const strengthLabel = useMemo
    (
        () =>
        {
            if (password_fields.length === 0) { return translate('auth.components.password_fields.status_card.strength.empty_field'); } 
            if (strengthScore <= 1) { return translate('auth.components.password_fields.status_card.strength.weak'); }
            if (strengthScore === 3) { return translate('auth.components.password_fields.status_card.strength.medium'); }
            return translate('auth.components.password_fields.status_card.strength.strong');
        },
        [password_fields.length, strengthScore, translate]
    );



    const handlePasswordChange = useCallback
    (
        (text: string) =>
        {
            setLocalPassword(text);
            setPassword(text);
        },
        [setPassword]
    );

    const handleConfirmPasswordChange = useCallback
    (
        (text: string) =>
        {
            setConfirmedPassword(text);
        },
        []
    );

    const handleConfirmPasswordBlur = useCallback
    (
        () =>
        {
            if (!password_fields || !confirmedPassword) { return; }

            if (password_fields !== confirmedPassword)
            {
                showToast
                (
                    {
                        type: 'error',
                        title: translate('auth.errors.passwords_mismatch.title'),
                        message: translate('auth.errors.passwords_mismatch.description'),
                    }
                );
            }
        },
        [password_fields, confirmedPassword, translate, showToast]
    );



    return (
        <View>
            <View style={styles.fieldsView}>
                <PasswordField
                    label={translate('auth.components.password_fields.fields.password.label')}
                    value={password_fields}

                    onChangeText={handlePasswordChange}
                />            

                <PasswordField
                    label={translate('auth.components.password_fields.fields.confirm_password.label')}
                    value={confirmedPassword}
                    
                    onChangeText={handleConfirmPasswordChange}
                    onBlur={handleConfirmPasswordBlur}
                />
            </View>

            <View style={styles.strengthContainer}>
                <ProgressBar 
                    countOfSteps={3} 
                    currentStep={strengthScore} 
                    
                    activeColor={strengthColor}
                    style={styles.progressBar}
                />

                <Text style={[styles.strengthLabel, { color: strengthColor }]}>
                    {strengthLabel}
                </Text>

                <View style={styles.requirementsList}>
                    <RequirementRow
                        met={hasMinLength}
                        
                        text={translate('auth.components.password_fields.status_card.requirements.length')} 
                        
                        theme={theme}
                        styles={styles}
                    />
                    <RequirementRow
                        met={hasNumber}
                        
                        text={translate('auth.components.password_fields.status_card.requirements.number')}
                        
                        theme={theme}
                        styles={styles}
                    />
                    <RequirementRow
                        met={hasSpecialChar}
                        
                        text={translate('auth.components.password_fields.status_card.requirements.special')} 
                        
                        theme={theme}
                        styles={styles}
                    />
                    <RequirementRow
                        met={passwordsMatch}
                        
                        text={translate('auth.components.password_fields.status_card.requirements.match')} 

                        theme={theme}
                        styles={styles}
                    />
                </View>
            </View>
        </View>
    );
}



export { PasswordFields };