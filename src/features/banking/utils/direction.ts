import type { IconName } from '../../../components/ui';
import type { Account, Transaction } from '../types';



type Direction = 'income' | 'expense' | 'neutral';



/** The backend has no direction field, so it is derived from which of the user's accounts take part. */
function transactionDirection(transaction: Transaction, accounts: readonly Account[]): Direction
{
	const own = new Set(accounts.map((account) => account.id));

	const fromOwn = transaction.sourceAccountId !== null && own.has(transaction.sourceAccountId);
	const toOwn = transaction.destinationAccountId !== null && own.has(transaction.destinationAccountId);

	if (fromOwn && toOwn) { return 'neutral'; }
	if (toOwn) { return 'income'; }
	if (fromOwn) { return 'expense'; }

	return transaction.kind === 'TopUp' || transaction.kind === 'Compensation' ? 'income' : 'expense';
}

function transactionIcon(kindOrCategory: string): IconName
{
	switch (kindOrCategory)
	{
		case 'Groceries': return 'bag';
		case 'Shopping': return 'wallet';
		case 'Bills': return 'sliders';
		case 'Transport': return 'truck';
		case 'Entertainment': return 'music';
		case 'Salary': return 'arrow-down-left';
		case 'Transfer': return 'swap';
		case 'Other': return 'card';

		case 'TopUp': return 'arrow-down-left';
		case 'InternalTransfer':
		case 'IbanTransfer':
		case 'CardTransfer': return 'arrow-up-right';
		case 'Purchase': return 'bag';
		case 'Exchange': return 'swap';
		case 'MobileTopUp': return 'phone';
		case 'SavingsDeposit':
		case 'SavingsWithdrawal': return 'coins';
		default: return 'card';
	}
}



export type { Direction };

export { transactionDirection, transactionIcon };