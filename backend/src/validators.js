const CATEGORY_NAMES = Object.freeze([
  'temple', 'beach', 'mountain', 'waterfall', 'culture', 'nature', 'other'
]);
const LANGUAGE_CODES = Object.freeze(['en', 'km', 'zh', 'fr', 'ja', 'ko', 'th', 'vi']);
const SESSION_NAMES = Object.freeze(['morning', 'afternoon', 'full_day']);

const ERROR_CODES = Object.freeze({
  NAME_REQUIRED: 'NAME_REQUIRED',
  NAME_TOO_LONG: 'NAME_TOO_LONG',
  NAME_INVALID: 'NAME_INVALID',
  PROVINCE_REQUIRED: 'PROVINCE_REQUIRED',
  PROVINCE_NOT_FOUND: 'PROVINCE_NOT_FOUND',
  CATEGORY_REQUIRED: 'CATEGORY_REQUIRED',
  CATEGORY_INVALID: 'CATEGORY_INVALID',
  DESCRIPTION_REQUIRED: 'DESCRIPTION_REQUIRED',
  MAP_URL_INVALID: 'MAP_URL_INVALID',
  IMAGE_URL_INVALID: 'IMAGE_URL_INVALID',
  AUTHOR_REQUIRED: 'AUTHOR_REQUIRED',
  AUTHOR_TOO_LONG: 'AUTHOR_TOO_LONG',
  RATING_INVALID: 'RATING_INVALID',
  LANGUAGES_INVALID: 'LANGUAGES_INVALID',
  EXPERIENCE_INVALID: 'EXPERIENCE_INVALID',
  PRICE_INVALID: 'PRICE_INVALID',
  PRICE_ORDER_INVALID: 'PRICE_ORDER_INVALID',
  DISCOUNT_INVALID: 'DISCOUNT_INVALID',
  BIO_REQUIRED: 'BIO_REQUIRED',
  GUIDE_REQUIRED: 'GUIDE_REQUIRED',
  DESTINATION_REQUIRED: 'DESTINATION_REQUIRED',
  CUSTOMER_NAME_REQUIRED: 'CUSTOMER_NAME_REQUIRED',
  CUSTOMER_NAME_TOO_LONG: 'CUSTOMER_NAME_TOO_LONG',
  PHONE_INVALID: 'PHONE_INVALID',
  EMAIL_INVALID: 'EMAIL_INVALID',
  GROUP_SIZE_INVALID: 'GROUP_SIZE_INVALID',
  DATE_INVALID: 'DATE_INVALID',
  DATE_IN_PAST: 'DATE_IN_PAST',
  DATE_TOO_FAR: 'DATE_TOO_FAR',
  DATE_ORDER_INVALID: 'DATE_ORDER_INVALID',
  BOOKING_TOO_LONG: 'BOOKING_TOO_LONG',
  SESSION_INVALID: 'SESSION_INVALID',
  HALF_DAY_SINGLE_DAY: 'HALF_DAY_SINGLE_DAY',
  NOTE_TOO_LONG: 'NOTE_TOO_LONG',
  COMMENT_INVALID: 'COMMENT_INVALID',
  GUIDE_ACTIVE_INVALID: 'GUIDE_ACTIVE_INVALID',
  BOOKING_CODE_INVALID: 'BOOKING_CODE_INVALID',
  ID_INVALID: 'ID_INVALID',
  PROVINCE_QUERY_INVALID: 'PROVINCE_QUERY_INVALID',
  LANGUAGE_INVALID: 'LANGUAGE_INVALID',
  SORT_INVALID: 'SORT_INVALID',
  LIMIT_INVALID: 'LIMIT_INVALID',
  PAGE_INVALID: 'PAGE_INVALID',
  STATUS_INVALID: 'STATUS_INVALID',
  DESTINATION_NOT_FOUND: 'DESTINATION_NOT_FOUND',
  GUIDE_NOT_FOUND: 'GUIDE_NOT_FOUND',
  BOOKING_NOT_FOUND: 'BOOKING_NOT_FOUND',
  DESTINATION_PROVINCE_MISMATCH: 'DESTINATION_PROVINCE_MISMATCH',
  GUIDE_NOT_AVAILABLE: 'GUIDE_NOT_AVAILABLE',
  GUIDE_HAS_BOOKINGS: 'GUIDE_HAS_BOOKINGS',
  DESTINATION_HAS_BOOKINGS: 'DESTINATION_HAS_BOOKINGS',
  BOOKING_ALREADY_CANCELLED: 'BOOKING_ALREADY_CANCELLED',
  UNAUTHORIZED: 'UNAUTHORIZED',
  AUTH_REQUIRED: 'AUTH_REQUIRED',
  ACCOUNT_EMAIL_INVALID: 'ACCOUNT_EMAIL_INVALID',
  ACCOUNT_PASSWORD_INVALID: 'ACCOUNT_PASSWORD_INVALID',
  ACCOUNT_DETAILS_INVALID: 'ACCOUNT_DETAILS_INVALID',
  ACCOUNT_EMAIL_EXISTS: 'ACCOUNT_EMAIL_EXISTS',
  AUTH_CREDENTIALS_INVALID: 'AUTH_CREDENTIALS_INVALID',
  GUIDE_DEMO_ACCOUNT_BLOCKED: 'GUIDE_DEMO_ACCOUNT_BLOCKED',
  GUIDE_ACCOUNT_EXISTS: 'GUIDE_ACCOUNT_EXISTS',
  GUIDE_ACCOUNT_INACTIVE: 'GUIDE_ACCOUNT_INACTIVE',
  IMAGE_UPLOAD_INVALID: 'IMAGE_UPLOAD_INVALID',
  IMAGE_UPLOAD_TOO_LARGE: 'IMAGE_UPLOAD_TOO_LARGE',
  IMAGE_UPLOAD_TYPE_INVALID: 'IMAGE_UPLOAD_TYPE_INVALID',
  CUSTOMER_ACCOUNT_NOT_FOUND: 'CUSTOMER_ACCOUNT_NOT_FOUND',
  CUSTOMER_ACCOUNT_INACTIVE: 'CUSTOMER_ACCOUNT_INACTIVE',
  ACCOUNT_ROLE_INVALID: 'ACCOUNT_ROLE_INVALID',
  PASSWORD_CHANGE_REQUIRED: 'PASSWORD_CHANGE_REQUIRED',
  BOOKING_STATUS_LOCKED: 'BOOKING_STATUS_LOCKED',
  INVALID_JSON: 'INVALID_JSON',
  ROUTE_NOT_FOUND: 'ROUTE_NOT_FOUND',
  INTERNAL_ERROR: 'INTERNAL_ERROR'
});

