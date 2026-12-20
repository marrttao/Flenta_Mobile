import { useCallback, useMemo, useState } from 'react';
import type { AppTheme } from '../../theme/types';

import { Pressable, Text, View } from 'react-native';

import { Icon, Loader, Message, Screen, Segmented, useAction } from '../../../components/ui';

import { groupByDay } from '../../localization/utils/days';
import { useAuth } from '../../auth/providers/AuthProvider';
import { useFormatters, useTranslation } from '../../localization';
import { useThemedStyles } from '../../theme/hooks/useThemedStyles';
import { useTheme } from '../../theme';

import { useResource } from '../../../hooks/useResource';

import { createNotificationsApi } from '../api/notificationsApi';
import type { AppNotification } from '../types';



const createStyles = (theme: AppTheme) =>
(
	{
		eyebrow:
		{
			...theme.typography.secondaryLabel,

			letterSpacing: 1,
			color: theme.colors.action.link,
		},
		heading:
		{
			...theme.typography.h3,

			color: theme.colors.neutral.primary,
		},
		text:
		{
			...theme.typography.bodyText,

			color: theme.colors.neutral.secondary,
		},
		intro:
		{
			gap: theme.spacing.sm,
		},

		group_head:
		{
			flexDirection: 'row' as const,
			justifyContent: 'space-between' as const,
			alignItems: 'center' as const,
		},
		group_title:
		{
			...theme.typography.bodyText,

			color: theme.colors.neutral.primary,
		},
		group_title_muted:
		{
			color: theme.colors.neutral.secondary,
		},
		mark:
		{
			...theme.typography.secondaryLabel,

			color: theme.colors.action.link,
		},

		item:
		{
			flexDirection: 'row' as const,
			gap: theme.spacing.md,

			padding: theme.spacing.lg,

			borderRadius: theme.radii.lg,
			backgroundColor: theme.colors.neutral.base,
		},
		item_unread:
		{
			backgroundColor: theme.colors.action.secondary,
		},
		details:
		{
			flex: 1,
			gap: theme.spacing.xs,
		},
		title:
		{
			...theme.typography.bodyText,
			fontFamily: theme.typography.buttonText.fontFamily,

			color: theme.colors.neutral.primary,
		},
		body:
		{
			...theme.typography.secondaryLabel,

			color: theme.colors.neutral.secondary,
		},
		badge:
		{
			width: 6,
			height: 6,

			marginTop: 7,

			borderRadius: 3,
			backgroundColor: theme.colors.action.link,
		},
		stack:
		{
			gap: theme.spacing.md,
		},
	}
);



type Filter = 'all' | 'unread' | 'read';

function NotificationsScreen()
{
	const { theme } = useTheme();
	const { translate } = useTranslation();
	const { formatDate } = useFormatters();
	const { request } = useAuth();

	const styles = useThemedStyles(createStyles);
	const action = useAction();

	const api = useMemo(() => createNotificationsApi(request), [request]);
	const resource = useResource(useCallback(() => api.list(), [api]));

	const [filter, setFilter] = useState<Filter>('all');

	const all = useMemo(() => [...(resource.data ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [resource.data]);
	const unread = all.filter((item) => !item.isRead);

	const groups = useMemo
	(
		() => groupByDay(all.filter((entry) => filter === 'all' || (filter === 'unread' ? !entry.isRead : entry.isRead)), (item) => item.createdAt, { today: translate('notifications.today'), yesterday: translate('notifications.yesterday'), format: (date) => formatDate(date, { dateStyle: 'long' }) }),
		[all, filter, translate, formatDate]
	);

	const markRead = (items: readonly AppNotification[]) => void action.run
	(
		async () =>
		{
			await Promise.all(items.filter((item) => !item.isRead).map((item) => api.markRead(item.id)));
			await resource.reload();
		}
	);

	return (
		<Screen nav={false} title={translate('notifications.title')} refreshing={resource.pending} onRefresh={() => void resource.reload()}>
			<View style={styles.intro}>
				<Text style={styles.eyebrow}>{translate('notifications.eyebrow')}</Text>
				<Text style={styles.heading}>{translate('notifications.heading')}</Text>
				<Text style={styles.text}>{translate('notifications.text')}</Text>
			</View>

			<Segmented
				value={filter}
				onChange={setFilter}
				options={[{ value: 'all', label: translate('notifications.all') }, { value: 'unread', label: translate('notifications.unread') }, { value: 'read', label: translate('notifications.read') }]}
			/>

			<Message error={resource.error || action.error}/>
			{resource.pending && !resource.data && <Loader overlay/>}

			{
				groups.map
				(
					(group, index) =>
					(
						<View key={group.key} style={styles.stack}>
							<View style={styles.group_head}>
								<Text style={[styles.group_title, index > 0 && styles.group_title_muted]}>
									{index === 0 && unread.length > 0 ? `${group.title} · ${unread.length} ${translate('notifications.newCount')}` : group.title}
								</Text>

								{index === 0 && unread.length > 0 && <Pressable accessibilityRole="button" disabled={action.busy} hitSlop={8} onPress={() => markRead(unread)}><Text style={styles.mark}>{translate('notifications.markAll')}</Text></Pressable>}
							</View>

							{
								group.items.map
								(
									(item) =>
									(
										<Pressable key={item.id} accessibilityRole="button" onPress={() => markRead([item])} style={[styles.item, !item.isRead && styles.item_unread]}>
											<Icon name="bell" size={24} color={theme.colors.action.link}/>

											<View style={styles.details}>
												<Text style={styles.title}>{item.title}</Text>
												<Text style={styles.body}>{item.body}</Text>
												<Text style={styles.body}>{formatDate(item.createdAt, { dateStyle: 'medium', timeStyle: 'short' })}</Text>
											</View>

											{!item.isRead && <View accessibilityLabel={translate('notifications.unread')} style={styles.badge}/>}
										</Pressable>
									)
								)
							}
						</View>
					)
				)
			}

			{resource.data && groups.length === 0 && <Text style={styles.text}>{translate('notifications.empty')}</Text>}
		</Screen>
	);
}



export { NotificationsScreen };
