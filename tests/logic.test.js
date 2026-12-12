import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isInternationalDestination,
  computeTripStats,
  sanitizeTripInput,
} from '../server/logic.js';
import { extractJsonFromText } from '../server/geminiClient.js';
import { checkBudgetFeasibility } from '../src/utils/tripHelpers.js';

test('isInternationalDestination detects outside_india mode and international place names', () => {
  assert.equal(
    isInternationalDestination({ destinationMode: 'outside_india' }),
    true
  );
  assert.equal(isInternationalDestination({ destinationMode: 'india' }), false);
  assert.equal(
    isInternationalDestination({
      destinationMode: 'specific',
      specificPlace: 'Bali, Indonesia',
    }),
    true
  );
  assert.equal(
    isInternationalDestination({
      destinationMode: 'specific',
      specificPlace: 'Manali',
    }),
    false
  );
});

test('sanitizeTripInput overrides train/bus to flight for international trips', () => {
  const { sanitized, stats } = sanitizeTripInput({
    destinationMode: 'outside_india',
    mainTransit: 'train',
    adults: 2,
    children: 1,
    flexibleDays: 6,
    budgetScope: 'per_person',
    budgetAmount: 30000,
  });

  assert.equal(stats.isInternational, true);
  assert.equal(stats.totalPeople, 3);
  assert.equal(stats.totalBudget, 90000);
  assert.equal(sanitized.mainTransit, 'flight');
});

test('computeTripStats calculates exact date duration properly', () => {
  const stats = computeTripStats({
    dateMode: 'exact',
    startDate: '2026-12-20',
    endDate: '2026-12-24',
    adults: 2,
    children: 0,
    budgetScope: 'total',
    budgetAmount: 40000,
  });

  assert.equal(stats.days, 5);
  assert.equal(stats.nights, 4);
  assert.equal(stats.perPersonBudget, 20000);
});

test('extractJsonFromText handles plain JSON and fenced JSON', () => {
  const fenced = '```json\n{"ok": true, "days": [1, 2]}\n```';
  const parsed = extractJsonFromText(fenced);
  assert.deepEqual(parsed, { ok: true, days: [1, 2] });
});

test('checkBudgetFeasibility warns when budget is too low for flight trip', () => {
  const warning = checkBudgetFeasibility({
    destinationMode: 'specific',
    specificPlace: 'Goa',
    dateMode: 'flexible',
    flexibleDays: 5,
    adults: 2,
    children: 0,
    budgetScope: 'total',
    budgetAmount: 15000,
    mainTransit: 'flight',
  });

  assert.ok(warning);
  assert.ok(warning.fixes.some((f) => f.id === 'switch_train'));
  assert.ok(warning.fixes.some((f) => f.id === 'shorter_days'));
});
