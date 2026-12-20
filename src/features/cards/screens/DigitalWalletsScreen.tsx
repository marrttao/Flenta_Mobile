import type { AppTheme } from '../../theme/types';

import { Text, View } from 'react-native';

import { Button, Loader, Message, Screen, SettingRow } from '../../../components/ui';

import { useTranslation } from '../../localization';
import { usePreferences, type WalletKind } from '../../preferences';
import { useThemedStyles } from '../../theme/hooks/useThemedStyles';

import { BankCard } from '../components/BankCard';
import { useCard } from '../hooks/useCard';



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

	const wallets: { kind: WalletKind; title: string }[] =
	[
		{ kind: 'apple', title: translate('wallets.apple') },
		{ kind: 'google', title: translate('wallets.google') },
	];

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
											trailing={<View style={styles.button}><Button title={connected ? translate('wallets.disconnect') : translate('wallets.connect')} secondary={connected} onPress={() => setWallet(card.id, wallet.kind, !connected)}/></View>}
										/>
									);
								}
							)
						}
					</View>
				)
			}

			<Text style={styles.text}>{translate('ui.localOnly')}</Text>
		</Screen>
	);
}



export { DigitalWalletsScreen };
