import { useState } from 'react';
import type { AppTheme } from '../../theme/types';

import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { Button, Loader, Message, Screen, SettingRow, useAction, useToast } from '../../../components/ui';

import { useFormatters, useTranslation } from '../../localization';
import { useThemedStyles } from '../../theme/hooks/useThemedStyles';

import { BankCard } from '../components/BankCard';
import { useCard } from '../hooks/useCard';
import { isBlocked, isClosed, maskedLabel } from '../utils/card';

import { useAuth } from '../../auth/providers/AuthProvider';
import { usePreferences } from '../../preferences';



const createStyles = (theme: AppTheme) =>
(
	{
		caption:
		{
			...theme.typography.secondaryLabel,

			color: theme.colors.neutral.secondary,
		},
		stack:
		{
			gap: theme.spacing.md,
		},
		buttons:
		{
			flexDirection: 'row' as const,
			gap: theme.spacing.md,
		},
		button:
		{
			flex: 1,
		},
		list:
		{
			paddingHorizontal: theme.spacing.lg,

			borderRadius: theme.radii.xl,
			backgroundColor: theme.colors.neutral.base,
		},
		status:
		{
			...theme.typography.secondaryLabel,

			color: theme.colors.neutral.secondary,
		},
	}
);



function CardsScreen()
{
	const { translate } = useTranslation();
	const { formatAmount } = useFormatters();
	const { preferences } = usePreferences();
	const { user } = useAuth();
	const { showToast } = useToast();

	const styles = useThemedStyles(createStyles);
	const action = useAction();

	const { cards, accounts, card, display, pending, error, api, reload } = useCard();
	const [selectedId, setSelectedId] = useState<string | null>(null);

	const selected = cards.find((item) => item.id === selectedId) ?? card;

	const issue = () => void action.run
	(
		async () =>
		{
			const accountId = accounts[0]?.id ?? (await api.openAccount('UAH')).id;

			await api.createCard(accountId);
			await reload();

			showToast({ type: 'success', title: translate('cards.added') });
		}
	);

	const settingsRoute = selected && isBlocked(selected) ? '/card-blocked' : '/card-settings';

	return (
		<Screen title={translate('cards.title')} back={false} refreshing={pending} onRefresh={() => void reload()}>
			<Message error={error || action.error}/>
			{pending && cards.length === 0 && <Loader overlay/>}

			<Text style={styles.caption}>{translate('cards.subtitle')}</Text>

			<View style={styles.stack}>
				{
					cards.map
					(
						(item) =>
						{
							const account = accounts.find((entry) => entry.id === item.accountId);

							return (
								<Pressable key={item.id} accessibilityRole="button" onPress={() => setSelectedId(item.id)}>
									<BankCard
										typeLabel={`${account?.currency ?? ''} · ${translate('cards.debit')}`}
										maskedNumber={maskedLabel(item)}
										holder={user?.displayName || user?.email || ''}
										balanceLabel={translate('cards.balance')}
										balance={preferences.hideBalance ? '••••••' : `${formatAmount(account?.balance ?? 0)} ${account?.currency ?? ''}`}
										design={preferences.cardDesigns[item.id]}
										blocked={isBlocked(item)}
										selected={cards.length > 1 && item.id === selected?.id}
									/>
								</Pressable>
							);
						}
					)
				}
			</View>

			{selected && display && !isClosed(selected) && (
				<>
					<View style={styles.buttons}>
						<View style={styles.button}><Button title={translate('cards.details')} secondary onPress={() => router.push({ pathname: '/card-details', params: { id: selected.id } })}/></View>
						<View style={styles.button}><Button title={translate('cards.customize')} secondary onPress={() => router.push({ pathname: '/card-design', params: { id: selected.id } })}/></View>
					</View>

					<View style={styles.list}>
						<SettingRow icon="settings" title={translate('cards.settings')} description={translate('cards.settingsHint')} onPress={() => router.push({ pathname: settingsRoute, params: { id: selected.id } })}/>
						<SettingRow icon="wallet" title={translate('cards.wallets')} description={translate('cards.walletsHint')} onPress={() => router.push({ pathname: '/digital-wallets', params: { id: selected.id } })}/>
						<SettingRow icon="sliders" title={translate('cards.limits')} description={translate('cards.limitsHint')} onPress={() => router.push({ pathname: '/spending-limits', params: { id: selected.id } })}/>
					</View>
				</>
			)}

			{selected && <Text style={styles.status}>{isClosed(selected) ? translate('cards.closedStatus') : isBlocked(selected) ? translate('cards.blockedStatus') : translate('cards.active')}</Text>}

			{!pending && cards.length === 0 && <Text style={styles.status}>{translate('cards.empty')}</Text>}

			<Button title={translate('cards.add')} secondary={cards.length > 0} disabled={action.busy || pending} onPress={issue}/>
		</Screen>
	);
}



export { CardsScreen };
