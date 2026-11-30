import { Page } from '../../Page/components/Page';
import { Panel } from '../../Panel/components/Panel';
import { Message } from '../components/Message';



function MessageTest()
{
	return (
		<Page title="Message Test">
			<Panel>
				<Message error="This is an error message."/>
				<Message text="This is a success message."/>
				<Message error="Both at once." text="And a success."/>
				
				<Message/>
			</Panel>
		</Page>
	);
}



export { MessageTest };