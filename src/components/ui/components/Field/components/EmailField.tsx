import type { TextInputProps } from 'react-native';

import { useCallback } from 'react';
import { useTranslation } from '@/features/localization';

import { Field } from './Field';

import EmailIcon from '@/assets/icons/mail.svg';



const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;



function normalizeEmail(value: string): string { return value.trim().toLowerCase(); }
function isValidEmail(value: string): boolean { return EMAIL_REGEX.test(normalizeEmail(value)); }



type EmailFieldProps =
    Omit<TextInputProps, 'keyboardType' | 'autoComplete' | 'textContentType' | 'autoCapitalize' | 'onPress'>
    &
    {
        label: string;
    };



function EmailField({ label, value, ...props }: EmailFieldProps)
{
    const { translate } = useTranslation();

    const validate = useCallback
    (
        (value: string) =>
        {
            const trimmed = value.trim();
            if (!trimmed) { return null; }

            return isValidEmail(trimmed) ? null : translate('auth.errors.invalid_email.description');
        },
        [translate]
    );

    const validateBlur = useCallback
    (
        (value: string) =>
        {
            const trimmed = value.trim();
            if (!trimmed || isValidEmail(trimmed)) { return null; }

            return {
                title: translate('auth.errors.invalid_email.title'),
                message: translate('auth.errors.invalid_email.description'),
            };
        },
        [translate]
    );

    return (
        <Field
            label={label}
            value={value}
            placeholder="you@example.com"

            Icon={EmailIcon}

            validate={validate}
            validateBlur={validateBlur}

            keyboardType="email-address"
            autoComplete="email"
            autoCapitalize="none"
            textContentType="emailAddress"

            {...props}
        />
    );
}



export type { EmailFieldProps };

export { normalizeEmail, isValidEmail }

export { EmailField };