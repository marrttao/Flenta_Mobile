import { router } from 'expo-router';

import type { TypeOfTest } from '../registry';

import { getRegistry } from '../registry';

import { Text, View } from 'react-native';
import { Button, Page } from '@/components/ui';

import { styles } from '@/components/ui';



interface TestRouterScreenProps
{
	type: TypeOfTest;
	name: string;
}



function TestRouterScreen({ type, name }: TestRouterScreenProps)
{
	const registry = getRegistry(type);
	const Component = registry[name];

	if (!Component)
	{
		return (
			<Page title="Test Not Found">
				<Text style={styles.muted}>Test not found: {name}</Text>

				<Button title="Home" secondary onPress={() => router.push('/')}/>
				<Button title="Back" secondary onPress={() => router.back()}/>
			</Page>
		)
	}

	return <Component/>;
}



export { TestRouterScreen };