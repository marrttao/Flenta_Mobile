import type { TextInputProps } from 'react-native';

import { useCallback } from 'react';
import { useTranslation } from '@/features/localization';

import { Field } from './Field';

import PhoneIcon from '@/assets/icons/phone.svg';



const PHONE_REGEX = /^\+?\d{10,15}$/;



function normalizePhone(value: string): string { return value.replace(/[\s\-().]/g, ''); }
function isValidPhone(value: string): boolean { return PHONE_REGEX.test(normalizePhone(value)); }



type PhoneFieldProps =
    Omit<TextInputProps, 'keyboardType' | 'autoComplete' | 'textContentType' | 'autoCapitalize' | 'onPress'>
    &
    {
        label: string;
    };



function PhoneField({ label, value, ...props }: PhoneFieldProps)
{
    const { translate } = useTranslation();

    const validate = useCallback
    (
        (value: string) =>
        {
            const trimmed = value.trim();
            if (!trimmed) { return null; }

            return isValidPhone(trimmed) ? null : translate('auth.errors.invalid_phone.description');
        },
        [translate]
    );

    const validateBlur = useCallback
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

    return (
        <Field
            label={label}
            value={value}
            placeholder="+380 67 123 45 67"

            Icon={PhoneIcon}

            validate={validate}
            validateBlur={validateBlur}

            keyboardType="phone-pad"
            autoComplete="tel"
            autoCapitalize="none"
            textContentType="telephoneNumber"

            {...props}
        />
    );
}



export type { PhoneFieldProps };

export { normalizePhone, isValidPhone };

export { PhoneField };