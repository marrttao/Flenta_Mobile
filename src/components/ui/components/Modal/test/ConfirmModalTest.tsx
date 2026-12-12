import type { ModalType } from '../components/ConfirmModal';

import { useState } from 'react';

import { Text } from 'react-native';
import { Button, Page, Panel, Loader, styles } from '@/components/ui';
import { ConfirmModal } from '../components/ConfirmModal';



const MODAL_TYPES: ModalType[] = ['success', 'error', 'info', 'warning'];



function ConfirmModalTest()
{
	const [isOpen, setIsOpen] = useState(false);
	const [loading, setLoading] = useState(false);
	const [type, setType] = useState<ModalType>('warning');

	const handleConfirm = () =>
	{
		setLoading(true);
		setTimeout(() => { setLoading(false); setIsOpen(false); }, 2000);
	};

	return (
		<Page title="Confirm Modal Test">
			<Panel>
				<Button title="Open Confirm Modal" onPress={() => setIsOpen(true)}/>
			</Panel>

			<Panel>
				<Text style={styles.heading}>Type</Text>
				{
					MODAL_TYPES.map((modalType) =>(<Button key={modalType} title={modalType} secondary={type !== modalType} onPress={() => setType(modalType)}/>))
				}
			</Panel>

			<ConfirmModal
				isOpen={isOpen}

				title="Block this card?"
				message="All card and wallet payments will be paused. You can unblock Visa •••• 4821 at any time."
				type={type}

				confirmText="Block card"
				cancelText="Cancel"

				loading={loading}

				onClose={() => setIsOpen(false)}
				onConfirm={handleConfirm}
			/>

			{loading && <Loader overlay size="large"/>}
		</Page>
	);
}



export { ConfirmModalTest };