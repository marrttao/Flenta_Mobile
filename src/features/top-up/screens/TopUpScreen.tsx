import { useState } from 'react';
import type { AppTheme } from '../../theme/types';

import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Button, Field, Loader, Message, Screen, useAction, useToast } from '../../../components/ui';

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



function TopUpScreen()
{
	const { translate } = useTranslation();
	const { showToast } = useToast();

	const styles = useThemedStyles(createStyles);
	const action = useAction();

	const banking = useBanking();

	const [amount, setAmount] = useState('');
	const [account, setAccount] = useState('');

	const accountId = banking.accounts.some((item) => item.id === account) ? account : banking.accounts[0]?.id ?? '';

	const submit = () => void action.run
	(
		async () =>
		{
			const outcome = describeTransaction(await banking.api.topUp(accountId, parseAmount(amount)));
			if (!outcome.ok) { throw new Error(outcome.error); }

			showToast({ type: 'success', title: translate('topUp.done') });
			await banking.reload();
			router.back();
		}
	);

	return (
		<Screen title={translate('topUp.title')}>
			<Message error={banking.error || action.error}/>
			{banking.pending && !banking.loaded && <Loader overlay/>}

			{
				banking.loaded && banking.accounts.length === 0
					? <Text style={styles.text}>{translate('topUp.noAccounts')}</Text>
					:
					<View style={styles.panel}>
						<Text style={styles.text}>{translate('topUp.hint')}</Text>

						<AccountChips label={translate('topUp.account')} accounts={banking.accounts} value={accountId} onChange={setAccount}/>
						<Field label={translate('topUp.amount')} value={amount} onChangeText={setAmount} keyboardType="decimal-pad"/>

						<Button title={translate('topUp.submit')} disabled={action.busy || !accountId || amount.trim() === ''} onPress={submit}/>
					</View>
			}
		</Screen>
	);
}



export { TopUpScreen };
