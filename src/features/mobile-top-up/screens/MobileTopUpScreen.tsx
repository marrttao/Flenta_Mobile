import { useState } from 'react';
import type { AppTheme } from '../../theme/types';

import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Button, Field, Loader, Message, Screen, useAction, useToast } from '../../../components/ui';

import { ValidationError } from '@/api/errors';

import { useTranslation } from '../../localization';
import { useThemedStyles } from '../../theme/hooks/useThemedStyles';

import { AccountChips } from '../../banking/components/AccountChips';
import { useBanking } from '../../banking/hooks/useBanking';
import { parseAmount } from '../../banking/utils/money';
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
	}
);



const PHONE_PATTERN = /^\+\d{10,15}$/;



function MobileTopUpScreen()
{
	const { translate } = useTranslation();
	const { showToast } = useToast();

	const styles = useThemedStyles(createStyles);
	const action = useAction();

	const banking = useBanking();

	const [phone, setPhone] = useState('+380');
	const [amount, setAmount] = useState('');
	const [account, setAccount] = useState('');

	const accountId = banking.accounts.some((item) => item.id === account) ? account : banking.accounts[0]?.id ?? '';

	const pay = () => void action.run
	(
		async () =>
		{
			const reference = phone.replace(/[\s()-]/g, '');

			if (!PHONE_PATTERN.test(reference)) { throw new ValidationError('phone.invalid', translate('mobileTopUp.invalidPhone')); }

			const outcome = describeTransaction(await banking.api.mobileTopUp(accountId, reference, parseAmount(amount)));
			if (!outcome.ok) { throw new Error(outcome.error); }

			showToast({ type: 'success', title: translate('mobileTopUp.done') });
			router.back();
		}
	);

	return (
		<Screen title={translate('mobileTopUp.title')}>
			<Message error={banking.error || action.error}/>
			{banking.pending && !banking.loaded && <Loader overlay/>}

			{
				banking.loaded && banking.accounts.length === 0
					? <Text style={styles.text}>{translate('mobileTopUp.noAccounts')}</Text>
					:
					<View style={styles.panel}>
						<Field label={translate('mobileTopUp.phone')} value={phone} onChangeText={setPhone} keyboardType="phone-pad" autoComplete="tel"/>
						<AccountChips label={translate('mobileTopUp.account')} accounts={banking.accounts} value={accountId} onChange={setAccount}/>
						<Field label={translate('mobileTopUp.amount')} value={amount} onChangeText={setAmount} keyboardType="decimal-pad"/>

						<Button title={translate('mobileTopUp.pay')} disabled={action.busy || !accountId || amount.trim() === ''} onPress={pay}/>
					</View>
			}
		</Screen>
	);
}



export { MobileTopUpScreen };
