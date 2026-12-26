import { useState } from 'react';
import type { AppTheme } from '../../theme/types';

import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Button, ConfirmModal, Loader, Message, Screen, SettingRow } from '../../../components/ui';

import { useTranslation } from '../../localization';
import { usePreferences, type WalletKind } from '../../preferences';
import { useThemedStyles } from '../../theme/hooks/useThemedStyles';

import { BankCard } from '../components/BankCard';
import { useCard } from '../hooks/useCard';
import { isBlocked, lastDigits } from '../utils/card';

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
		list:
		{
			paddingHorizontal: theme.spacing.lg,

			borderRadius: theme.radii.xl,
			backgroundColor: theme.colors.neutral.base,
		},
		button:
		{
			minWidth: 112,
		},
	}
);

function DigitalWalletsScreen()
{
	const { translate } = useTranslation();
	const { preferences, setWallet } = usePreferences();

	const styles = useThemedStyles(createStyles);

	const { card, display, pending, error } = useCard();

	const [walletDone, setWalletDone] = useState<WalletKind | null>(null);

	const blocked = card ? isBlocked(card) : false;

	const wallets: { kind: WalletKind; title: string }[] =
	[
		{ kind: 'apple', title: translate('wallets.apple') },
		{ kind: 'google', title: translate('wallets.google') },
	];

	const toggleWallet = (kind: WalletKind, connected: boolean) =>
	{
		if (!card) { return; }

		if (connected)
		{
			setWallet(card.id, kind, false);
			return;
		}

		setWallet(card.id, kind, true);
		setWalletDone(kind);
	};

	return (
		<Screen title={translate('wallets.title')}>
			<Message error={error}/>
			{pending && !card && <Loader overlay/>}

			{display && <BankCard {...display}/>}

			<View style={styles.group}>
				<Text style={styles.heading}>{translate('wallets.heading')}</Text>
				<Text style={styles.text}>{translate('wallets.text')}</Text>
			</View>

			{
				card && (
					blocked
						? <Message error={translate('blocked.unavailable')}/>
						:
						<View style={styles.list}>
							{
								wallets.map
								(
									(wallet) =>
									{
										const connected = preferences.wallets[card.id]?.[wallet.kind] === true;

										return (
											<SettingRow
												key={wallet.kind}
												icon="wallet"
												title={wallet.title}
												description={connected ? translate('wallets.connected') : translate('wallets.notConnected')}
												trailing={<View style={styles.button}><Button title={connected ? translate('wallets.disconnect') : translate('wallets.connect')} secondary={connected} onPress={() => toggleWallet(wallet.kind, connected)}/></View>}
											/>
										);
									}
								)
							}
						</View>
				)
			}

			<Text style={styles.text}>{translate('ui.localOnly')}</Text>

			<ConfirmModal
				isOpen={walletDone !== null}
				title={walletDone === 'apple' ? translate('wallets.appleDoneTitle') : translate('wallets.googleDoneTitle')}
				message={translate('wallets.doneMessage').replace('{last4}', card ? lastDigits(card) : '')}
				type="success"
				confirmText={translate('wallets.done')}
				cancelText={translate('wallets.backToCard')}
				onConfirm={() => setWalletDone(null)}
				onClose={() => { setWalletDone(null); if (card) { router.replace({ pathname: '/cards', params: { id: card.id } }); } }}
			/>
		</Screen>
	);
}

export { DigitalWalletsScreen };