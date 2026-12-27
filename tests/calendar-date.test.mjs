import test from 'node:test';
import assert from 'node:assert/strict';
import { parseLocalDate } from '../src/features/transactions/utils/date.ts';
import { localDate } from '../src/features/finance/utils/date.ts';

test('selected calendar dates survive round trips on either side of UTC', () => {
  const previous = process.env.TZ;
  try {
    for (const zone of ['Europe/Kyiv', 'America/Los_Angeles', 'Pacific/Kiritimati']) {
      process.env.TZ = zone;
      for (const day of ['2026-01-01', '2026-03-29', '2026-10-25', '2028-02-29']) {
        assert.equal(localDate(parseLocalDate(day)), day, `${zone}: ${day}`);
      }
      assert.equal(localDate(new Date(2026, 0, 1, 0, 30)), '2026-01-01');
    }
  } finally {
    if (previous === undefined) delete process.env.TZ;
    else process.env.TZ = previous;
  }
});

test('invalid date parameters fall back instead of creating invalid calendar values', () => {
  for (const value of [undefined, '', 'invalid', '2026-02-30', '2026-13-01', '2026-00-01', '2026-01-00', '2026-1-01', '2026-01-01T00:00:00Z']) {
    assert.equal(parseLocalDate(value), null);
  }
});
