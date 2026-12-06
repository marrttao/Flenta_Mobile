import { useState } from 'react';

import { Link, router } from 'expo-router';

import { Button, Field, Message, Page, styles, useAction } from '../../../components/ui';

import { useAuth } from '../providers/AuthProvider';



function LogInScreen()
{
	const auth = useAuth();
	const action = useAction();

	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');



	return (
		<Page title="Вхід у Flenta">
			<Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email"/>
			<Field label="Пароль" value={password} onChangeText={setPassword} secureTextEntry autoComplete="current-password"/>

			<Message error={action.error || auth.error}/>

			<Button
				title="Увійти"
				disabled={action.busy || !email.trim() || !password}
				onPress={() => void action.run(async () =>
				{
					await auth.login(email, password);
					setPassword('');
					router.replace('/');
				})}
			/>

			{ auth.error ? <Button title="Повторити відновлення сесії" secondary onPress={() => void auth.retryRestore()}/> : null }

			<Link href="/auth/sign-up" style={styles.text}>Створити обліковий запис</Link>
			<Link href="/auth/forgot-password" style={styles.text}>Забув пароль</Link>
		</Page>
	);
}



export { LogInScreen };