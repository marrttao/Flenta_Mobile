/** Only use the first card when no route selection was supplied. */
export function selectCard<T extends { id: string }>(cards: readonly T[], id?: string | string[]): T | undefined {
  if (id === undefined) return cards[0];
  return typeof id === 'string' ? cards.find(card => card.id === id) : undefined;
}
