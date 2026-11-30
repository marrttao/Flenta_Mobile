import { useState } from 'react';

import { Text } from 'react-native';
import { Page } from '../../Page/components/Page';
import { Panel } from '../../Panel/components/Panel';
import { Button } from '../components/Button';



function ButtonTest()
{
	const [count, setCount] = useState(0);

	return (
		<Page title="Button Test">
			<Panel>
				<Text>Taps: {count}</Text>
				
				<Button title="Primary" onPress={() => setCount((value) => value + 1)}/>
				<Button title="Secondary" secondary onPress={() => setCount((value) => value + 1)}/>
				<Button title="Disabled" disabled onPress={() => setCount((value) => value + 1)}/>
			</Panel>
		</Page>
	);
}



export { ButtonTest };