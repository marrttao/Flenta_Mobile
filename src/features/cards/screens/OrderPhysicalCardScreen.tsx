import { useState } from 'react';
import type { AppTheme } from '../../theme/types';

import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { BasicModal, Button, ConfirmModal, Field, Loader, Message, Screen } from '../../../components/ui';

import { useAuth } from '../../auth/providers/AuthProvider';
import { useTranslation } from '../../localization';
import { usePreferences } from '../../preferences';
import { useThemedStyles } from '../../theme/hooks/useThemedStyles';

import { useCard } from '../hooks/useCard';
import { isBlocked, isClosed, lastDigits } from '../utils/card';

const createStyles = (theme: AppTheme) =>
(
	{
		heading:
		{
			...theme.typography.h5,

			color: theme.colors.neutral.primary,
		},
		text:
		{
			...theme.typography.bodyText,

			color: theme.colors.neutral.secondary,
		},
		panel:
		{
			gap: theme.spacing.md,

			padding: theme.spacing.lg,

			borderRadius: theme.radii.xl,
			backgroundColor: theme.colors.neutral.base,
		},
	}
);

function OrderPhysicalCardScreen()
{
	const { translate } = useTranslation();
	const { user } = useAuth();
	const { preferences, setPhysicalOrder } = usePreferences();

	const styles = useThemedStyles(createStyles);

	const { card, pending, error } = useCard();

	const [address, setAddress] = useState('');
	const [review, setReview] = useState(false);
	const [success, setSuccess] = useState(false);
	const [details, setDetails] = useState(false);
	const [placedNumber, setPlacedNumber] = useState('');

	const stored = card ? preferences.physicalOrders[card.id] : undefined;

	const recipient = (user as { fullName?: string; displayName?: string } | null)?.fullName || (user as { displayName?: string } | null)?.displayName || '';
	const phone = (user as { phone?: string } | null)?.phone || '';

	const unavailable = card ? isBlocked(card) || isClosed(card) : false;
	const last4 = card ? lastDigits(card) : '';
	const addressValid = address.trim().length > 0;

	const makeOrderNumber = () => `FL-${Math.floor(1000 + Math.random() * 9000)}`;

	const openReview = () =>
	{
		if (!addressValid) { return; }
		setReview(true);
	};

	const confirm = () =>
	{
		if (!card) { return; }

		const orderNumber = makeOrderNumber();

		setPlacedNumber(orderNumber);
		setPhysicalOrder
		(
			card.id,
			{
				orderNumber,
				recipient: recipient || 'Oleksandr Kovalenko',
				phone: phone || '+380 67 123 45 67',
				address: address.trim(),
				createdAt: new Date().toISOString(),
			}
		);

		setReview(false);
		setSuccess(true);
	};

	return (
		<Screen title={translate('orderCard.title')}>
			<Message error={error}/>
			{pending && !card && <Loader overlay/>}

			{
				unavailable
					? <Message error={translate('orderCard.unavailable')}/>
					:
					card && (
						<>
							<Text style={styles.heading}>{translate('orderCard.subtitle')}</Text>
							<Text style={styles.text}>{translate('orderCard.linked').replace('{last4}', last4)}</Text>

							<View style={styles.panel}>
								<Field label={translate('orderCard.recipient')} value={recipient || 'Oleksandr Kovalenko'} editable={false}/>
								<Field label={translate('orderCard.phone')} value={phone || '+380 67 123 45 67'} editable={false} keyboardType="phone-pad"/>
								<Field label={translate('orderCard.address')} value={address} onChangeText={setAddress} placeholder={translate('orderCard.addressPlaceholder')}/>

								<Text style={styles.text}>{translate('orderCard.issuance')}</Text>
								<Text style={styles.text}>{translate('orderCard.estimated')}</Text>

								<Button title={translate('orderCard.review')} disabled={!addressValid} onPress={openReview}/>
							</View>
						</>
					)
			}

			<ConfirmModal
				isOpen={review}
				title={translate('orderCard.confirmTitle')}
				message={
					translate('orderCard.confirmMessage')
						.replace('{last4}', last4)
						.replace('{address}', address.trim())
				}
				type="warning"
				confirmText={translate('orderCard.confirm')}
				cancelText={translate('common.cancel')}
				onClose={() => setReview(false)}
				onConfirm={confirm}
			/>

			<ConfirmModal
				isOpen={success}
				title={translate('orderCard.orderedTitle')}
				message={translate('orderCard.orderedMessage').replace('{number}', placedNumber)}
				type="success"
				confirmText={translate('orderCard.done')}
				cancelText={translate('orderCard.viewOrder')}
				onConfirm={() => { setSuccess(false); router.back(); }}
				onClose={() => { setSuccess(false); setDetails(true); }}
			/>

			<BasicModal
				isOpen={details}
				title={translate('orderCard.detailsTitle').replace('{number}', placedNumber || stored?.orderNumber || '')}
				onClose={() => setDetails(false)}
				footer={<Button title={translate('common.close')} onPress={() => setDetails(false)}/>}
			>
				<View style={{ width: '100%', gap: 8 }}>
					<Text style={styles.text}>{`${translate('orderCard.recipient')}: ${stored?.recipient ?? recipient}`}</Text>
					<Text style={styles.text}>{`${translate('orderCard.phone')}: ${stored?.phone ?? phone}`}</Text>
					<Text style={styles.text}>{`${translate('orderCard.address')}: ${stored?.address ?? address.trim()}`}</Text>
					<Text style={styles.text}>{translate('orderCard.estimated')}</Text>
				</View>
			</BasicModal>
		</Screen>
	);
}

export { OrderPhysicalCardScreen };