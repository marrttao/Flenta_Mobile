import { Text } from 'react-native';
import { Page } from '../../Page/components/Page';
import { Panel } from '../components/Panel';



function PanelTest()
{
	return (
		<Page title="Panel Test">
			<Panel>
				<Text>Default Panel - themed card surface.</Text>
				<Text>Uses neutral.base background, neutral.divider border, radii.xl.</Text>
			</Panel>
            
			<Panel>
				<Text>Second Panel - string children auto-wrapped.</Text>
			</Panel>
		</Page>
	);
}



export { PanelTest };