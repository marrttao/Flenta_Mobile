import { useState } from 'react';
import type { AppTheme } from '../../theme/types';

import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { BasicModal, Button, Loader, Message, Screen, SettingRow, useAction, useToast } from '../../../components/ui';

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
		hidden_list:
		{
			width: '100%',
			gap: theme.spacing.md,
		},
		hidden_row:
		{
			flexDirection: 'row' as const,
			alignItems: 'center' as const,
			justifyContent: 'space-between' as const,
			gap: theme.spacing.md,
		},
		hidden_text:
		{
			...theme.typography.bodyText,

			color: theme.colors.neutral.primary,
		},
	}
);

function CardsScreen()
{
	const { translate } = useTranslation();
	const { formatAmount } = useFormatters();
	const { preferences, setHiddenCard } = usePreferences();
	const { user } = useAuth();
	const { showToast } = useToast();

	const styles = useThemedStyles(createStyles);
	const action = useAction();

	const { cards, accounts, pending, error, api, reload } = useCard();
	const [selectedId, setSelectedId] = useState<string | null>(null);
	const [hiddenOpen, setHiddenOpen] = useState(false);

	const visibleCards = cards.filter((item) => preferences.hiddenCards[item.id] !== true);
	const hiddenCards = cards.filter((item) => preferences.hiddenCards[item.id] === true);

	const selected = visibleCards.find((item) => item.id === selectedId) ?? visibleCards[0] ?? null;
	const selectedBlocked = selected ? isBlocked(selected) : false;

	const issue = () => void action.run
	(
		async () =>
		{
			const accountId = accounts[0]?.id ?? (await api.openAccount('UAH')).id;

			const created = await api.createCard(accountId);
			await reload();

			showToast({ type: 'success', title: translate('cards.added') });
			router.push({ pathname: '/change-pin', params: { id: created.id, mode: 'set' } });
		}
	);

	return (
		<Screen title={translate('cards.title')} back={false} refreshing={pending} onRefresh={() => void reload()}>
			<Message error={error || action.error}/>
			{pending && cards.length === 0 && <Loader overlay/>}

			<Text style={styles.caption}>{translate('cards.subtitle')}</Text>

			<View style={styles.stack}>
				{
					visibleCards.map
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
										selected={visibleCards.length > 1 && item.id === selected?.id}
									/>
								</Pressable>
							);
						}
					)
				}
			</View>

			{selected && !isClosed(selected) && (
				<>
					{!selectedBlocked && (
						<View style={styles.buttons}>
							<View style={styles.button}><Button title={translate('cards.details')} secondary onPress={() => router.push({ pathname: '/card-details', params: { id: selected.id } })}/></View>
							<View style={styles.button}><Button title={translate('cards.customize')} secondary onPress={() => router.push({ pathname: '/card-design', params: { id: selected.id } })}/></View>
						</View>
					)}

					<View style={styles.list}>
						<SettingRow icon="settings" title={translate('cards.settings')} description={translate('cards.settingsHint')} onPress={() => router.push({ pathname: '/card-settings', params: { id: selected.id } })}/>

						{!selectedBlocked && (
							<>
								<SettingRow icon="wallet" title={translate('cards.wallets')} description={translate('cards.walletsHint')} onPress={() => router.push({ pathname: '/digital-wallets', params: { id: selected.id } })}/>
								<SettingRow icon="sliders" title={translate('cards.limits')} description={translate('cards.limitsHint')} onPress={() => router.push({ pathname: '/spending-limits', params: { id: selected.id } })}/>
							</>
						)}
					</View>
				</>
			)}

			{hiddenCards.length > 0 && (
				<View style={styles.list}>
					<SettingRow icon="eye-off" title={translate('cards.hidden')} description={translate('cards.hiddenHint')} value={String(hiddenCards.length)} onPress={() => setHiddenOpen(true)}/>
				</View>
			)}

			{selected && <Text style={styles.status}>{isClosed(selected) ? translate('cards.closedStatus') : isBlocked(selected) ? translate('cards.blockedStatus') : translate('cards.active')}</Text>}

			{!pending && cards.length === 0 && <Text style={styles.status}>{translate('cards.empty')}</Text>}

			<Button title={translate('cards.add')} secondary={cards.length > 0} disabled={action.busy || pending} onPress={issue}/>

			<BasicModal
				isOpen={hiddenOpen}
				title={translate('cards.hidden')}
				onClose={() => setHiddenOpen(false)}
				footer={<Button title={translate('common.close')} onPress={() => setHiddenOpen(false)}/>}
			>
				<View style={styles.hidden_list}>
					{
						hiddenCards.map
						(
							(item) =>
							(
								<View key={item.id} style={styles.hidden_row}>
									<Text style={styles.hidden_text}>{maskedLabel(item)}</Text>
									<Button title={translate('cards.unhide')} secondary onPress={() => setHiddenCard(item.id, false)}/>
								</View>
							)
						)
					}
				</View>
			</BasicModal>
		</Screen>
	);
}

export { CardsScreen };