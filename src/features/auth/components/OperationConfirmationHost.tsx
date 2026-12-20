import { useCallback, useEffect, useRef, useState } from 'react';
import { Modal, Text, View } from 'react-native';

import { ApiError, type OtpChallenge } from '../../../api/httpClient';
import { Button, Field, Message } from '../../../components/ui';
import { resolveErrorMessage } from '../../../api/errors';
import { useTranslation } from '../../localization';
import { useThemedStyles } from '../../theme/hooks/useThemedStyles';
import type { AppTheme } from '../../theme/types';
import { useAuth } from '../providers/AuthProvider';



const createStyles = (theme: AppTheme) =>
(
	{
		backdrop:
		{
			padding: theme.spacing.lg,

			flex: 1,
			justifyContent: 'center' as const,

			backgroundColor: 'rgba(0,0,0,0.6)',
		},

		dialog:
		{
			padding: theme.spacing.xl,
			gap: theme.spacing.md,

			backgroundColor: theme.colors.neutral.base,
			borderRadius: theme.radii.lg,
		},

		title: { color: theme.colors.neutral.primary, ...theme.typography.h5 },
		text: { color: theme.colors.neutral.secondary, ...theme.typography.bodyText },
		code: { color: theme.colors.action.primary, ...theme.typography.h5 },
		actions: { gap: theme.spacing.sm },
	}
);



interface Pending
{
	challenge: OtpChallenge;
	verify: (code: string) => Promise<unknown>;
	resolve: (value: unknown) => void;
	reject: (error: unknown) => void;
}

/** Asks for the one-time code the backend requires before it executes a money operation. */
function OperationConfirmationHost()
{
	const { translate } = useTranslation();
	const { user, setOperationConfirmer } = useAuth();

	const styles = useThemedStyles(createStyles);

	const current = useRef<Pending | null>(null);
	const [pending, setPending] = useState<Pending | null>(null);
	const [code, setCode] = useState('');
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState('');
	const [now, setNow] = useState(0);

	const close = useCallback(() =>
	{
		current.current = null;
		setPending(null);
		setCode('');
		setError('');
		setBusy(false);
	}, []);

	const cancel = useCallback(() =>
	{
		current.current?.reject(new ApiError('Confirmation cancelled.', 0, 'otp.cancelled'));
		close();
	}, [close]);

	useEffect(() => { cancel(); }, [user?.id, cancel]);

	useEffect
	(
		() =>
		{
			setOperationConfirmer
			(
				<T,>(challenge: OtpChallenge, verify: (value: string) => Promise<T>) => new Promise<T>
				(
					(resolve, reject) =>
					{
						if (current.current) { reject(new ApiError('Confirmation in progress.', 409, 'otp.busy')); return; }

						const item: Pending = { challenge, verify, resolve: resolve as (value: unknown) => void, reject };
						current.current = item;
						setNow(Date.now());
						setPending(item);
					}
				)
			);

			return () => {
				setOperationConfirmer(null);
				current.current?.reject(new ApiError('Confirmation cancelled.', 0, 'otp.cancelled'));
				current.current = null;
			};
		},
		[setOperationConfirmer]
	);

	useEffect
	(
		() =>
		{
			if (!pending) { return undefined; }

			const timer = setInterval(() => setNow(Date.now()), 1000);
			return () => clearInterval(timer);
		},
		[pending]
	);

	const seconds = pending ? Math.max(0, Math.ceil((Date.parse(pending.challenge.expiresAt) - now) / 1000)) : 0;

	const submit = async () =>
	{
		const item = current.current;
		if (!item || busy || !seconds || code.length !== 6) { return; }

		setBusy(true);
		try
		{
			item.resolve(await item.verify(code));
			if (current.current !== item) { return; }
			close();
		}
		catch (failure)
		{
			if (current.current !== item) { return; }
			if (failure instanceof ApiError && failure.code === 'otp.invalid')
			{
				setError(`${translate('otp.invalid')} ${failure.remaining ?? ''}`.trim());
				setCode('');
				setBusy(false);
				return;
			}

			item.reject(failure);
			close();
		}
	};

	return (
		<Modal visible={pending !== null} transparent animationType="fade" onRequestClose={cancel}>
			<View style={styles.backdrop}>
				{
					pending &&
					(
						<View style={styles.dialog}>
							<Text style={styles.title}>{translate('otp.title')}</Text>
							<Text style={styles.text}>{translate('otp.sandbox')}</Text>
							<Text style={styles.code} selectable>{pending.challenge.demoCode}</Text>

							<Field label={translate('otp.code')} value={code} onChangeText={(value) => setCode(value.replace(/[^0-9]/g, ''))} keyboardType="number-pad" maxLength={6} editable={!busy && seconds > 0} autoComplete="one-time-code"/>

							<Text style={styles.text}>{seconds > 0 ? `${translate('otp.expires')} ${seconds} ${translate('otp.seconds')}` : translate('otp.timeout')}</Text>
							<Message error={error}/>

							<View style={styles.actions}>
								<Button title={translate('otp.confirm')} disabled={busy || !seconds || code.length !== 6} onPress={() => void submit()}/>
								<Button title={translate('common.cancel')} secondary onPress={cancel}/>
							</View>
						</View>
					)
				}
			</View>
		</Modal>
	);
}



export { OperationConfirmationHost };
