import { useState } from 'react';
import type { AppTheme } from '../../theme/types';

import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Button, Field, Loader, Message, Screen, Segmented, useAction, useToast } from '../../../components/ui';

import { useTranslation } from '../../localization';
import { useThemedStyles } from '../../theme/hooks/useThemedStyles';

import { AccountChips } from '../../banking/components/AccountChips';
import { useBanking } from '../../banking/hooks/useBanking';
import type { TransferQuote } from '../../banking/types';
import { money, parseAmount } from '../../banking/utils/money';
import { describeTransaction } from '../../banking/utils/transaction';



const createStyles = (theme: AppTheme) =>
(
	{
		panel:
		{
			gap: theme.spacing.lg,

			padding: theme.spacing.lg,

			borderRadius: theme.radii.xl,
			backgroundColor: theme.colors.neutral.base,
		},
		text:
		{
			...theme.typography.bodyText,

			color: theme.colors.neutral.secondary,
		},
		error:
		{
			...theme.typography.bodyText,

			color: theme.colors.feedback.color.error,
		},
		row: { flexDirection: 'row' as const, justifyContent: 'space-between' as const },
		value: { ...theme.typography.bodyText, color: theme.colors.neutral.primary },
	}
);



type Mode = 'iban' | 'own';



function TransferScreen()
{
	const { translate } = useTranslation();
	const { showToast } = useToast();

	const styles = useThemedStyles(createStyles);
	const action = useAction();

	const banking = useBanking();

	const [mode, setMode] = useState<Mode>('iban');
	const [source, setSource] = useState('');
	const [target, setTarget] = useState('');
	const [iban, setIban] = useState('');
	const [amount, setAmount] = useState('');
	const [quote, setQuote] = useState<{ fingerprint: string; value: TransferQuote } | null>(null);

	const sourceId = banking.accounts.some((item) => item.id === source) ? source : banking.accounts[0]?.id ?? '';
	const others = banking.accounts.filter((item) => item.id !== sourceId);
	const targetId = others.some((item) => item.id === target) ? target : others[0]?.id ?? '';

	const byIban = mode === 'iban';
	const destination = byIban ? iban.trim() : targetId;

	const fingerprint = JSON.stringify([sourceId, amount, mode, destination]);
	const current = quote?.fingerprint === fingerprint ? quote.value : null;

	const calculate = () => void action.run
	(
		async () =>
		{
			const value = await banking.api.quote({ sourceAccountId: sourceId, amount: parseAmount(amount), byIban });
			setQuote({ fingerprint, value });
		}
	);

	const send = () => void action.run
	(
		async () =>
		{
			const body = { sourceAccountId: sourceId, amount: parseAmount(amount), ...(byIban ? { iban: iban.trim() } : { destinationAccountId: targetId }) };

			const outcome = describeTransaction(await banking.api.transfer(byIban, body));
			if (!outcome.ok) { throw new Error(outcome.error); }

			showToast({ type: 'success', title: translate('transfer.done') });
			await banking.reload();
			router.back();
		}
	);

	return (
		<Screen title={translate('transfer.title')}>
			<Message error={banking.error || action.error}/>
			{banking.pending && !banking.loaded && <Loader overlay/>}

			{
				banking.loaded && banking.accounts.length === 0
					? <Text style={styles.text}>{translate('transfer.noAccounts')}</Text>
					:
					<View style={styles.panel}>
						<Segmented<Mode> value={mode} onChange={setMode} options={[{ value: 'iban', label: translate('transfer.byIban') }, { value: 'own', label: translate('transfer.ownAccounts') }]}/>

						<AccountChips label={translate('transfer.from')} accounts={banking.accounts} value={sourceId} onChange={setSource}/>

						{
							byIban
								? <Field label={translate('transfer.iban')} value={iban} onChangeText={setIban} autoCapitalize="characters"/>
								: others.length === 0
									? <Text style={styles.text}>{translate('transfer.needTwo')}</Text>
									: <AccountChips label={translate('transfer.to')} accounts={others} value={targetId} onChange={setTarget}/>
						}

						<Field label={translate('transfer.amount')} value={amount} onChangeText={setAmount} keyboardType="decimal-pad"/>

						{
							current
								?
								<>
									<View style={styles.row}><Text style={styles.text}>{translate('transfer.fee')}</Text><Text style={styles.value}>{money(current.fee, current.currency)}</Text></View>
									<View style={styles.row}><Text style={styles.text}>{translate('transfer.total')}</Text><Text style={styles.value}>{money(current.total, current.currency)}</Text></View>

									{!current.sufficientFunds && <Text style={styles.error}>{translate('transfer.insufficient')}</Text>}

									<Button title={translate('transfer.confirm')} disabled={action.busy || !current.sufficientFunds} onPress={send}/>
								</>
								: <Button title={translate('transfer.quote')} disabled={action.busy || !sourceId || !destination || amount.trim() === ''} onPress={calculate}/>
						}
					</View>
			}
		</Screen>
	);
}



export { TransferScreen };
