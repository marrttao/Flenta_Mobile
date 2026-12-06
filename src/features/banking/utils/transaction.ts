import type { Transaction } from '../types';
import { money } from './money';

export type TransactionOutcome =
  | { ok: true; message: string }
  | { ok: false; error: string };

export function describeTransaction(value: Transaction): TransactionOutcome {
  if (value.status !== 'Completed') {
    return {
      ok: false,
      error: value.failureCode
        ? `Operation rejected: ${value.failureCode}`
        : `Operation status: ${value.status}`,
    };
  }
  return { ok: true, message: `Operation completed: ${money(value.amount, value.currency)}.` };
}