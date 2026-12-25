const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateDays, calculatePrice, MULTI_DAY_MIN_DAYS } = require('../src/pricing');

test('half-day booking uses the half-day guide price', function () {
  const booking = { start_date: '2027-01-10', end_date: '2027-01-10', session: 'morning' };
  assert.equal(calculatePrice(booking, { price_half_day: 27.5 }), 27.5);
});

test('single full-day booking uses the full-day price', function () {
  const booking = { start_date: '2027-01-10', end_date: '2027-01-10', session: 'full_day' };
  assert.equal(calculatePrice(booking, { price_full_day: 42, multi_day_discount_percent: 15 }), 42);
});

test('two full days do not receive the multi-day discount', function () {
  const booking = { start_date: '2027-01-10', end_date: '2027-01-11', session: 'full_day' };
  assert.equal(calculatePrice(booking, { price_full_day: 40, multi_day_discount_percent: 10 }), 80);
});

test('three full days receive the multi-day discount', function () {
  const booking = { start_date: '2027-01-10', end_date: '2027-01-12', session: 'full_day' };
  assert.equal(MULTI_DAY_MIN_DAYS, 3);
  assert.equal(calculatePrice(booking, { price_full_day: 50, multi_day_discount_percent: 10 }), 135);
});

test('zero percent discount leaves the full-day total unchanged', function () {
  const booking = { start_date: '2027-01-10', end_date: '2027-01-12', session: 'full_day' };
  assert.equal(calculatePrice(booking, { price_full_day: 33.33, multi_day_discount_percent: 0 }), 99.99);
});

test('price is rounded to two decimal places and dates use UTC day counts', function () {
  const booking = { start_date: '2027-01-10', end_date: '2027-01-12', session: 'full_day' };
  assert.equal(calculatePrice(booking, { price_full_day: 19.99, multi_day_discount_percent: 15 }), 50.97);
  assert.equal(calculateDays('2027-01-10', '2027-01-12'), 3);
});
