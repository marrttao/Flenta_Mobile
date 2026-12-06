import { ValidationError } from '@/api/errors';

export function parseDeadline(value: string) {
  if (!value.trim()) return null;
  const text = value.trim();
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(text) ||
    !Number.isFinite(Date.parse(text)) ||
    new Date(text).toISOString().slice(0, 10) !== text
  ) {
    throw new ValidationError('date.invalid_format', 'Date must be in YYYY-MM-DD format.');
  }
  return text;
}

export function localDate(value = new Date()) {
  return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`;
}