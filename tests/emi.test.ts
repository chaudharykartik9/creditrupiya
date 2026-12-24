import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculateEmi, formatRupees, parseNumber, readForm } from '../src/lib/emi.ts';

test('₹5,00,000 at 12% for 60 months is ₹11,122 a month', () => {
  const emi = calculateEmi(500000, 12, 60);
  assert.equal(formatRupees(emi.monthly), '₹11,122');
  assert.equal(formatRupees(emi.totalPayment), '₹6,67,333');
  assert.equal(formatRupees(emi.totalInterest), '₹1,67,333');
});

test('0% interest divides the amount evenly', () => {
  assert.deepEqual(calculateEmi(120000, 0, 12), { monthly: 10000, totalInterest: 0, totalPayment: 120000 });
});

test('a very small rate stays close to the 0% result', () => {
  assert.ok(Math.abs(calculateEmi(120000, 1e-9, 12).monthly - 10000) < 0.01);
});

test('reads Indian number formats and rejects anything else', () => {
  assert.equal(parseNumber('₹ 5,00,000'), 500000);
  assert.equal(parseNumber('12.5%'), 12.5);
  for (const bad of ['', 'abc', '-5', '1e5', '1.2.3', '.']) assert.equal(parseNumber(bad), null, bad);
});

test('years and months give the same result', () => {
  const base = { amount: '5,00,000', rate: '12' };
  assert.deepEqual(readForm({ ...base, period: '5' }, 'years'), readForm({ ...base, period: '60' }, 'months'));
});

test('invalid input names each field to fix', () => {
  const out = readForm({ amount: '0', rate: '101', period: '' }, 'months');
  assert.ok('errors' in out);
  assert.deepEqual(Object.keys(out.errors), ['amount', 'rate', 'period']);
});
