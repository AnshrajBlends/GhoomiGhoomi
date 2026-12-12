/**
 * Pure travel logic helpers shared on the server (and testable with node --test).
 */

const INTERNATIONAL_KEYWORDS = [
  'bali',
  'thailand',
  'bangkok',
  'phuket',
  'krabi',
  'dubai',
  'uae',
  'singapore',
  'vietnam',
  'hanoi',
  'ho chi minh',
  'da nang',
  'malaysia',
  'kuala lumpur',
  'sri lanka',
  'colombo',
  'nepal',
  'kathmandu',
  'pokhara',
  'bhutan',
  'paro',
  'maldives',
  'japan',
  'tokyo',
  'kyoto',
  'osaka',
  'paris',
  'france',
  'london',
  'uk',
  'europe',
  'italy',
  'rome',
  'switzerland',
  'zurich',
  'turkey',
  'istanbul',
  'georgia',
  'tbilisi',
  'kazakhstan',
  'almaty',
  'azerbaijan',
  'baku',
  'oman',
  'muscat',
  'mauritius',
  'seychelles',
  'egypt',
  'cairo',
  'usa',
  'new york',
  'australia',
  'sydney',
  'melbourne',
  'korea',
  'seoul',
];

export function isInternationalDestination(tripInput) {
  if (!tripInput) return false;
  if (tripInput.destinationMode === 'outside_india') return true;
  if (tripInput.destinationMode === 'india') return false;
  if (typeof tripInput.isInternational === 'boolean') {
    return tripInput.isInternational;
  }

  const dest = (tripInput.specificPlace || '').trim().toLowerCase();
  if (!dest) return false;

  return INTERNATIONAL_KEYWORDS.some((kw) => dest.includes(kw));
}

export function computeTripStats(tripInput) {
  const adults = Math.max(1, Number(tripInput.adults) || 1);
  const children = Math.max(0, Number(tripInput.children) || 0);
  const totalPeople = adults + children;

  let days = Number(tripInput.flexibleDays) || 5;
  if (tripInput.dateMode === 'exact' && tripInput.startDate && tripInput.endDate) {
    const start = new Date(tripInput.startDate);
    const end = new Date(tripInput.endDate);
    const diffMs = end.getTime() - start.getTime();
    if (!Number.isNaN(diffMs) && diffMs >= 0) {
      days = Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)) + 1);
    }
  }

  const rawBudget = Math.max(1000, Number(tripInput.budgetAmount) || 25000);
  const totalBudget =
    tripInput.budgetScope === 'per_person' ? rawBudget * totalPeople : rawBudget;

  return {
    adults,
    children,
    totalPeople,
    days,
    nights: Math.max(1, days - 1),
    totalBudget,
    perPersonBudget: Math.round(totalBudget / totalPeople),
    isInternational: isInternationalDestination(tripInput),
  };
}

export function sanitizeTripInput(tripInput) {
  const stats = computeTripStats(tripInput);
  const sanitized = { ...tripInput };

  // Smart conditional rule: outside India cannot use train or bus as main transit
  if (stats.isInternational && ['train', 'bus'].includes(sanitized.mainTransit)) {
    sanitized.mainTransit = 'flight';
  }

  return { sanitized, stats };
}
