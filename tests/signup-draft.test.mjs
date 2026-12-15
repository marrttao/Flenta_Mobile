import test from 'node:test';
import assert from 'node:assert/strict';
import { parseStoredDraft, toPersisted, DRAFT_TTL_MS } from '../src/features/auth/utils/signUpDraft.ts';

const draft = { fullName: 'Name', dateOfBirth: '2000-01-01T00:00:00.000Z', phone: '+380501234567', email: 'a@example.test' };
const now = 1_800_000_000_000;

test('fresh signup drafts retain only approved fields, never tax numbers or passwords', () => {
  const privateDraft = { ...draft, taxNumber: 'private', password: 'secret' };
  assert.deepEqual(toPersisted(privateDraft), draft);
  assert.deepEqual(parseStoredDraft({ savedAt: now, draft: privateDraft }, now), draft);
  assert.deepEqual(parseStoredDraft({ savedAt: now, draft: { ...draft, dateOfBirth: null } }, now), { ...draft, dateOfBirth: null });
});

test('expired, future and non-finite draft timestamps are rejected', () => {
  for (const savedAt of [now - DRAFT_TTL_MS - 1, now + 1, Infinity, NaN, 'yesterday']) {
    assert.equal(parseStoredDraft({ savedAt, draft }, now), null);
  }
  assert.deepEqual(parseStoredDraft({ savedAt: now - DRAFT_TTL_MS, draft }, now), draft);
});

test('corrupt signup data cannot enter controlled form fields', () => {
  for (const value of [null, [], 42, {}, { savedAt: now }, { savedAt: now, draft: [] },
    ...[{ fullName: {} }, { phone: null }, { email: 42 }, { dateOfBirth: 'invalid' }, { dateOfBirth: {} }]
      .map(patch => ({ savedAt: now, draft: { ...draft, ...patch } }))]) {
    assert.equal(parseStoredDraft(value, now), null);
  }
});
