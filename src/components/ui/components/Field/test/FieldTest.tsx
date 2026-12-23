import { useState } from 'react';

import { Text, View } from 'react-native';
import { Page } from '../../Page/components/Page';
import { Panel } from '../../Panel/components/Panel';
import { Field } from '../components/Field';

import { useFormatters } from '@/features/localization';

import PhoneIcon from '@/assets/icons/phone.svg';
import EyeIcon from '@/assets/icons/eye.svg';
import EyeOffIcon from '@/assets/icons/eye-off.svg';



const MIN_PASSWORD_LENGTH = 12;
const MAX_PASSWORD_LENGTH = 128;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?\d{10,15}$/;

function normalizePhone(value: string): string { return value.replace(/[\s\-().]/g, ''); }

const validateShortError = (value: string) => value ? 'Short error.' : null;
const validateLongError  = (value: string) => value ? 'This is a very long error message that will wrap onto multiple lines. It tests the layout animation and how the text fits inside the Message component under the Field.' : null;



function FieldTest()
{
    const [name, setName]       = useState('');
    const [email, setEmail]     = useState('');
    const [password, setPassword] = useState('');
    const [phone, setPhone]     = useState('');
    const [search, setSearch]   = useState('');
    const [messageTest, setMessageTest] = useState('');

    const [hidePassword, setHidePassword] = useState(true);

    const eyeAction =
    {
        icon: hidePassword ? EyeOffIcon : EyeIcon,
        onPress: () => setHidePassword(value => !value),
    };

    const validateEmail = (value: string) => !value ? null : EMAIL_REGEX.test(value) ? null : 'Invalid email';
    const validateEmailBlur = (value: string) => EMAIL_REGEX.test(value) ? null : { title: 'Invalid email', message: 'Please enter a valid email address' };

    const validatePassword = (value: string) => !value ? null : value.length < MIN_PASSWORD_LENGTH ? `Password must be at least ${MIN_PASSWORD_LENGTH} characters` : null;
    const validatePasswordBlur = (value: string) =>
    {
        if (value.length < MIN_PASSWORD_LENGTH)  { return { title: 'Password too short', message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters` }; }
        if (value.length > MAX_PASSWORD_LENGTH)  { return { title: 'Password too long',  message: `Password must be at most ${MAX_PASSWORD_LENGTH} characters` }; }
        
		return null;
    };

    const validatePhone = (value: string) => !value ? null : PHONE_REGEX.test(normalizePhone(value)) ? null : 'Invalid phone number';
    const validatePhoneBlur = (value: string) => PHONE_REGEX.test(normalizePhone(value)) ? null : { title: 'Invalid phone', message: 'Please enter a valid phone number' };

    return (
        <Page title="Field Test">
            <Panel>
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>Message Animation</Text>

                <Field label="Type to see short error (Type & Delete)" value={messageTest} placeholder="Type anything here..." onChangeText={setMessageTest} validate={validateShortError}/>
                <Field label="Type to see long error (Multi-line layout test)" value={messageTest} placeholder="Type anything here..." onChangeText={setMessageTest} validate={validateLongError}/>

                <View style={{ height: 32 }}/>

                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>Standard</Text>

                <Field label="Name" value={name} onChangeText={setName} placeholder="Your name"/>

                <Field
                    label="Email — icon left + validate" value={email} placeholder="you@example.com"
                    Icon={PhoneIcon} iconPosition="left"
                    onChangeText={setEmail}
                    validate={validateEmail} validateBlur={validateEmailBlur}
                />

                <Field
                    label="Email — icon right + validate" value={email} placeholder="you@example.com"
                    Icon={PhoneIcon} iconPosition="right"
                    onChangeText={setEmail}
                    validate={validateEmail} validateBlur={validateEmailBlur}
                />

                <Field
                    label="Password — action right + validate" value={password} actionPosition="right"
                    Action={eyeAction} secureTextEntry={hidePassword}
                    onChangeText={setPassword}
                    validate={validatePassword} validateBlur={validatePasswordBlur}
                />

                <Field
                    label="Password — action left + validate" value={password} actionPosition="left"
                    secureTextEntry={hidePassword}
                    Action={eyeAction}
                    onChangeText={setPassword}
                    validate={validatePassword} validateBlur={validatePasswordBlur}
                />

                <Field
                    label="Password — icon left + action right + validate" value={password}
                    Icon={PhoneIcon} iconPosition="left"
                    Action={eyeAction} actionPosition="right"
                    secureTextEntry={hidePassword}
                    onChangeText={setPassword}
                    validate={validatePassword} validateBlur={validatePasswordBlur}
                />

                <Field
                    label="Phone + validate" value={phone}
                    Icon={PhoneIcon} iconPosition="left"
                    onChangeText={setPhone}
                    validate={validatePhone} validateBlur={validatePhoneBlur}
                    keyboardType="phone-pad"
                />

                <Field
                    label="Both left (no validation)" value={search}
                    Icon={PhoneIcon} iconPosition="left"
                    Action={{ icon: EyeOffIcon, onPress: () => {} }} actionPosition="left"
                    onChangeText={setSearch}
                />

                <Field
                    label="Both right (no validation)" value={search}
                    Icon={PhoneIcon} iconPosition="right"
                    Action={{ icon: EyeOffIcon, onPress: () => {} }} actionPosition="right"
                    onChangeText={setSearch}
                />

                <Field
                    label="Icon right + action left (no validation)" value={search}
                    Icon={PhoneIcon} iconPosition="right"
                    Action={{ icon: EyeOffIcon, onPress: () => {} }} actionPosition="left"
                    onChangeText={setSearch}
                />

                <Text style={{ marginTop: 16 }}>
                    name={name} email={email} passwordLen={password.length} phone={phone} search={search}
                </Text>
            </Panel>
        </Page>
    );
}

export { FieldTest };