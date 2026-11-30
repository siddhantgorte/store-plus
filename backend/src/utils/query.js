export function parseSortOrder(value) {
  return String(value).toLowerCase() === 'desc' ? 'desc' : 'asc';
}

export function parsePositiveInt(value, label = 'ID') {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    return { valid: false, error: `Invalid ${label}` };
  }
  return { valid: true, value: num };
}

export function computeRatingStats(ratings = []) {
  const totalRatings = ratings.length;
  if (totalRatings === 0) {
    return { averageRating: 0, totalRatings: 0 };
  }
  const sum = ratings.reduce((acc, item) => acc + item.rating, 0);
  return {
    averageRating: Number((sum / totalRatings).toFixed(2)),
    totalRatings,
  };
}

export function sortRecords(records, sortBy, sortOrder = 'asc', allowedFields = []) {
  const field = allowedFields.includes(sortBy) ? sortBy : allowedFields[0];
  if (!field) return records;

  const direction = parseSortOrder(sortOrder) === 'desc' ? -1 : 1;

  return [...records].sort((a, b) => {
    const valA = a?.[field];
    const valB = b?.[field];

    if (valA == null && valB == null) return 0;
    if (valA == null) return 1;
    if (valB == null) return -1;

    if (valA instanceof Date || valB instanceof Date) {
      return (new Date(valA).getTime() - new Date(valB).getTime()) * direction;
    }

    if (typeof valA === 'number' && typeof valB === 'number') {
      return (valA - valB) * direction;
    }

    return (
      String(valA).localeCompare(String(valB), undefined, {
        sensitivity: 'base',
        numeric: true,
      }) * direction
    );
  });
}
