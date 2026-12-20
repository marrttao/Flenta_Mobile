import test from 'node:test';
import assert from 'node:assert/strict';
import { selectCard } from '../src/features/cards/utils/selectCard.ts';

test('an explicit missing card never falls back to another account card', () => {
  const cards = [{ id: 'first' }, { id: 'second' }];
  assert.equal(selectCard(cards, 'second'), cards[1]);
  for (const id of ['removed-card', '', ['first', 'second']]) assert.equal(selectCard(cards, id), undefined);
  assert.equal(selectCard(cards), cards[0]);
  assert.equal(selectCard([], 'first'), undefined);
  assert.equal(selectCard([]), undefined);
});
