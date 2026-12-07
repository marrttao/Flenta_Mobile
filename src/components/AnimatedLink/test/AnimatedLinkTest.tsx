import { useState } from 'react';

import { Text } from 'react-native';
import { Page } from '@/components/ui/components/Page';
import { Panel } from '@/components/ui/components/Panel';
import { AnimatedLink } from '../components/AnimatedLink';



function AnimatedLinkTest()
{
	const [lastAction, setLastAction] = useState<string>('-');
	const [count, setCount] = useState(0);

	const press = (name: string) => () => { setLastAction(name); setCount((v) => v + 1); };

	return (
		<Page title="AnimatedLink Test">
			<Panel>
				<Text>Last action: {lastAction}</Text>
				<Text>Press count: {count}</Text>

				<Text>Default (no scaling)</Text>
				<AnimatedLink onPress={press('plain')}>
					<Text>Click me</Text>
				</AnimatedLink>

				<Text>With scaling</Text>
				<AnimatedLink isScaling onPress={press('scaling')}>
					<Text>Click me (scaling)</Text>
				</AnimatedLink>

				<Text>With style</Text>
				<AnimatedLink style={{ padding: 12, backgroundColor: '#eee', borderRadius: 8 }} onPress={press('styled')}>
					<Text>Styled link</Text>
				</AnimatedLink>
			</Panel>
		</Page>
	);
}

export { AnimatedLinkTest };