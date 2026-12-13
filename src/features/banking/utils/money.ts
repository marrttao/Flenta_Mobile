import { ValidationError } from '../../../api/errors.ts';

export function parseAmount(value: string) {
  const text = value.trim().replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(text)) {
    throw new ValidationError(
      'amount.invalid_precision',
      'Specify the amount with a precision of up to two decimal places.',
    );
  }
  const amount = Number(text);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 10_000_000_000) {
    throw new ValidationError(
      'amount.out_of_range',
      'The amount must be greater than zero and cannot exceed 10,000,000,000.',
    );
  }
  return amount;
}

export function money(value: number, currency: string) {
  return `${value.toFixed(2)} ${currency}`;
}