function trimString(value) {
  return typeof value === 'string' ? value.trim() : value;
}

function invalid(message, code) {
  return { error: message, code };
}

function isPositiveInt(value) {
  return typeof value === 'string' &&
    /^\d+$/.test(value) &&
    Number.isSafeInteger(Number(value)) &&
    Number(value) > 0;
}

function isWholeNumber(value, min, max) {
  return typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= min &&
    value <= max;
}

function optionalText(value) {
  if (value === undefined || value === null) return { value: null };
  if (typeof value !== 'string') return { error: true };
  return { value: value.trim() || null };
}

async function validateDestination(body, pool) {
  const data = body && typeof body === 'object' && !Array.isArray(body) ? body : {};
  const name = trimString(data.name);
  if (typeof name !== 'string' || name.length === 0) {
    return invalid('name is required', ERROR_CODES.NAME_REQUIRED);
  }
  if (name.length > 150) {
    return invalid('name must be 150 characters or less', ERROR_CODES.NAME_TOO_LONG);
  }

  const nameKm = optionalText(data.name_km);
  if (nameKm.error) return invalid('name_km must be text', ERROR_CODES.NAME_INVALID);
  if (nameKm.value && nameKm.value.length > 150) {
    return invalid('name_km must be 150 characters or less', ERROR_CODES.NAME_TOO_LONG);
  }

  if (data.province_id === undefined || data.province_id === null ||
      String(data.province_id).trim() === '') {
    return invalid('province_id is required', ERROR_CODES.PROVINCE_REQUIRED);
  }
  const provinceId = Number(data.province_id);
  if (!Number.isSafeInteger(provinceId) || provinceId <= 0) {
    return invalid('province_id does not exist', ERROR_CODES.PROVINCE_NOT_FOUND);
  }
  const [provinceRows] = await pool.execute(
    'SELECT id FROM provinces WHERE id = ?',
    [provinceId]
  );
  if (provinceRows.length === 0) {
    return invalid('province_id does not exist', ERROR_CODES.PROVINCE_NOT_FOUND);
  }

  const category = trimString(data.category);
  if (typeof category !== 'string' || category.length === 0) {
    return invalid('category is required', ERROR_CODES.CATEGORY_REQUIRED);
  }
  if (!CATEGORY_NAMES.includes(category)) {
    return invalid('category is not valid', ERROR_CODES.CATEGORY_INVALID);
  }

  const description = trimString(data.description);
  if (typeof description !== 'string' || description.length === 0) {
    return invalid('description is required', ERROR_CODES.DESCRIPTION_REQUIRED);
  }
  const descriptionKm = optionalText(data.description_km);
  if (descriptionKm.error) {
    return invalid('description_km must be text', ERROR_CODES.DESCRIPTION_REQUIRED);
  }

  let mapUrl = null;
  if (data.map_url !== undefined && data.map_url !== null) {
    if (typeof data.map_url !== 'string') {
      return invalid('map_url must start with http', ERROR_CODES.MAP_URL_INVALID);
    }
    mapUrl = data.map_url.trim() || null;
    if (mapUrl && !/^https?:\/\//i.test(mapUrl)) {
      return invalid('map_url must start with http', ERROR_CODES.MAP_URL_INVALID);
    }
  }

  const imageUrl = optionalText(data.image_url);
  if (imageUrl.error) {
    return invalid('image_url must be text', ERROR_CODES.IMAGE_URL_INVALID);
  }

  return {
    value: {
      name,
      name_km: nameKm.value,
      province_id: provinceId,
      category,
      description,
      description_km: descriptionKm.value,
      image_url: imageUrl.value,
      map_url: mapUrl
    }
  };
}

