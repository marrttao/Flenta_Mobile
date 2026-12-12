import { useState } from 'react';
import { useTheme } from '@/features/theme';

import { Text } from 'react-native';
import { Button, Page, Panel } from '../../../index';
import { BasicModal } from '../components/BasicModal';



function BasicModalTest()
{
	const { theme } = useTheme();

	const [isOpen, setIsOpen] = useState(false);
	const [closeOnBackdropClick, setCloseOnBackdropClick] = useState(true);

	return (
		<Page title="Basic Modal Test">
			<Panel>
				<Text>Open</Text>
				<Button title="Open Modal" onPress={() => setIsOpen(true)}/>
			</Panel>

			<Panel>
				<Text>closeOnBackdropClick</Text>
				<Button title={closeOnBackdropClick ? 'Enabled (tap to disable)' : 'Disabled (tap to enable)'} secondary onPress={() => setCloseOnBackdropClick((value) => !value)}/>
			</Panel>

			<BasicModal isOpen={isOpen} title="Basic Modal Test" closeOnBackdropClick={closeOnBackdropClick} onClose={() => setIsOpen(false)}>
				<Text style={[{color: theme.colors.neutral.secondary, ...theme.typography.bodySmall}]}>closeOnBackdropClick: {closeOnBackdropClick ? 'on' : 'off'}</Text>
			</BasicModal>
		</Page>
	);
}



export { BasicModalTest };