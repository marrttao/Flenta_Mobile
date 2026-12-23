import { useState } from 'react';

import { useTranslation } from '../../localization';

import { ConfirmModal } from '../../../components/ui';



interface IdleTimeoutModalProps
{
	isOpen: boolean;
	secondsLeft: number;

	onStay: () => Promise<void>;
	onLogout: () => Promise<void>;
}



function IdleTimeoutModal({ isOpen, secondsLeft, onStay, onLogout }: IdleTimeoutModalProps)
{
	const { translate } = useTranslation();
	const [loading, setLoading] = useState(false);

	const runAction = async (action: () => Promise<void>) =>
	{
		setLoading(true);
		try
		{
			await action();
		}
		finally
		{
			setLoading(false);
		}
	};

	const message = translate('auth.idle.description').replace('{seconds}', String(secondsLeft));

	return (
		<ConfirmModal
			isOpen={isOpen}

			type="warning"
			title={translate('auth.idle.title')}
			message={message}

			confirmText={translate('auth.idle.stay')}
			cancelText={translate('auth.idle.logout')}

			loading={loading}

			onConfirm={() => void runAction(onStay)}
			onClose={() => void runAction(onLogout)}
		/>
	);
}



export type { IdleTimeoutModalProps };

export { IdleTimeoutModal };