function validateReview(body) {
  const data = body && typeof body === 'object' && !Array.isArray(body) ? body : {};
  const authorName = trimString(data.author_name);
  if (typeof authorName !== 'string' || authorName.length === 0) {
    return invalid('author_name is required', ERROR_CODES.AUTHOR_REQUIRED);
  }
  if (authorName.length > 100) {
    return invalid('author_name must be 100 characters or less', ERROR_CODES.AUTHOR_TOO_LONG);
  }
  if (!isWholeNumber(data.rating, 1, 5)) {
    return invalid('rating must be a whole number from 1 to 5', ERROR_CODES.RATING_INVALID);
  }

  const comment = optionalText(data.comment);
  if (comment.error) {
    return invalid('comment must be text', ERROR_CODES.COMMENT_INVALID);
  }
  return { value: { author_name: authorName, rating: data.rating, comment: comment.value } };
}

async function validateGuide(body, pool, isUpdate) {
  const data = body && typeof body === 'object' && !Array.isArray(body) ? body : {};
  const fullName = trimString(data.full_name);
  if (typeof fullName !== 'string' || fullName.length === 0) {
    return invalid('full_name is required', ERROR_CODES.NAME_REQUIRED);
  }
  if (fullName.length > 150) {
    return invalid('full_name must be 150 characters or less', ERROR_CODES.NAME_TOO_LONG);
  }
  const fullNameKm = optionalText(data.full_name_km);
  if (fullNameKm.error || (fullNameKm.value && fullNameKm.value.length > 150)) {
    return invalid('full_name_km must be 150 characters or less', ERROR_CODES.NAME_TOO_LONG);
  }

  if (data.province_id === undefined || data.province_id === null ||
      String(data.province_id).trim() === '') {
    return invalid('province_id is required', ERROR_CODES.PROVINCE_REQUIRED);
  }
  const provinceId = Number(data.province_id);
  if (!Number.isSafeInteger(provinceId) || provinceId <= 0) {
    return invalid('province_id does not exist', ERROR_CODES.PROVINCE_NOT_FOUND);
  }
  const [provinceRows] = await pool.execute('SELECT id FROM provinces WHERE id = ?', [provinceId]);
  if (provinceRows.length === 0) {
    return invalid('province_id does not exist', ERROR_CODES.PROVINCE_NOT_FOUND);
  }

  const languageValues = Array.isArray(data.languages)
    ? data.languages.map(trimString)
    : [];
  if (languageValues.length === 0 ||
      languageValues.some(function (code) {
        return typeof code !== 'string' || !LANGUAGE_CODES.includes(code);
      })) {
    return invalid('languages must be a list of valid language codes', ERROR_CODES.LANGUAGES_INVALID);
  }
  const languages = Array.from(new Set(languageValues));

  if (!isWholeNumber(data.years_experience, 0, 60)) {
    return invalid('years_experience must be a whole number from 0 to 60', ERROR_CODES.EXPERIENCE_INVALID);
  }
  if (typeof data.price_half_day !== 'number' || !Number.isFinite(data.price_half_day) ||
      data.price_half_day < 1 || data.price_half_day > 1000) {
    return invalid('price_half_day must be a number from 1 to 1000', ERROR_CODES.PRICE_INVALID);
  }
  if (typeof data.price_full_day !== 'number' || !Number.isFinite(data.price_full_day) ||
      data.price_full_day < 1 || data.price_full_day > 1000) {
    return invalid('price_full_day must be a number from 1 to 1000', ERROR_CODES.PRICE_INVALID);
  }
  if (data.price_full_day < data.price_half_day) {
    return invalid('price_full_day must be at least price_half_day', ERROR_CODES.PRICE_ORDER_INVALID);
  }
  const discount = data.multi_day_discount_percent === undefined
    ? 10
    : data.multi_day_discount_percent;
  if (!isWholeNumber(discount, 0, 50)) {
    return invalid('multi_day_discount_percent must be a whole number from 0 to 50', ERROR_CODES.DISCOUNT_INVALID);
  }

  const bioEn = trimString(data.bio_en);
  if (typeof bioEn !== 'string' || bioEn.length === 0) {
    return invalid('bio_en is required', ERROR_CODES.BIO_REQUIRED);
  }
  const bioKm = optionalText(data.bio_km);
  if (bioKm.error) return invalid('bio_km must be text', ERROR_CODES.BIO_REQUIRED);

  let isActive = true;
  if (data.is_active !== undefined) {
    if (data.is_active === true || data.is_active === 1) isActive = true;
    else if (data.is_active === false || data.is_active === 0) isActive = false;
    else return invalid('is_active must be a boolean', ERROR_CODES.GUIDE_ACTIVE_INVALID);
  } else if (isUpdate) {
    return invalid('is_active is required', ERROR_CODES.GUIDE_ACTIVE_INVALID);
  }

  return {
    value: {
      full_name: fullName,
      full_name_km: fullNameKm.value,
      province_id: provinceId,
      languages,
      languages_csv: languages.join(','),
      years_experience: data.years_experience,
      bio_en: bioEn,
      bio_km: bioKm.value,
      price_half_day: data.price_half_day,
      price_full_day: data.price_full_day,
      multi_day_discount_percent: discount,
      is_active: isActive
    }
  };
}

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parts = value.split('-').map(Number);
  const date = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
  return date.getUTCFullYear() === parts[0] &&
    date.getUTCMonth() === parts[1] - 1 &&
    date.getUTCDate() === parts[2];
}

