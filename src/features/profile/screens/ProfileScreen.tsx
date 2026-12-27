import { useCallback, useEffect, useState } from 'react';
import type { AppTheme } from '../../theme/types';

import { router } from 'expo-router';
import { Image, Text, View } from 'react-native';

import { Button, Field, Loader, Message, Screen, Segmented, SettingRow, useAction, useToast } from '../../../components/ui';

import { useAuth } from '../../auth/providers/AuthProvider';
import { LANGUAGES, useTranslation } from '../../localization';
import { usePreferences } from '../../preferences';
import { useThemedStyles } from '../../theme/hooks/useThemedStyles';
import { useTheme, type ThemeMode } from '../../theme';

import { useResource } from '../../../hooks/useResource';

import { profileApi } from '../api/profileApi';



const createStyles = (theme: AppTheme) =>
(
	{
		identity:
		{
			alignItems: 'center' as const,
			gap: theme.spacing.sm,
		},
		avatar:
		{
			width: 80,
			height: 80,

			alignItems: 'center' as const,
			justifyContent: 'center' as const,
			overflow: 'hidden' as const,

			borderRadius: 40,
			backgroundColor: theme.colors.action.secondary,
		},
		avatar_text:
		{
			...theme.typography.h3,

			color: theme.colors.action.link,
		},
		name:
		{
			...theme.typography.h5,

			color: theme.colors.neutral.primary,
		},
		email:
		{
			...theme.typography.secondaryLabel,

			color: theme.colors.neutral.secondary,
		},
		group:
		{
			gap: theme.spacing.md,
		},
		heading:
		{
			...theme.typography.secondaryLabel,

			textTransform: 'uppercase' as const,
			color: theme.colors.neutral.secondary,
		},
		panel:
		{
			gap: theme.spacing.md,

			padding: theme.spacing.lg,

			borderRadius: theme.radii.xl,
			backgroundColor: theme.colors.neutral.base,
		},
		list:
		{
			paddingHorizontal: theme.spacing.lg,

			borderRadius: theme.radii.xl,
			backgroundColor: theme.colors.neutral.base,
		},
	}
);



function ProfileScreen()
{
	const { translate, language, setLanguage } = useTranslation();
	const { mode, setMode } = useTheme();
	const { preferences, setHideBalance } = usePreferences();
	const { request, user, updateUser, logout } = useAuth();
	const { showToast } = useToast();

	const styles = useThemedStyles(createStyles);
	const action = useAction();

	const profile = useResource(useCallback(() => profileApi.get(request), [request]));
	const avatar = useResource(useCallback(() => request<{ dataUrl: string | null }>('/api/settings/avatar').catch(() => ({ dataUrl: null })), [request]));

	useEffect(() => { if (profile.data) { updateUser(profile.data); } }, [profile.data, updateUser]);

	const [name, setName] = useState<string | null>(null);
	const displayName = name ?? user?.displayName ?? '';

	const saveName = () => void action.run
	(
		async () =>
		{
			updateUser(await profileApi.update(request, displayName.trim()));
			setName(null);

			showToast({ type: 'success', title: translate('ui.saved') });
		}
	);

	const modes: { value: ThemeMode; label: string }[] =
	[
		{ value: 'light', label: translate('profileScreen.light') },
		{ value: 'dark', label: translate('profileScreen.dark') },
		{ value: 'system', label: translate('profileScreen.system') },
	];

	return (
		<Screen title={translate('profileScreen.title')} back={false}>
			<Message error={profile.error || action.error}/>
			{profile.pending && !profile.data && <Loader overlay/>}

			<View style={styles.identity}>
				<View style={styles.avatar}>
					{avatar.data?.dataUrl ? <Image source={{ uri: avatar.data.dataUrl }} style={{ width: 80, height: 80 }} accessibilityIgnoresInvertColors/> : <Text style={styles.avatar_text}>{(user?.displayName || user?.email || '').slice(0, 1).toUpperCase()}</Text>}
				</View>

				<Text style={styles.name}>{user?.displayName}</Text>
				<Text selectable style={styles.email}>{user?.email}</Text>
			</View>

			<View style={styles.group}>
				<Text style={styles.heading}>{translate('profileScreen.personal')}</Text>

				<View style={styles.panel}>
					<Field label={translate('profileScreen.name')} value={displayName} onChangeText={setName} maxLength={100}/>
					<Button title={translate('profileScreen.saveName')} disabled={action.busy || !displayName.trim() || displayName.trim() === user?.displayName} onPress={saveName}/>
				</View>
			</View>

			<View style={styles.group}>
				<Text style={styles.heading}>{translate('profileScreen.security')}</Text>

				<View style={styles.list}>
					<SettingRow icon="key" title={translate('profileScreen.changePassword')} description={translate('profileScreen.changePasswordHint')} onPress={() => router.push({ pathname: '/auth/forgot-password/change-password', params: { from: 'profile' } })}/>
				</View>
			</View>

			<View style={styles.group}>
				<Text style={styles.heading}>{translate('profileScreen.preferences')}</Text>

				<View style={styles.panel}>
					<Text style={styles.email}>{translate('profileScreen.language')}</Text>
					<Segmented value={language} onChange={setLanguage} options={LANGUAGES.map((item) => ({ value: item.reduction, label: item.name }))}/>

					<Text style={styles.email}>{translate('profileScreen.appearance')}</Text>
					<Segmented value={mode} onChange={setMode} options={modes}/>
				</View>

				<View style={styles.list}>
					<SettingRow icon="eye-off" title={translate('profileScreen.hideBalance')} description={translate('profileScreen.hideBalanceHint')} toggle={{ value: preferences.hideBalance, onChange: setHideBalance }}/>
					<SettingRow icon="bell" title={translate('profileScreen.notifications')} description={translate('profileScreen.notificationsHint')} onPress={() => router.push('/notifications')}/>
					<SettingRow icon="help" title={translate('profileScreen.help')} description={translate('profileScreen.helpHint')} onPress={() => router.push('/help')}/>
				</View>
			</View>

			<Button title={translate('profileScreen.logout')} secondary disabled={action.busy} onPress={() => void action.run(logout)}/>
		</Screen>
	);
}



export { ProfileScreen };
