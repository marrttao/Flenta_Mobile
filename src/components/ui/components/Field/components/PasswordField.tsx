import type { TextInputProps } from 'react-native';

import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from '@/features/localization';

import { Field } from './Field';

import EyeIcon from '@/assets/icons/eye.svg';
import EyeOffIcon from '@/assets/icons/eye-off.svg';



const MIN_PASSWORD_LENGTH = 12;
const MAX_PASSWORD_LENGTH = 128;



type PasswordFieldProps =
    Omit<TextInputProps, 'secureTextEntry' | 'autoComplete' | 'textContentType' | 'autoCapitalize' | 'autoCorrect' | 'clearTextOnFocus' | 'onPress'>
    &
    {
        label: string;
        
        onClose?: () => void;
    };



function PasswordField({ label, value, ...props }: PasswordFieldProps)
{
    const { translate } = useTranslation();

    const [hidePassword, setHidePassword] = useState(true);

    const validate = useCallback
    (
        (value: string) =>
        {
            if (!value) { return null; }
            
            if (value.length < MIN_PASSWORD_LENGTH) { return translate('auth.errors.invalid_password.too_short.description') }
            if (value.length > MAX_PASSWORD_LENGTH) { return translate('auth.errors.invalid_password.too_long.description') }
            
            return null;
        },
        [translate]
    );

    const validateBlur = useCallback
    (
        (value: string) =>
        {
            if (!value) { return null; }
            if (value.length < MIN_PASSWORD_LENGTH)
            {
                return {
                    title: translate('auth.errors.invalid_password.too_short.title'),
                    message: translate('auth.errors.invalid_password.too_short.description'),
                };
            }
            if (value.length > MAX_PASSWORD_LENGTH)
            {
                return {
                    title: translate('auth.errors.invalid_password.too_long.title'),
                    message: translate('auth.errors.invalid_password.too_long.description'),
                };
            }
            return null;
        },
        [translate]
    );

    const action = useMemo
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

    return (
        <Field
            label={label}
            value={value}
            placeholder="••••••••••••"

            Action={action}
            secureTextEntry={hidePassword}

            validate={validate}
            validateBlur={validateBlur}

            autoComplete="current-password"
            textContentType="password"
            autoCapitalize="none"
            autoCorrect={false}
            clearTextOnFocus={false}

            {...props}
        />
    );
}



export type { PasswordFieldProps };

export { PasswordField, MIN_PASSWORD_LENGTH, MAX_PASSWORD_LENGTH };