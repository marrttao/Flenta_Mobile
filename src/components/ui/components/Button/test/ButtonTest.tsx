import { useState } from 'react';

import { Text } from 'react-native';
import { Page } from '../../Page/components/Page';
import { Panel } from '../../Panel/components/Panel';
import { Button } from '../components/Button';



function ButtonTest()
{
	const [count, setCount] = useState(0);

	const increment = () => setCount((value) => value + 1);

	return (
		<Page title="Button Test">
			<Panel>
				<Text>Taps: {count}</Text>

				<Button title="Primary" onPress={increment}/>
				<Button title="Secondary" secondary onPress={increment}/>

				<Button title="Primary Icon Right" icon onPress={increment}/>
				<Button title="Primary Icon Left" icon iconPosition="left" onPress={increment}/>
				<Button title="Secondary Icon Right" secondary icon onPress={increment}/>
				<Button title="Secondary Icon Left" secondary icon iconPosition="left" onPress={increment}/>

				<Button title="Disabled" disabled onPress={increment}/>
				<Button title="Disabled Secondary" secondary disabled onPress={increment}/>
				<Button title="Disabled Icon" icon disabled onPress={increment}/>
			</Panel>
		</Page>
	);
}



export { ButtonTest };