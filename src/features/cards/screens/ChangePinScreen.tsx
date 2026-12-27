import { useRef, useState } from 'react';
import type { AppTheme } from '../../theme/types';
import { useAction } from '../../../components/ui';

import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { Button, ConfirmModal, Loader, Message, Screen, useToast } from '../../../components/ui';

import { useTranslation } from '../../localization';
import { usePreferences } from '../../preferences';
import { useThemedStyles } from '../../theme/hooks/useThemedStyles';

import { useCard } from '../hooks/useCard';
import { isBlocked } from '../utils/card';



type Phase = 'current' | 'new' | 'repeat';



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
		label:
		{
			...theme.typography.inputLabel,

			color: theme.colors.neutral.secondary,
		},
		field:
		{
			paddingVertical: theme.spacing.lg,
			paddingHorizontal: theme.spacing.lg,

			alignItems: 'center' as const,

			borderWidth: 1,
			borderColor: theme.colors.action.primary,
			borderRadius: theme.radii.lg,
			backgroundColor: theme.colors.action.secondary,
		},
		field_text:
		{
			...theme.typography.h4,
			letterSpacing: 6,

			color: theme.colors.neutral.primary,
		},
		keyboard:
		{
			gap: theme.spacing.md,
		},
		row:
		{
			flexDirection: 'row' as const,
			gap: theme.spacing.md,
		},
		key:
		{
			flex: 1,

			paddingVertical: theme.spacing.lg,

			alignItems: 'center' as const,
			justifyContent: 'center' as const,

			borderWidth: 1,
			borderColor: theme.colors.action.secondary,
			borderRadius: theme.radii.lg,
			backgroundColor: theme.colors.neutral.base,
		},
		key_empty:
		{
			borderColor: theme.colors.transparent,
			backgroundColor: theme.colors.transparent,
		},
		key_text:
		{
			...theme.typography.h5,

			color: theme.colors.neutral.primary,
		},
		buttons:
		{
			gap: theme.spacing.md,
		},
	}
);



function ChangePinScreen()
{
	const banking = useCard();
	const { mode } = useLocalSearchParams<{ id?: string; mode?: string }>();
	return <ChangePinForm key={banking.card?.id ?? 'loading'} banking={banking} mode={mode}/>;
}

function ChangePinForm({ banking, mode }: { banking: ReturnType<typeof useCard>; mode?: string })
{
	const { translate } = useTranslation();
	const { showToast } = useToast();

	const styles = useThemedStyles(createStyles);

	const { card, pending, error, api, reload } = banking;
	const action = useAction();
	const { preferences } = usePreferences();

	const hasPin = card?.hasPin === true;
	const isSet = mode === 'set' || !hasPin;

	const [phase, setPhase] = useState<Phase>(isSet ? 'new' : 'current');
	const [digits, setDigits] = useState('');
	const [newPin, setNewPin] = useState<string | null>(null);
	const currentPin = useRef<string | null>(null);
	const [updated, setUpdated] = useState(false);

	const cardId = card?.id ?? '';

	const blocked = card ? isBlocked(card) : false;

	const press = (value: string) =>
	{
		if (action.busy || digits.length >= 4) { return; }
		setDigits(digits + value);
	};

	const erase = () => { if (!action.busy) setDigits(digits.slice(0, -1)); };

	const advance = () =>
	{
		if (action.busy || digits.length !== 4 || !card) { return; }

		if (phase === 'current')
		{
			void action.run(async () =>
			{
				const valid = await api.verifyPin(card.id, digits);
				if (!valid)
				{
					showToast({ type: 'error', title: translate('pin.wrongCurrent') });
					setDigits('');
					return;
				}
				currentPin.current = digits;
				setDigits('');
				setPhase('new');
			});
			return;
		}

		if (phase === 'new')
		{
			setNewPin(digits);
			setDigits('');
			setPhase('repeat');
			return;
		}

		if (digits !== newPin)
		{
			showToast({ type: 'error', title: translate('pin.mismatch') });
			setNewPin(null);
			setDigits('');
			setPhase('new');
			return;
		}

		void action.run(async () =>
		{
			if (isSet)
			{
				await api.setPin(card.id, digits);
			}
			else
			{
				if (!currentPin.current) { setDigits(''); setPhase('current'); return; }
				await api.changePin(card.id, currentPin.current, digits);
			}
			currentPin.current = null;
			setNewPin(null);
			setDigits('');
			await reload();
			setUpdated(true);
		});
	};

	const finish = () =>
	{
		setUpdated(false);

		if (!cardId) { router.replace('/cards'); return; }

		if (isSet) { router.replace('/cards'); return; }

		router.replace({ pathname: '/card-settings', params: { id: cardId } });
	};

	const cancel = () =>
	{
		if (!cardId) { router.replace('/cards'); return; }

		if (isSet) { router.replace('/cards'); return; }

		router.replace({ pathname: '/card-settings', params: { id: cardId } });
	};

	const title = phase === 'current' ? translate('pin.currentTitle') : phase === 'new' ? translate('pin.newTitle') : translate('pin.repeatTitle');
	const label = phase === 'current' ? translate('pin.currentLabel') : phase === 'new' ? translate('pin.newLabel') : translate('pin.repeatLabel');
	const description = isSet ? translate('pin.setDescription') : translate('pin.description');

	const display = digits.padEnd(4, '_').split('').join(' ');

	const rows = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9']];

	return (
		<Screen title={translate('pin.title')}>
			<Message error={error || action.error}/>
			{pending && !card && <Loader overlay/>}

			{
				blocked
					? <Message error={translate('blocked.unavailable')}/>
					:
					card && (
						<>
							<Text style={styles.heading}>{title}</Text>
							<Text style={styles.text}>{description}</Text>

							<View style={{ gap: 8 }}>
								<Text style={styles.label}>{label}</Text>
								<View style={styles.field}>
									<Text style={styles.field_text}>{display}</Text>
								</View>
							</View>

							<View style={styles.keyboard}>
								{
									rows.map
									(
										(row) =>
										(
											<View key={row.join('')} style={styles.row}>
												{
													row.map
													(
														(key) =>
														(
															<Pressable key={key} accessibilityRole="button" onPress={() => press(key)} style={styles.key}>
																<Text style={styles.key_text}>{key}</Text>
															</Pressable>
														)
													)
												}
											</View>
										)
									)
								}

								<View style={styles.row}>
									<View style={[styles.key, styles.key_empty]}/>
									<Pressable accessibilityRole="button" onPress={() => press('0')} style={styles.key}>
										<Text style={styles.key_text}>0</Text>
									</Pressable>
									<Pressable accessibilityRole="button" onPress={erase} style={styles.key}>
										<Text style={styles.key_text}>{translate('pin.delete')}</Text>
									</Pressable>
								</View>
							</View>

							<View style={styles.buttons}>
								<Button title={translate('pin.continue')} disabled={action.busy || digits.length !== 4} onPress={advance}/>
								<Button title={translate('pin.cancel')} secondary onPress={cancel}/>
							</View>
						</>
					)
			}

			<ConfirmModal
				isOpen={updated}

				title={translate('pin.updatedTitle')}
				message={translate('pin.updatedMessage')}

                type="success"

                confirmText={translate('pin.done')}
				cancelText={translate('common.cancel')}

                onClose={finish}
				onConfirm={finish}
			/>
		</Screen>
	);
}



export { ChangePinScreen };
