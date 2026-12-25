import { useState } from 'react';
import type { AppTheme } from '../../theme/types';

import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Button, ConfirmModal, Loader, Message, Screen, useAction, useToast } from '../../../components/ui';

import { useTranslation } from '../../localization';
import { useThemedStyles } from '../../theme/hooks/useThemedStyles';

import { BankCard } from '../components/BankCard';
import { CardCaption } from '../components/CardCaption';
import { useCard } from '../hooks/useCard';
import { lastDigits } from '../utils/card';

const createStyles = (theme: AppTheme) =>
(
	{
		heading:
		{
			...theme.typography.h4,

			color: theme.colors.neutral.primary,
		},
		text:
		{
			...theme.typography.bodyText,

			color: theme.colors.neutral.secondary,
		},
		group:
		{
			gap: theme.spacing.sm,
		},
		buttons:
		{
			gap: theme.spacing.md,
		},
	}
);

function CardBlockedScreen()
{
	const { translate } = useTranslation();
	const { showToast } = useToast();

	const styles = useThemedStyles(createStyles);
	const action = useAction();

	const { card, display, pending, error, api } = useCard();
	const [confirmClose, setConfirmClose] = useState(false);

	const unblock = () => void action.run
	(
		async () =>
		{
			if (!card) { return; }

			await api.changeCard(card.id, 'unblock');

			showToast({ type: 'success', title: translate('cardSettings.unblocked') });
			router.replace({ pathname: '/card-settings', params: { id: card.id } });
		}
	);

	const close = () => void action.run
	(
		async () =>
		{
			if (!card) { return; }

			await api.changeCard(card.id, 'close');
			setConfirmClose(false);

			showToast({ type: 'success', title: translate('blocked.closed') });
			router.replace('/cards');
		}
	);

	return (
		<Screen title={translate('blocked.title')}>
			<Message error={error || action.error}/>
			{pending && !card && <Loader overlay/>}

			{card && <CardCaption plain text={`Visa Debit · •••• ${lastDigits(card)}`}/>}
			{display && <BankCard {...display} blocked/>}

			<View style={styles.group}>
				<Text style={styles.heading}>{translate('blocked.heading')}</Text>
				<Text style={styles.text}>{translate('blocked.text')}</Text>
			</View>

			{card && (
				<View style={styles.buttons}>
					<Button title={translate('blocked.unblock')} disabled={action.busy || card.adminFrozen || card.status === 'Closed'} onPress={unblock}/>
					<Button title={translate('blocked.settings')} secondary onPress={() => router.replace({ pathname: '/card-settings', params: { id: card.id } })}/>
					<Button title={translate('blocked.close')} secondary disabled={action.busy || card.status === 'Closed'} onPress={() => setConfirmClose(true)}/>
				</View>
			)}

			<ConfirmModal
				isOpen={confirmClose}
				title={translate('blocked.closeTitle')}
				message={translate('blocked.closeText')}
				type="warning"
				confirmText={translate('blocked.closeConfirm')}
				cancelText={translate('common.cancel')}
				loading={action.busy}
				onClose={() => setConfirmClose(false)}
				onConfirm={close}
			/>
		</Screen>
	);
}

export { CardBlockedScreen };