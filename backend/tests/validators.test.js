const test = require('node:test');
const assert = require('node:assert/strict');
const {
  ERROR_CODES,
  isValidDate,
  todayInCambodia,
  validateBooking,
  validateDestination,
  validateGuide,
  validateReview
} = require('../src/validators');

const existingProvincePool = {
  execute: async function () {
    return [[{ id: 1 }]];
  }
};

test('destination validator trims strings and accepts optional bilingual fields', async function () {
  const result = await validateDestination({
    name: '  Test Place ',
    name_km: ' ទីតាំង ',
    province_id: 1,
    category: 'nature',
    description: ' Description ',
    description_km: ' ពិពណ៌នា ',
    image_url: '',
    map_url: 'https://example.test/map'
  }, existingProvincePool);

  assert.equal(result.error, undefined);
  assert.equal(result.value.name, 'Test Place');
  assert.equal(result.value.name_km, 'ទីតាំង');
  assert.equal(result.value.description_km, 'ពិពណ៌នា');
  assert.equal(result.value.image_url, null);
});

test('destination validator returns the first validation failure', async function () {
  const result = await validateDestination({}, existingProvincePool);
  assert.equal(result.code, ERROR_CODES.NAME_REQUIRED);
});

test('review validator rejects fractional ratings and trims the author name', function () {
  assert.equal(validateReview({ author_name: 'Guest', rating: 4.5 }).code, ERROR_CODES.RATING_INVALID);
  assert.equal(
    validateReview({ author_name: '  Guest  ', rating: 5 }).value.author_name,
    'Guest'
  );
});

test('guide validator requires a list of supported language codes', async function () {
  const guide = {
    full_name: 'Demo Guide',
    province_id: 1,
    languages: ['km', 'en'],
    years_experience: 2,
    bio_en: 'A guide bio.',
    price_half_day: 20,
    price_full_day: 30
  };
  const valid = await validateGuide(guide, existingProvincePool, false);
  assert.equal(valid.error, undefined);
  assert.equal(valid.value.languages_csv, 'km,en');

  const invalid = await validateGuide(
    { ...guide, languages: ['km', 'xx'] },
    existingProvincePool,
    false
  );
  assert.equal(invalid.code, ERROR_CODES.LANGUAGES_INVALID);
});

test('guide validator rejects invalid experience, prices, discounts, and missing biography', async function () {
  const guide = {
    full_name: 'Demo Guide',
    province_id: 1,
    languages: ['km'],
    years_experience: 2,
    bio_en: 'A guide bio.',
    price_half_day: 20,
    price_full_day: 30,
    multi_day_discount_percent: 10
  };
  assert.equal(
    (await validateGuide({ ...guide, years_experience: 61 }, existingProvincePool, false)).code,
    ERROR_CODES.EXPERIENCE_INVALID
  );
  assert.equal(
    (await validateGuide({ ...guide, price_half_day: 1001 }, existingProvincePool, false)).code,
    ERROR_CODES.PRICE_INVALID
  );
  assert.equal(
    (await validateGuide({ ...guide, price_full_day: 19 }, existingProvincePool, false)).code,
    ERROR_CODES.PRICE_ORDER_INVALID
  );
  assert.equal(
    (await validateGuide({ ...guide, multi_day_discount_percent: 51 }, existingProvincePool, false)).code,
    ERROR_CODES.DISCOUNT_INVALID
  );
  assert.equal(
    (await validateGuide({ ...guide, bio_en: '  ' }, existingProvincePool, false)).code,
    ERROR_CODES.BIO_REQUIRED
  );
});

test('booking validator checks date format, past dates, order, and half-day duration', function () {
  const base = {
    guide_id: 1,
    destination_id: 1,
    customer_name: 'Guest',
    customer_phone: '+855 12 345 678',
    group_size: 2,
    start_date: '2027-01-10',
    session: 'morning'
  };
  assert.equal(isValidDate('2027-02-29'), false);
  assert.equal(validateBooking({ ...base, start_date: '2026-12-18' }, '2026-12-19').code, ERROR_CODES.DATE_IN_PAST);
  assert.equal(
    validateBooking({ ...base, end_date: '2027-01-11' }, '2026-12-19').code,
    ERROR_CODES.HALF_DAY_SINGLE_DAY
  );
  assert.equal(
    validateBooking({ ...base, end_date: '2027-01-09' }, '2026-12-19').code,
    ERROR_CODES.DATE_ORDER_INVALID
  );
});

test('booking validator returns the first missing field and checks contact and group limits', function () {
  const base = {
    guide_id: 1,
    destination_id: 1,
    customer_name: 'Guest',
    customer_phone: '+855 12 345 678',
    group_size: 2,
    start_date: '2027-01-10',
    session: 'full_day'
  };
  assert.equal(validateBooking({}, '2026-12-19').code, ERROR_CODES.GUIDE_REQUIRED);
  assert.equal(validateBooking({ ...base, customer_name: ' ' }, '2026-12-19').code, ERROR_CODES.CUSTOMER_NAME_REQUIRED);
  assert.equal(validateBooking({ ...base, customer_phone: '123-ABC' }, '2026-12-19').code, ERROR_CODES.PHONE_INVALID);
  assert.equal(validateBooking({ ...base, customer_email: 'not-an-email' }, '2026-12-19').code, ERROR_CODES.EMAIL_INVALID);
  assert.equal(validateBooking({ ...base, group_size: 16 }, '2026-12-19').code, ERROR_CODES.GROUP_SIZE_INVALID);
  assert.equal(validateBooking({ ...base, start_date: '2027-12-20' }, '2026-12-19').code, ERROR_CODES.DATE_TOO_FAR);
  assert.equal(validateBooking({ ...base, end_date: '2027-01-24' }, '2026-12-19').code, ERROR_CODES.BOOKING_TOO_LONG);
  assert.equal(validateBooking({ ...base, session: 'evening' }, '2026-12-19').code, ERROR_CODES.SESSION_INVALID);
  assert.equal(validateBooking({ ...base, note: 'x'.repeat(501) }, '2026-12-19').code, ERROR_CODES.NOTE_TOO_LONG);
});

test('Cambodia date helper returns a YYYY-MM-DD string', function () {
  assert.match(todayInCambodia(), /^\d{4}-\d{2}-\d{2}$/);
});
