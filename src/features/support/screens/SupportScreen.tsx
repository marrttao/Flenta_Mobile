import { useCallback, useMemo, useState } from 'react';
import type { AppTheme } from '../../theme/types';

import { Pressable, Text, View } from 'react-native';

import { Button, Field, Loader, Message, Screen, useAction, useToast } from '../../../components/ui';

import { useAuth } from '../../auth/providers/AuthProvider';
import { useFormatters, useTranslation } from '../../localization';
import { useThemedStyles } from '../../theme/hooks/useThemedStyles';

import { useResource } from '../../../hooks/useResource';

import { createSupportApi } from '../api/supportApi';



const createStyles = (theme: AppTheme) =>
(
	{
		panel:
		{
			gap: theme.spacing.md,

			padding: theme.spacing.lg,

			borderRadius: theme.radii.xl,
			backgroundColor: theme.colors.neutral.base,
		},
		heading:
		{
			...theme.typography.bodyText,
			fontFamily: theme.typography.buttonText.fontFamily,

			color: theme.colors.neutral.primary,
		},
		text:
		{
			...theme.typography.secondaryLabel,

			color: theme.colors.neutral.secondary,
		},
		request:
		{
			gap: theme.spacing.xs,

			padding: theme.spacing.lg,

			borderRadius: theme.radii.lg,
			backgroundColor: theme.colors.neutral.base,
		},
		request_title:
		{
			...theme.typography.bodyText,

			color: theme.colors.neutral.primary,
		},
		message:
		{
			maxWidth: '85%' as const,

			gap: theme.spacing.xs,

			padding: theme.spacing.md,

			borderRadius: theme.radii.lg,
			backgroundColor: theme.colors.neutral.base,
		},
		message_own:
		{
			alignSelf: 'flex-end' as const,

			backgroundColor: theme.colors.action.secondary,
		},
		stack:
		{
			gap: theme.spacing.md,
		},
	}
);



function SupportScreen()
{
	const { translate } = useTranslation();
	const { formatDate } = useFormatters();
	const { request } = useAuth();
	const { showToast } = useToast();

	const styles = useThemedStyles(createStyles);
	const action = useAction();

	const api = useMemo(() => createSupportApi(request), [request]);

	const [openId, setOpenId] = useState<string | null>(null);
	const [subject, setSubject] = useState('');
	const [body, setBody] = useState('');
	const [reply, setReply] = useState('');

	const list = useResource(useCallback(() => api.list(), [api]));
	const thread = useResource(useCallback(async () => (openId ? api.get(openId) : null), [api, openId]));

	const create = () => void action.run
	(
		async () =>
		{
			const created = await api.create(subject.trim(), body.trim());

			setSubject('');
			setBody('');
			setOpenId(created.id);

			await list.reload();
			showToast({ type: 'success', title: translate('support.sent') });
		}
	);

	const send = () => void action.run
	(
		async () =>
		{
			if (!openId) { return; }

			await api.reply(openId, reply.trim());
			setReply('');

			await Promise.all([thread.reload(), list.reload()]);
		}
	);

	const close = () => void action.run
	(
		async () =>
		{
			if (!openId) { return; }

			await api.close(openId);
			await Promise.all([thread.reload(), list.reload()]);

			showToast({ type: 'info', title: translate('support.closed') });
		}
	);

	const conversation = openId ? thread.data : null;
	const closed = conversation?.request.status === 'Closed';

	return (
		<Screen nav={false} title={translate('support.title')} onBack={openId ? () => setOpenId(null) : undefined}>
			<Message error={list.error || thread.error || action.error}/>
			{(list.pending || thread.pending) && !list.data && <Loader overlay/>}

			{
				conversation
					?
					<>
						<Text style={styles.heading}>{`${conversation.request.subject} · ${closed ? translate('support.statusClosed') : translate('support.statusOpen')}`}</Text>

						<View style={styles.stack}>
							{
								conversation.messages.map
								(
									(message) =>
									(
										<View key={message.id} style={[styles.message, !message.isStaff && styles.message_own]}>
											<Text style={styles.text}>{`${message.isStaff ? translate('support.staff') : translate('support.you')} · ${formatDate(message.createdAt, { dateStyle: 'medium', timeStyle: 'short' })}`}</Text>
											<Text style={styles.request_title}>{message.body}</Text>
										</View>
									)
								)
							}
						</View>

						{!closed && (
							<View style={styles.panel}>
								<Field label={translate('support.reply')} value={reply} onChangeText={setReply} multiline maxLength={4000}/>
								<Button title={translate('support.send')} disabled={action.busy || reply.trim().length === 0} onPress={send}/>
								<Button title={translate('support.close')} secondary disabled={action.busy} onPress={close}/>
							</View>
						)}
					</>
					:
					<>
						<View style={styles.panel}>
							<Text style={styles.heading}>{translate('support.newRequest')}</Text>
							<Field label={translate('support.subject')} value={subject} onChangeText={setSubject} maxLength={120}/>
							<Field label={translate('support.message')} value={body} onChangeText={setBody} multiline maxLength={4000}/>
							<Button title={translate('support.send')} disabled={action.busy || subject.trim().length === 0 || body.trim().length === 0} onPress={create}/>
						</View>

						<View style={styles.stack}>
							{
								(list.data ?? []).map
								(
									(item) =>
									(
										<Pressable key={item.id} accessibilityRole="button" onPress={() => setOpenId(item.id)} style={styles.request}>
											<Text style={styles.request_title}>{item.subject}</Text>
											<Text style={styles.text}>{`${item.status === 'Closed' ? translate('support.statusClosed') : translate('support.statusOpen')} · ${formatDate(item.updatedAt, { dateStyle: 'medium' })}`}</Text>
										</Pressable>
									)
								)
							}

							{list.data && list.data.length === 0 && <Text style={styles.text}>{translate('support.empty')}</Text>}
						</View>
					</>
			}
		</Screen>
	);
}



export { SupportScreen };
