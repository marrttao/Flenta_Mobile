import { useCallback, useEffect, useRef, useState } from 'react';
import type { AppTheme } from '../../theme/types';

import { useFocusEffect } from 'expo-router';
import { AppState, Text, View } from 'react-native';

import { Button, Field, Loader, Message, Screen, useAction } from '../../../components/ui';

import { useTranslation } from '../../localization';
import { useThemedStyles } from '../../theme/hooks/useThemedStyles';

import type { CardSecrets } from '../../banking/types';

import { BankCard } from '../components/BankCard';
import { useCard } from '../hooks/useCard';



const createStyles = (theme: AppTheme) =>
(
	{
		note:
		{
			...theme.typography.bodyText,
			fontSize: 14,

			color: theme.colors.neutral.secondary,
		},
		small:
		{
			...theme.typography.secondaryLabel,

			color: theme.colors.neutral.secondary,
		},
		panel:
		{
			gap: theme.spacing.md,

			padding: theme.spacing.lg,

			borderRadius: theme.radii.xl,
			backgroundColor: theme.colors.neutral.base,
		},
		value:
		{
			...theme.typography.h5,

			letterSpacing: 1,
			color: theme.colors.neutral.primary,
		},
		row:
		{
			flexDirection: 'row' as const,
			justifyContent: 'space-between' as const,
		},
		text:
		{
			...theme.typography.bodyText,

			color: theme.colors.neutral.primary,
		},
	}
);



const HIDE_AFTER_MS = 30_000;



function groupNumber(value: string): string { return value.replace(/\s+/g, '').replace(/(.{4})/g, '$1 ').trim(); }



function CardDetailsScreen()
{
	const { translate } = useTranslation();

	const styles = useThemedStyles(createStyles);
	const action = useAction();

	const { card, account, display, pending, error, api } = useCard();

	const [password, setPassword] = useState('');
	const [secrets, setSecrets] = useState<CardSecrets | null>(null);

	const generation = useRef(0);

	const hide = useCallback(() => { generation.current += 1; setSecrets(null); setPassword(''); }, []);

	useFocusEffect
	(
		useCallback
		(
			() =>
			{
				const listener = AppState.addEventListener('change', (state) => { if (state !== 'active') { hide(); } });

				return () => { listener.remove(); hide(); };
			},
			[hide]
		)
	);

	useEffect
	(
		() =>
		{
			if (!secrets) { return; }

			const timer = setTimeout(hide, HIDE_AFTER_MS);

			return () => clearTimeout(timer);
		},
		[secrets, hide]
	);

	const reveal = () => void action.run
	(
		async () =>
		{
			if (!card) { return; }

			const current = ++generation.current;
			const result = await api.requisites(card.id, password);

			if (current !== generation.current) { return; }

			setSecrets(result);
			setPassword('');
		}
	);

	return (
		<Screen title={translate('cardDetails.title')}>
			<Message error={error || action.error}/>
			{pending && !card && <Loader overlay/>}

			<Text style={styles.note}>{translate('cardDetails.privacy')}</Text>

			{display && <BankCard {...display} maskedNumber={secrets ? groupNumber(secrets.number) : display.maskedNumber}/>}

			{card && (
				<View style={styles.panel}>
					{
						secrets
							?
							<>
								<Text style={styles.small}>{translate('cardDetails.number')}</Text>
								<Text selectable style={styles.value}>{groupNumber(secrets.number)}</Text>

								<View style={styles.row}>
									<Text style={styles.text}>{`${translate('cardDetails.expires')} ${String(secrets.expiryMonth).padStart(2, '0')}/${String(secrets.expiryYear).slice(-2)}`}</Text>
									<Text selectable style={styles.text}>{`${translate('cardDetails.cvv')} ${secrets.cvv}`}</Text>
								</View>

								<Text style={styles.small}>{translate('cardDetails.autoHide')}</Text>
								<Button title={translate('cardDetails.hide')} secondary onPress={hide}/>
							</>
							:
							<>
								<Text style={styles.small}>{translate('cardDetails.passwordHint')}</Text>
								<Field label={translate('cardDetails.password')} value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" autoComplete="current-password"/>
								<Button title={translate('cardDetails.reveal')} disabled={action.busy || password.length === 0} onPress={reveal}/>
							</>
					}
				</View>
			)}

			{account && (
				<View>
					<Text style={styles.small}>{translate('cardDetails.iban')}</Text>
					<Text selectable style={styles.text}>{account.iban}</Text>
				</View>
			)}

			{!secrets && <Text style={styles.small}>{translate('cardDetails.hidden')}</Text>}
		</Screen>
	);
}



export { CardDetailsScreen };
