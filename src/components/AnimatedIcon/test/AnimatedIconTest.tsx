import { useState } from 'react';

import { Text } from 'react-native';
import { Page } from '@/components/ui/components/Page';
import { Panel } from '@/components/ui/components/Panel';
import { AnimatedIcon } from '../components/AnimatedIcon';

import ChevronIcon from '@/assets/icons/chevron.svg';
import HelpCircleIcon from '@/assets/icons/help-circle.svg';



function AnimatedIconTest()
{
	const [lastAction, setLastAction] = useState<string>('-');
	const [count, setCount] = useState(0);

	return (
		<Page title="AnimatedIcon Test">
			<Panel>
				<Text>Last action: {lastAction}</Text>
				<Text>Press count: {count}</Text>

				<Text>Icon only</Text>
				<AnimatedIcon onPress={() => { setLastAction('chevron'); setCount((value) => value + 1); }}>
					<ChevronIcon width={20} height={20} color="#000"/>
				</AnimatedIcon>

				<Text>With style (padding)</Text>
				<AnimatedIcon style={{ padding: 12 }} onPress={() => { setLastAction('help'); setCount((value) => value + 1); }}>
					<HelpCircleIcon width={20} height={20} color="#000"/>
				</AnimatedIcon>

				<Text>No handler (visual hover only)</Text>
				<AnimatedIcon>
					<ChevronIcon width={20} height={20} color="#000"/>
				</AnimatedIcon>

				<Text>Custom hitSlop</Text>
				<AnimatedIcon hitSlop={24} onPress={() => setLastAction('wide-hit')}>
					<HelpCircleIcon width={20} height={20} color="#000"/>
				</AnimatedIcon>

				<Text>Row of icons</Text>
				<AnimatedIcon style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }} onPress={() => setLastAction('row')}>
					<ChevronIcon width={16} height={16} color="#000"/>
					<Text>Back</Text>
				</AnimatedIcon>
			</Panel>
		</Page>
	);
}



export { AnimatedIconTest };