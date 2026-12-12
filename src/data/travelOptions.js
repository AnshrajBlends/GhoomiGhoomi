export const ORIGIN_CITIES = [
  { name: 'Delhi', tag: 'DEL • NCR' },
  { name: 'Mumbai', tag: 'BOM • Maharashtra' },
  { name: 'Bengaluru', tag: 'BLR • Karnataka' },
  { name: 'Hyderabad', tag: 'HYD • Telangana' },
  { name: 'Chennai', tag: 'MAA • Tamil Nadu' },
  { name: 'Kolkata', tag: 'CCU • West Bengal' },
  { name: 'Pune', tag: 'PNQ • Maharashtra' },
  { name: 'Ahmedabad', tag: 'AMD • Gujarat' },
  { name: 'Jaipur', tag: 'JAI • Rajasthan' },
  { name: 'Chandigarh', tag: 'IXC • Punjab/Haryana' },
  { name: 'Kochi', tag: 'COK • Kerala' },
  { name: 'Lucknow', tag: 'LKO • Uttar Pradesh' },
  { name: 'Indore', tag: 'IDR • Madhya Pradesh' },
  { name: 'Goa', tag: 'GOI • Goa' },
  { name: 'Surat', tag: 'STV • Gujarat' },
];

export const POPULAR_DESTINATIONS = [
  { name: 'Manali', country: 'India', isInternational: false, tag: 'Himachal Pradesh' },
  { name: 'Goa', country: 'India', isInternational: false, tag: 'Beaches & Nightlife' },
  { name: 'Rishikesh', country: 'India', isInternational: false, tag: 'Uttarakhand' },
  { name: 'Udaipur', country: 'India', isInternational: false, tag: 'Rajasthan Heritage' },
  { name: 'Jaipur', country: 'India', isInternational: false, tag: 'Pink City' },
  { name: 'Leh Ladakh', country: 'India', isInternational: false, tag: 'High Himalayas' },
  { name: 'Munnar', country: 'India', isInternational: false, tag: 'Kerala Hills' },
  { name: 'Coorg', country: 'India', isInternational: false, tag: 'Karnataka Coffee Hills' },
  { name: 'Varanasi', country: 'India', isInternational: false, tag: 'Spiritual Capital' },
  { name: 'Andaman Islands', country: 'India', isInternational: false, tag: 'Islands & Diving' },
  { name: 'Darjeeling', country: 'India', isInternational: false, tag: 'West Bengal' },
  { name: 'Pondicherry', country: 'India', isInternational: false, tag: 'Coastal Town' },
  { name: 'Bali', country: 'Indonesia', isInternational: true, tag: 'International • Visa on Arrival' },
  { name: 'Bangkok & Phuket', country: 'Thailand', isInternational: true, tag: 'International • Visa-Free' },
  { name: 'Dubai', country: 'UAE', isInternational: true, tag: 'International • e-Visa' },
  { name: 'Vietnam (Hanoi & Da Nang)', country: 'Vietnam', isInternational: true, tag: 'International • e-Visa' },
  { name: 'Singapore', country: 'Singapore', isInternational: true, tag: 'International • e-Visa' },
  { name: 'Almaty', country: 'Kazakhstan', isInternational: true, tag: 'International • Visa-Free' },
  { name: 'Sri Lanka', country: 'Sri Lanka', isInternational: true, tag: 'International • ETA' },
  { name: 'Kyoto & Tokyo', country: 'Japan', isInternational: true, tag: 'International • Visa' },
  { name: 'Paris', country: 'France', isInternational: true, tag: 'International • Schengen' },
];

export const VIBES = [
  { id: 'Mountains', label: 'Mountains', emoji: '🏔️' },
  { id: 'Beaches', label: 'Beaches', emoji: '🏖️' },
  { id: 'Heritage', label: 'Heritage', emoji: '🏰' },
  { id: 'Spiritual', label: 'Spiritual', emoji: '🛕' },
  { id: 'Wildlife', label: 'Wildlife', emoji: '🐅' },
];

export const VISA_PREFERENCES = [
  { id: 'Visa-Free', label: 'Visa-Free' },
  { id: 'Visa-on-Arrival', label: 'Visa-on-Arrival' },
  { id: 'Any', label: 'Any Visa' },
];

export const MONTHS_AND_SEASONS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
  'Summer Break (Apr–Jun)',
  'Monsoon Escape (Jul–Sep)',
  'Winter Peak (Nov–Feb)',
];

export const GROUP_TYPES = [
  { id: 'Solo', title: 'Solo', sub: 'Independent & flexible', defaultAdults: 1, defaultChildren: 0 },
  { id: 'Couple', title: 'Couple', sub: 'Romantic & scenic stays', defaultAdults: 2, defaultChildren: 0 },
  { id: 'Family', title: 'Family', sub: 'Kid & senior friendly pace', defaultAdults: 2, defaultChildren: 1 },
  { id: 'Friends', title: 'Friends', sub: 'Group stays & shared rides', defaultAdults: 4, defaultChildren: 0 },
];

export const BUDGET_TIERS = [
  { id: 'Backpacker', label: 'Backpacker / Budget', perPersonPerDayIndia: 2000, perPersonPerDayIntl: 5500 },
  { id: 'Mid-Range', label: 'Mid-Range', perPersonPerDayIndia: 4500, perPersonPerDayIntl: 10500 },
  { id: 'Luxury', label: 'Luxury', perPersonPerDayIndia: 11000, perPersonPerDayIntl: 24000 },
];

export const MAIN_TRANSIT_OPTIONS = [
  { id: 'ai_suggest', label: 'AI Suggest Cheapest / Fastest', sub: 'Let GhoomiGhoomi pick the smartest route', domesticOnly: false },
  { id: 'flight', label: 'Flight', sub: 'Fastest intercity or international travel', domesticOnly: false },
  { id: 'train', label: 'Train', sub: 'Sleeper / AC rail from origin city', domesticOnly: true },
  { id: 'bus', label: 'Bus / Volvo', sub: 'Overnight highway coaches', domesticOnly: true },
  { id: 'own_vehicle', label: 'Own Car / Bike', sub: 'Road trip fuel & toll estimate', domesticOnly: true },
];

export const LOCAL_COMMUTE_OPTIONS = [
  { id: 'Public Transport', label: 'Public Transport', sub: 'Metro, city buses & ferries' },
  { id: 'Rented Scooter/Car', label: 'Rented Scooter / Car', sub: 'Self-drive freedom' },
  { id: 'Cabs/Autos', label: 'Cabs / Autos', sub: 'Uber, Ola, Grab & rickshaws' },
  { id: 'Walking', label: 'Walking', sub: 'Compact walkable neighborhoods' },
];

export const ROOM_TYPES = ['Hostel', 'Budget Hotel', 'Resort', 'Homestay/Airbnb'];
export const FOOD_PREFS = ['Veg', 'Non-Veg', 'Street Food', 'Cafes', 'Fine Dining'];
export const PACE_OPTIONS = [
  { id: 'Relaxed', label: 'Relaxed Pace', sub: '2–3 spots/day, slow mornings' },
  { id: 'Packed', label: 'Packed Schedule', sub: 'Maximize every hour & landmark' },
];
export const INTEREST_OPTIONS = [
  'Hidden Gems',
  'Adventure',
  'Nightlife',
  'Shopping',
  'Photography',
];
