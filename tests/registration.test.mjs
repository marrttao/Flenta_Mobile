import test from 'node:test';
import assert from 'node:assert/strict';
import { createAuthApi } from '../src/features/auth/api/authApi.ts';

test('pending registration confirms the email with its own code, not with password recovery', async () => {
  const calls = [];
  const api = createAuthApi(async (path, options) => { calls.push([path, options.body]); return { requiresEmailConfirmation: true, session: null }; });
  assert.equal((await api.registerPending({ email: 'a@example.test' })).session, null);
  await api.verifyRegistration('a@example.test', '123456');
  await api.resendRegistration('a@example.test');
  assert.deepEqual(calls.slice(1), [
    ['/api/auth/register-pending/verify', { email: 'a@example.test', code: '123456' }],
    ['/api/auth/register-pending/resend', { email: 'a@example.test' }],
  ]);
});
