import { useState } from 'react';

import { Text } from 'react-native';
import { Page } from '../../Page/components/Page';
import { Panel } from '../../Panel/components/Panel';
import { Field } from '../components/Field';



function FieldTest()
{
	const [name, setName] = useState('');
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');

	return (
		<Page title="Field Test">
			<Panel>
				<Field label="Name" value={name} onChangeText={setName} placeholder="Your name"/>
				<Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="you@example.com"/>
				<Field label="Password" value={password} onChangeText={setPassword} secureTextEntry placeholder="********"/>

				<Text>Typed: name={name} email={email} passwordLen={password.length}</Text>
			</Panel>
		</Page>
	);
}



export { FieldTest };