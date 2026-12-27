import test from 'node:test';
import assert from 'node:assert/strict';
import { selectCard } from '../src/features/cards/utils/selectCard.ts';

test('a missing card ID cannot select another card for a sensitive action', () => {
  const cards = [{ id: 'first' }, { id: 'second' }];
  assert.equal(selectCard(cards, 'second'), cards[1]);
  for (const id of ['removed', '', ['first', 'second']]) assert.equal(selectCard(cards, id), undefined);
  assert.equal(selectCard(cards), cards[0]);
  assert.equal(selectCard([]), undefined);
});