function dateDifference(startDate, endDate) {
  const start = startDate.split('-').map(Number);
  const end = endDate.split('-').map(Number);
  return (Date.UTC(end[0], end[1] - 1, end[2]) -
    Date.UTC(start[0], start[1] - 1, start[2])) / 86400000;
}

function todayInCambodia() {
  return new Date(Date.now() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function validateBooking(body, today) {
  const data = body && typeof body === 'object' && !Array.isArray(body) ? body : {};
  if (data.guide_id === undefined || data.guide_id === null || String(data.guide_id).trim() === '') {
    return invalid('guide_id is required', ERROR_CODES.GUIDE_REQUIRED);
  }
  const guideId = Number(data.guide_id);
  if (!Number.isSafeInteger(guideId) || guideId <= 0) {
    return invalid('guide_id is required', ERROR_CODES.GUIDE_REQUIRED);
  }
  if (data.destination_id === undefined || data.destination_id === null ||
      String(data.destination_id).trim() === '') {
    return invalid('destination_id is required', ERROR_CODES.DESTINATION_REQUIRED);
  }
  const destinationId = Number(data.destination_id);
  if (!Number.isSafeInteger(destinationId) || destinationId <= 0) {
    return invalid('destination_id is required', ERROR_CODES.DESTINATION_REQUIRED);
  }

  const customerName = trimString(data.customer_name);
  if (typeof customerName !== 'string' || customerName.length === 0) {
    return invalid('customer_name is required', ERROR_CODES.CUSTOMER_NAME_REQUIRED);
  }
  if (customerName.length > 100) {
    return invalid('customer_name must be 100 characters or less', ERROR_CODES.CUSTOMER_NAME_TOO_LONG);
  }

  const phone = trimString(data.customer_phone);
  const digitCount = typeof phone === 'string' ? (phone.match(/\d/g) || []).length : 0;
  if (typeof phone !== 'string' || !/^[0-9+ -]+$/.test(phone) || digitCount < 8 || digitCount > 20) {
    return invalid('customer_phone must have 8 to 20 digits, spaces, + or -', ERROR_CODES.PHONE_INVALID);
  }

  const email = optionalText(data.customer_email);
  if (email.error || (email.value &&
      (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value) ||
       (email.value.match(/@/g) || []).length !== 1))) {
    return invalid('customer_email is not valid', ERROR_CODES.EMAIL_INVALID);
  }

  if (!isWholeNumber(data.group_size, 1, 15)) {
    return invalid('group_size must be a whole number from 1 to 15', ERROR_CODES.GROUP_SIZE_INVALID);
  }
  const startDate = trimString(data.start_date);
  if (!isValidDate(startDate)) {
    return invalid('start_date must be a date like 2027-01-31', ERROR_CODES.DATE_INVALID);
  }
  if (startDate < today) {
    return invalid('start_date cannot be in the past', ERROR_CODES.DATE_IN_PAST);
  }
  if (dateDifference(today, startDate) > 365) {
    return invalid('start_date cannot be more than 365 days away', ERROR_CODES.DATE_TOO_FAR);
  }

  const endDate = data.end_date === undefined || data.end_date === null || data.end_date === ''
    ? startDate
    : trimString(data.end_date);
  if (!isValidDate(endDate)) {
    return invalid('end_date must be a date like 2027-01-31', ERROR_CODES.DATE_INVALID);
  }
  if (endDate < startDate) {
    return invalid('end_date cannot be before start_date', ERROR_CODES.DATE_ORDER_INVALID);
  }
  const days = dateDifference(startDate, endDate) + 1;
  if (days > 14) {
    return invalid('a booking cannot be longer than 14 days', ERROR_CODES.BOOKING_TOO_LONG);
  }

  const session = trimString(data.session);
  if (!SESSION_NAMES.includes(session)) {
    return invalid('session must be morning, afternoon or full_day', ERROR_CODES.SESSION_INVALID);
  }
  if (session !== 'full_day' && days !== 1) {
    return invalid('half-day bookings must be for a single day', ERROR_CODES.HALF_DAY_SINGLE_DAY);
  }
  const note = optionalText(data.note);
  if (note.error || (note.value && note.value.length > 500)) {
    return invalid('note must be 500 characters or less', ERROR_CODES.NOTE_TOO_LONG);
  }

  return {
    value: {
      guide_id: guideId,
      destination_id: destinationId,
      customer_name: customerName,
      customer_phone: phone,
      customer_email: email.value,
      group_size: data.group_size,
      start_date: startDate,
      end_date: endDate,
      session,
      note: note.value,
      days
    }
  };
}

module.exports = {
  CATEGORY_NAMES,
  ERROR_CODES,
  LANGUAGE_CODES,
  SESSION_NAMES,
  dateDifference,
  invalid,
  isPositiveInt,
  isValidDate,
  todayInCambodia,
  trimString,
  validateBooking,
  validateDestination,
  validateGuide,
  validateReview
};
