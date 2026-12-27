/** A missing explicit selection must never target a different card. */
export function selectCard<T extends { id: string }>(cards: readonly T[], id?: string | string[]): T | undefined {
  if (id === undefined) return cards[0];
  return typeof id === 'string' ? cards.find(card => card.id === id) : undefined;
}
