function datesOverlap(firstStart, firstEnd, secondStart, secondEnd) {
  return firstStart <= secondEnd && firstEnd >= secondStart;
}

function sessionsClash(firstSession, secondSession) {
  return firstSession === 'full_day' ||
    secondSession === 'full_day' ||
    firstSession === secondSession;
}

async function isGuideAvailable(connection, request) {
  let sql = `
    SELECT id
    FROM bookings
    WHERE guide_id = ?
      AND status IN ('pending', 'confirmed')
      AND start_date <= ?
      AND end_date >= ?
      AND (session = 'full_day' OR ? = 'full_day' OR session = ?)
  `;
  const values = [
    request.guideId,
    request.endDate,
    request.startDate,
    request.session,
    request.session
  ];
  if (request.excludeBookingId !== undefined) {
    sql += ' AND id <> ?';
    values.push(request.excludeBookingId);
  }
  const [rows] = await connection.execute(sql, values);
  return rows.length === 0;
}

module.exports = { datesOverlap, isGuideAvailable, sessionsClash };
