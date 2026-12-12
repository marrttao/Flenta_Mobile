import type { TextInputProps } from 'react-native';

import { useCallback } from 'react';
import { useTranslation } from '@/features/localization';

import { Field } from './Field';

import BadgeCheckIcon from '@/assets/icons/badge-check.svg';



const TAX_REGEX = /^\d{10}$/;
const TAX_WEIGHTS = [-1, 5, 7, 9, 4, 6, 10, 5, 7] as const;



function normalizeTax(value: string): string { return value.replace(/[\s\-]/g, ''); }
function isValidTax(value: string): boolean
{
    const normalized = normalizeTax(value);
    if (!TAX_REGEX.test(normalized)) { return false; }

    let sum = 0;
    for (let i = 0; i < 9; i++) { sum += Number(normalized[i]) * TAX_WEIGHTS[i]; }

    const checksum = ((((sum % 11) + 11) % 11)) % 10;
    return checksum === Number(normalized[9]);
}



type TaxFieldProps =
    Omit<TextInputProps, 'keyboardType' | 'autoComplete' | 'textContentType' | 'autoCapitalize' | 'onPress'>
    &
    {
        label: string;
    };



function TaxField({ label, value, ...props }: TaxFieldProps)
{
    const { translate } = useTranslation();

    const validate = useCallback
    (
        (value: string) =>
        {
            const trimmed = value.trim();
            if (!trimmed) { return null; }

            return isValidTax(trimmed) ? null : translate('auth.errors.invalid_tax.description');
        },
        [translate]
    );

    const validateBlur = useCallback
    (
        (value: string) =>
        {
            const trimmed = value.trim();
            if (!trimmed || isValidTax(trimmed)) { return null; }

            return {
                title: translate('auth.errors.invalid_tax.title'),
                message: translate('auth.errors.invalid_tax.description'),
            };
        },
        [translate]
    );

    return (
        <Field
            label={label}
            value={value}
            placeholder="1234567890"

            Icon={BadgeCheckIcon}

            validate={validate}
            validateBlur={validateBlur}

            keyboardType="number-pad"
            autoComplete="off"
            autoCapitalize="none"
            textContentType="none"
            maxLength={10}

            {...props}
        />
    );
}



export type { TaxFieldProps };

export { normalizeTax, isValidTax };

export { TaxField };