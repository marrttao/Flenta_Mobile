import type { Card } from '../../banking/types';



/** Backend returns an already masked number; only the trailing digits are ever shown. */
function lastDigits(card: Pick<Card, 'maskedNumber'>): string
{
	return card.maskedNumber.replace(/\D/g, '').slice(-4);
}

function maskedLabel(card: Pick<Card, 'maskedNumber'>): string
{
	return `••••  ••••  ••••  ${lastDigits(card)}`;
}

function isBlocked(card: Pick<Card, 'status'>): boolean
{
	return card.status === 'Blocked';
}

function isClosed(card: Pick<Card, 'status'>): boolean
{
	return card.status === 'Closed';
}



export { lastDigits, maskedLabel, isBlocked, isClosed };
