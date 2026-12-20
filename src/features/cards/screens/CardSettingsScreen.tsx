import { useState } from 'react';
import type { AppTheme } from '../../theme/types';

import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { ConfirmModal, Loader, Message, Screen, SettingRow, useAction, useToast } from '../../../components/ui';

import { useTranslation } from '../../localization';
import { usePreferences } from '../../preferences';
import { useThemedStyles } from '../../theme/hooks/useThemedStyles';

import type { CardSettings } from '../../banking/types';

import { CardCaption } from '../components/CardCaption';
import { useCard } from '../hooks/useCard';
import { lastDigits } from '../utils/card';



const createStyles = (theme: AppTheme) =>
(
	{
		list:
		{
			paddingHorizontal: theme.spacing.lg,

			borderRadius: theme.radii.xl,
			backgroundColor: theme.colors.neutral.base,
		},
		note:
		{
			...theme.typography.secondaryLabel,

			color: theme.colors.neutral.secondary,
		},
	}
);



function CardSettingsScreen()
{
	const { translate } = useTranslation();
	const { preferences, setHideBalance } = usePreferences();
	const { showToast } = useToast();

	const styles = useThemedStyles(createStyles);
	const action = useAction();

	const { card, pending, error, api, reload } = useCard();
	const [confirmBlock, setConfirmBlock] = useState(false);

	const frozen = card?.adminFrozen === true;

	const toggle = (change: Partial<CardSettings>) => void action.run
	(
		async () =>
		{
			if (!card) { return; }

			await api.updateCardSettings(card.id, { onlinePayments: card.onlinePayments, contactlessPayments: card.contactlessPayments, cashWithdrawals: card.cashWithdrawals, monthlyLimit: card.monthlyLimit, ...change });
			await reload();
		}
	);

	const block = () => void action.run
	(
		async () =>
		{
			if (!card) { return; }

			await api.changeCard(card.id, 'block');
			setConfirmBlock(false);

			showToast({ type: 'success', title: translate('cardSettings.blocked') });
			router.replace({ pathname: '/card-blocked', params: { id: card.id } });
		}
	);

	const params = card ? { id: card.id } : {};

	return (
		<Screen title={translate('cardSettings.title')}>
			<Message error={error || action.error}/>
			{pending && !card && <Loader overlay/>}

			{card && <CardCaption text={`VISA DEBIT · •••• ${lastDigits(card)}`}/>}
			{frozen && <Message error={translate('cardSettings.frozen')}/>}

			{card && (
				<>
					<View style={styles.list}>
						<SettingRow icon="globe" title={translate('cardSettings.online')} description={translate('cardSettings.onlineHint')} toggle={{ value: card.onlinePayments, disabled: action.busy || frozen, onChange: (value) => toggle({ onlinePayments: value }) }}/>
						<SettingRow icon="phone" title={translate('cardSettings.contactless')} description={translate('cardSettings.contactlessHint')} toggle={{ value: card.contactlessPayments, disabled: action.busy || frozen, onChange: (value) => toggle({ contactlessPayments: value }) }}/>
						<SettingRow icon="coins" title={translate('cardSettings.cash')} description={translate('cardSettings.cashHint')} toggle={{ value: card.cashWithdrawals, disabled: action.busy || frozen, onChange: (value) => toggle({ cashWithdrawals: value }) }}/>
						<SettingRow icon="eye-off" title={translate('cardSettings.hideBalance')} description={translate('cardSettings.hideBalanceHint')} toggle={{ value: preferences.hideBalance, onChange: setHideBalance }}/>
					</View>

					<View style={styles.list}>
						<SettingRow icon="sliders" title={translate('cards.limits')} description={translate('cards.limitsHint')} onPress={() => router.push({ pathname: '/spending-limits', params })}/>
						<SettingRow icon="palette" title={translate('cardSettings.design')} description={translate('cardSettings.designHint')} onPress={() => router.push({ pathname: '/card-design', params })}/>
						<SettingRow icon="wallet" title={translate('cards.wallets')} description={translate('cards.walletsHint')} onPress={() => router.push({ pathname: '/digital-wallets', params })}/>
						<SettingRow icon="block" title={translate('cardSettings.block')} description={translate('cardSettings.blockHint')} disabled={action.busy || frozen} onPress={() => setConfirmBlock(true)}/>
					</View>

					<Text style={styles.note}>{`${translate('cardSettings.note')} •••• ${lastDigits(card)}`}</Text>
				</>
			)}

			<ConfirmModal
				isOpen={confirmBlock}
				title={translate('cardSettings.blockTitle')}
				message={translate('cardSettings.blockText')}
				confirmText={translate('cardSettings.block')}
				cancelText={translate('common.cancel')}
				variant="danger"
				loading={action.busy}
				onClose={() => setConfirmBlock(false)}
				onConfirm={block}
			/>
		</Screen>
	);
}



export { CardSettingsScreen };
