import { POPULAR_DESTINATIONS } from '../data/travelOptions.js';

const INTERNATIONAL_KEYWORDS = [
  'bali', 'thailand', 'bangkok', 'phuket', 'krabi', 'dubai', 'uae',
  'singapore', 'vietnam', 'hanoi', 'ho chi minh', 'da nang', 'malaysia',
  'kuala lumpur', 'sri lanka', 'colombo', 'nepal', 'kathmandu', 'pokhara',
  'bhutan', 'paro', 'maldives', 'japan', 'tokyo', 'kyoto', 'osaka',
  'paris', 'france', 'london', 'uk', 'europe', 'italy', 'rome',
  'switzerland', 'zurich', 'turkey', 'istanbul', 'georgia', 'tbilisi',
  'kazakhstan', 'almaty', 'azerbaijan', 'baku', 'oman', 'muscat',
  'mauritius', 'seychelles', 'egypt', 'cairo', 'usa', 'new york',
  'australia', 'sydney', 'melbourne', 'korea', 'seoul',
];

export function isInternationalTrip(trip) {
  if (!trip) return false;
  if (trip.destinationMode === 'outside_india') return true;
  if (trip.destinationMode === 'india') return false;
  if (trip.chosenDestination?.is_international) return true;

  const place = (trip.specificPlace || '').trim().toLowerCase();
  if (!place) return false;

  const matched = POPULAR_DESTINATIONS.find(
    (d) => d.name.toLowerCase() === place
  );
  if (matched) return matched.isInternational;

  return INTERNATIONAL_KEYWORDS.some((kw) => place.includes(kw));
}

export function computeTripStats(trip) {
  const adults = Math.max(1, Number(trip.adults) || 1);
  const children = Math.max(0, Number(trip.children) || 0);
  const totalPeople = adults + children;

  let days = Math.max(1, Number(trip.flexibleDays) || 5);
  if (trip.dateMode === 'exact' && trip.startDate && trip.endDate) {
    const start = new Date(trip.startDate);
    const end = new Date(trip.endDate);
    const diff = end.getTime() - start.getTime();
    if (!Number.isNaN(diff) && diff >= 0) {
      days = Math.max(1, Math.round(diff / (1000 * 60 * 60 * 24)) + 1);
    }
  }

  const rawBudget = Math.max(1000, Number(trip.budgetAmount) || 25000);
  const totalBudget =
    trip.budgetScope === 'per_person' ? rawBudget * totalPeople : rawBudget;

  return {
    adults,
    children,
    totalPeople,
    days,
    nights: Math.max(1, days - 1),
    totalBudget,
    perPersonBudget: Math.round(totalBudget / totalPeople),
    isInternational: isInternationalTrip(trip),
  };
}

export function checkBudgetFeasibility(trip) {
  const stats = computeTripStats(trip);
  const destName =
    trip.chosenDestination?.name ||
    trip.specificPlace ||
    (stats.isInternational ? 'an international trip' : 'this trip');

  // Minimum realistic floor per person
  const basePerDay = stats.isInternational ? 4500 : 1800;
  const transitFloorPerPerson = stats.isInternational
    ? 24000
    : trip.mainTransit === 'flight'
    ? 7500
    : 2200;

  const minRealisticTotal =
    stats.totalPeople * (transitFloorPerPerson + basePerDay * stats.days);

  if (stats.totalBudget >= minRealisticTotal * 0.9) {
    return null;
  }

  const fixes = [];

  if (!stats.isInternational && trip.mainTransit === 'flight') {
    fixes.push({
      id: 'switch_train',
      label: 'Switch to Train',
      apply: (prev) => ({ ...prev, mainTransit: 'train' }),
    });
  }

  if (stats.days > 3 && trip.dateMode === 'flexible') {
    const shorterDays = Math.max(2, stats.days - 2);
    fixes.push({
      id: 'shorter_days',
      label: `Reduce to ${shorterDays} days`,
      apply: (prev) => ({ ...prev, flexibleDays: shorterDays }),
    });
  }

  const suggestedTotal = Math.ceil(minRealisticTotal / 1000) * 1000;
  fixes.push({
    id: 'adjust_budget',
    label: `Set total to ${formatINR(suggestedTotal)}`,
    apply: (prev) => ({
      ...prev,
      budgetScope: 'total',
      budgetAmount: suggestedTotal,
    }),
  });

  const transitPhrase =
    trip.mainTransit === 'flight'
      ? ' by flight'
      : trip.mainTransit === 'train'
      ? ' by train'
      : '';

  return {
    message: `${formatINR(stats.totalBudget)} total for ${stats.days} days in ${destName} (${stats.totalPeople} ${stats.totalPeople === 1 ? 'person' : 'people'})${transitPhrase} looks tight—realistic minimum is around ${formatINR(suggestedTotal)}.`,
    suggestedTotal,
    fixes,
  };
}

export function formatINR(value) {
  const num = Number(value) || 0;
  return `₹${Math.round(num).toLocaleString('en-IN')}`;
}

export function buildBookingSearchUrl(stay, destination, trip) {
  const q = encodeURIComponent(
    `${stay.booking_query || stay.name} ${destination || ''}`.trim()
  );
  if (trip.dateMode === 'exact' && trip.startDate && trip.endDate) {
    return `https://www.google.com/travel/hotels?q=${q}&checkin=${trip.startDate}&checkout=${trip.endDate}`;
  }
  return `https://www.google.com/search?q=${q}+hotel+booking`;
}
