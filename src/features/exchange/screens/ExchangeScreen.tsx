import { useMemo, useState } from 'react';
import type { AppTheme } from '../../theme/types';

import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Button, Field, Loader, Message, Screen, useAction, useToast } from '../../../components/ui';

import { useAuth } from '../../auth/providers/AuthProvider';
import { useFormatters, useTranslation } from '../../localization';
import { useThemedStyles } from '../../theme/hooks/useThemedStyles';

import { AccountChips } from '../../banking/components/AccountChips';
import { useBanking } from '../../banking/hooks/useBanking';
import { parseAmount } from '../../banking/utils/money';
import { describeTransaction } from '../../banking/utils/transaction';

import { createFinanceApi } from '../../finance/api/financeApi';
import type { ExchangeQuote, Rates } from '../../finance/types';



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
		panel:
		{
			gap: theme.spacing.lg,

			padding: theme.spacing.lg,

			borderRadius: theme.radii.xl,
			backgroundColor: theme.colors.neutral.base,
		},
		row:
		{
			flexDirection: 'row' as const,
			justifyContent: 'space-between' as const,
		},
		label:
		{
			...theme.typography.secondaryLabel,

			color: theme.colors.neutral.secondary,
		},
		value:
		{
			...theme.typography.bodyText,
			fontFamily: theme.typography.buttonText.fontFamily,

			color: theme.colors.neutral.primary,
		},
		rates:
		{
			flexDirection: 'row' as const,
			flexWrap: 'wrap' as const,
			gap: theme.spacing.md,
		},
		rate:
		{
			minWidth: 120,
			flexGrow: 1,

			gap: theme.spacing.xs,

			padding: theme.spacing.lg,

			borderRadius: theme.radii.xl,
			backgroundColor: theme.colors.neutral.base,
		},
	}
);



function ExchangeScreen()
{
	const { translate } = useTranslation();
	const { formatAmount, formatRate } = useFormatters();
	const { request } = useAuth();
	const { showToast } = useToast();

	const styles = useThemedStyles(createStyles);
	const action = useAction();

	const api = useMemo(() => createFinanceApi(request), [request]);
	const banking = useBanking();

	const [from, setFrom] = useState('');
	const [to, setTo] = useState('');
	const [amount, setAmount] = useState('');
	const [rates, setRates] = useState<Rates | null>(null);
	const [quote, setQuote] = useState<{ fingerprint: string; value: ExchangeQuote } | null>(null);

	const accounts = banking.accounts;
	const fromId = accounts.some((account) => account.id === from) ? from : accounts[0]?.id ?? '';
	const source = accounts.find((account) => account.id === fromId);
	const targets = accounts.filter((account) => account.id !== fromId && account.currency !== source?.currency);
	const toId = targets.some((account) => account.id === to) ? to : targets[0]?.id ?? '';
	const target = accounts.find((account) => account.id === toId);

	const fingerprint = JSON.stringify([fromId, toId, amount]);
	const current = quote?.fingerprint === fingerprint ? quote.value : null;

	const loadRates = () => void api.rates().then(setRates).catch(() => setRates(null));

	const getQuote = () => void action.run
	(
		async () =>
		{
			setQuote({ fingerprint, value: await api.quote(fromId, toId, parseAmount(amount)) });
			loadRates();
		}
	);

	const confirm = () => void action.run
	(
		async () =>
		{
			if (!current) { return; }

			const outcome = describeTransaction(await api.exchange(current.id));
			if (!outcome.ok) { throw new Error(outcome.error); }

			setQuote(null);
			setAmount('');
			await banking.reload();

			showToast({ type: 'success', title: translate('exchange.done') });
			router.back();
		}
	);

	return (
		<Screen title={translate('exchange.title')}>
			<Message error={banking.error || action.error}/>
			{banking.pending && !banking.loaded && <Loader overlay/>}

			<View style={styles.intro}>
				<Text style={styles.eyebrow}>{translate('exchange.eyebrow')}</Text>
				<Text style={styles.heading}>{translate('exchange.heading')}</Text>
				<Text style={styles.text}>{translate('exchange.text')}</Text>
			</View>

			{rates && (
				<View style={styles.rates}>
					{Object.entries(rates.uahPerUnit).map(([code, rate]) => <View key={code} style={styles.rate}><Text style={styles.label}>{`${code}/UAH`}</Text><Text style={styles.value}>{formatRate(rate)}</Text></View>)}
				</View>
			)}

			{
				banking.loaded && targets.length === 0
					? <Text style={styles.text}>{translate('exchange.needTwo')}</Text>
					:
					<View style={styles.panel}>
						<AccountChips label={translate('exchange.from')} accounts={accounts} value={fromId} onChange={setFrom}/>
						<AccountChips label={translate('exchange.to')} accounts={targets} value={toId} onChange={setTo}/>

						<Field label={`${translate('exchange.amount')}${source ? `, ${source.currency}` : ''}`} value={amount} onChangeText={setAmount} keyboardType="decimal-pad"/>

						{
							current && target && (
								<View style={{ gap: 8 }}>
									<View style={styles.row}><Text style={styles.label}>{translate('exchange.rate')}</Text><Text style={styles.value}>{formatRate(current.rate)}</Text></View>
									<View style={styles.row}><Text style={styles.label}>{translate('exchange.fee')}</Text><Text style={styles.value}>{`${formatAmount(current.fee)} ${source?.currency ?? ''}`}</Text></View>
									<View style={styles.row}><Text style={styles.label}>{translate('exchange.receive')}</Text><Text style={styles.value}>{`${formatAmount(current.receivedAmount)} ${current.destinationCurrency}`}</Text></View>
								</View>
							)
						}

						{
							current
								? <Button title={translate('exchange.confirm')} disabled={action.busy} onPress={confirm}/>
								: <Button title={translate('exchange.getQuote')} disabled={action.busy || !fromId || !toId || amount.trim() === ''} onPress={getQuote}/>
						}
					</View>
			}
		</Screen>
	);
}



export { ExchangeScreen };
