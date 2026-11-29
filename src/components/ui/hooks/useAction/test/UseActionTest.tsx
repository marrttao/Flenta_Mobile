import { useState } from 'react';
import { useAction } from '../hooks/useAction';

import { Text } from 'react-native';
import { Page } from '../../../components/Page/components/Page';
import { Panel } from '../../../components/Panel/components/Panel';
import { Button } from '../../../components/Button/components/Button';
import { Message } from '../../../components/Message/components/Message';



function UseActionTest()
{
	const action = useAction();
	const [counter, setCounter] = useState(0);

	const handleSuccess = () => void action.run
    (
        async () =>
        {
            await new Promise((resolve) => setTimeout(resolve, 500));
    
            setCounter((value) => value + 1);
            action.setMessage('Counter incremented.');
        }
    );

	const handleFailure = () => void action.run
    (
        async () =>
        {
            await new Promise((resolve) => setTimeout(resolve, 500));
            throw new Error('Симульована помилка');
        }
    );

	return (
		<Page title="useAction Test">
			<Panel>
				<Text>busy: {String(action.busy)}</Text>
				<Text>counter: {counter}</Text>

				<Message error={action.error} text={action.message}/>

				<Button title="Success" disabled={action.busy} onPress={handleSuccess}/>
				<Button title="Failure" secondary disabled={action.busy} onPress={handleFailure}/>
			</Panel>
		</Page>
	);
}



export { UseActionTest };