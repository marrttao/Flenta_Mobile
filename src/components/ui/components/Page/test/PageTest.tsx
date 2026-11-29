import { Text } from 'react-native';
import { Page } from '../components/Page';
import { Panel } from '../../Panel/components/Panel';



function PageTest()
{
	return (
		<Page title="Page Test">
			<Panel>
				<Text>String children are auto-wrapped into themed Text.</Text>
				<Text>This Page uses SafeAreaView + KeyboardAvoidingView + ScrollView.</Text>
				<Text>Padding, gap and title follow theme tokens.</Text>
			</Panel>
		</Page>
	);
}



export { PageTest };