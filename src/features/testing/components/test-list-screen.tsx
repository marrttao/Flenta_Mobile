import { router } from 'expo-router';

import type { TypeOfTest } from '../registry';

import { getRegistry } from '../registry';

import { Text, View } from 'react-native';
import { Button, Page } from '@/components/ui';

import { styles } from '@/components/ui';



const UI_SUBFOLDER_TYPES: TypeOfTest[] =
[
	'home-ui',
	'other-ui',
	'default-ui',
	'animated-ui',
];



interface TestListSubcategory
{
    label: string;
    route: string;
}

interface TestListScreenProps
{
	type: TypeOfTest;
	subcategories?: TestListSubcategory[];
}



function capitalize(value: TypeOfTest): string { return value.charAt(0).toUpperCase() + value.slice(1);}
function getRoutePath(type: TypeOfTest): string
{
	switch (type)
	{
		case 'default-hooks-ui': return 'ui/default-ui/default-hooks-ui';
		case 'default-modals-ui': return 'ui/default-ui/default-modals-ui';
		case 'default-fields-ui': return 'ui/default-ui/default-fields-ui';
		case 'default-other-ui': return 'ui/default-ui/default-other-ui';
	}

    return UI_SUBFOLDER_TYPES.includes(type) ? `ui/${type}` : type;
}



function TestListScreen({ type, subcategories }: TestListScreenProps)
{
	const names = Object.keys(getRegistry(type));
	const routePath = getRoutePath(type);

	return (
		<Page title={`${capitalize(type)} Tests`}>
			<Button title="Home" secondary onPress={() => router.push('/')}/>
			<Button title="Back" secondary onPress={() => router.back()}/>

			{
				subcategories?.map
				(
					(subcategory) =>
					(
						<View key={subcategory.route} style={{ gap: 10 }}>
							<Button title={subcategory.label} onPress={() => router.push(subcategory.route as never)}/>
						</View>
					)
				)
			}
			
			{
				names.length === 0
				?
					<Text style={styles.muted}>No tests registered for this type</Text>
				:
					names.map
					(
						(name) =>
						(
							<View key={name} style={{ gap: 10 }}>
								<Button title={name} onPress={() => router.push(`/tests/${routePath}/${encodeURIComponent(name)}` as never)}/>
							</View>
						)
					)
			}
		</Page>
	);
}



export { TestListScreen };