const MULTI_DAY_MIN_DAYS = 3;

function calculateDays(startDate, endDate) {
  const start = startDate.split('-').map(Number);
  const end = endDate.split('-').map(Number);
  const startUtc = Date.UTC(start[0], start[1] - 1, start[2]);
  const endUtc = Date.UTC(end[0], end[1] - 1, end[2]);
  return Math.round((endUtc - startUtc) / 86400000) + 1;
}

function calculatePrice(booking, guide) {
  const days = calculateDays(booking.start_date, booking.end_date);
  if (booking.session !== 'full_day') {
    return Math.round(Number(guide.price_half_day) * 100) / 100;
  }

  let total = Number(guide.price_full_day) * days;
  if (days >= MULTI_DAY_MIN_DAYS) {
    total *= 1 - Number(guide.multi_day_discount_percent) / 100;
  }
  return Math.round(total * 100) / 100;
}

module.exports = { MULTI_DAY_MIN_DAYS, calculateDays, calculatePrice };
