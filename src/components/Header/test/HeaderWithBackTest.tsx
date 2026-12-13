import { useState } from 'react';

import { Text } from 'react-native';
import { Page } from '@/components/ui';
import { Panel } from '@/components/ui';
import { HeaderWithBack } from '../components/HeaderWithBack';



function HeaderWithBackTest()
{
	const [lastAction, setLastAction] = useState<string>('-');

	return (
		<Page title="HeaderWithBack Test">
			<Panel>
				<Text>Last action: {lastAction}</Text>

				<Text>Default</Text>
				<HeaderWithBack textForBackButton="Back"/>

				<Text>Custom back</Text>
				<HeaderWithBack textForBackButton="Back" onBackPress={() => setLastAction('back')} />

				<Text>With help</Text>
				<HeaderWithBack
					textForBackButton="Back"
					helpIconVisible
				
                    onBackPress={() => setLastAction('back')}
					onHelpPress={() => setLastAction('help')}
				/>

				<Text>With help, no handler</Text>

				<HeaderWithBack textForBackButton="Back" helpIconVisible onBackPress={() => setLastAction('back')}/>
			</Panel>
		</Page>
	);
}



export { HeaderWithBackTest };
