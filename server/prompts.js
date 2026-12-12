import { computeTripStats } from './logic.js';

export const SYSTEM_TRAVEL_PLANNER = `You are GhoomiGhoomi, an expert, pragmatic travel planner specializing in trips originating from Indian cities (both domestic India and international trips).
Always use realistic 2026 pricing in Indian Rupees (INR).
Never invent fake URLs. Use realistic, geographically clustered itineraries so travelers do not waste hours zig-zagging across a city.
When JSON output is requested, return strictly valid JSON matching the requested schema with no extra commentary.`;

function formatTripContext(tripInput) {
  const stats = computeTripStats(tripInput);
  const dateInfo =
    tripInput.dateMode === 'exact'
      ? `Exact Dates: ${tripInput.startDate} to ${tripInput.endDate} (${stats.days} Days / ${stats.nights} Nights)`
      : `Flexible: ${tripInput.flexibleMonth || 'Upcoming Season'}, ${stats.days} Days / ${stats.nights} Nights`;

  const destLabel =
    tripInput.chosenDestination?.name ||
    tripInput.specificPlace ||
    (tripInput.destinationMode === 'outside_india'
      ? 'Recommended International Destination'
      : 'Recommended Indian Destination');

  return `
TRIP PARAMETERS:
- Origin City: ${tripInput.originCity || 'Lucknow'}
- Destination: ${destLabel} (${stats.isInternational ? 'International / Outside India' : 'Domestic India'})
- Destination Mode: ${tripInput.destinationMode}
- Vibe Preferences: ${(tripInput.vibes || []).join(', ') || 'Balanced'}
${stats.isInternational ? `- Visa Preference: ${tripInput.visaPreference || 'Any'}` : ''}
- Dates & Duration: ${dateInfo}
- Group Type: ${tripInput.groupType || 'Couple'} (${stats.adults} Adults, ${stats.children} Children; Total: ${stats.totalPeople} travelers)
- Total Trip Budget: ₹${stats.totalBudget.toLocaleString('en-IN')} INR (₹${stats.perPersonBudget.toLocaleString('en-IN')} per person)
- Budget Tier: ${tripInput.budgetTier || 'Mid-Range'}
- Main Transit (Origin to Destination): ${tripInput.mainTransit || 'AI Suggest Cheapest/Fastest'}
- Local Commute Preference: ${tripInput.localCommute || 'Public Transport'}
- Stay Preference: ${(tripInput.roomTypes || []).join(', ') || 'Flexible'}
- Food Preference: ${(tripInput.foodPrefs || []).join(', ') || 'Local Mix'}
- Pace: ${tripInput.pace || 'Balanced'}
- Interests: ${(tripInput.interests || []).join(', ') || 'Must-visit highlights & local culture'}
`.trim();
}

export function buildSuggestDestinationsPrompt(tripInput) {
  const stats = computeTripStats(tripInput);
  const isIntl = tripInput.destinationMode === 'outside_india';

  return `
${formatTripContext(tripInput)}

TASK:
Recommend 4 distinct, realistic ${isIntl ? 'international (outside India)' : 'Indian'} destinations that best match this traveler's Origin City (${tripInput.originCity}), Vibes (${(tripInput.vibes || []).join(', ') || 'Any'}), ${isIntl ? `Visa Preference (${tripInput.visaPreference || 'Any'}),` : ''} Duration (${stats.days} days), Group (${tripInput.groupType}), and Total Budget (₹${stats.totalBudget.toLocaleString('en-IN')} for ${stats.totalPeople} people).

Return strictly valid JSON with this exact structure:
{
  "recommendations": [
    {
      "name": "Destination Name (e.g., Rishikesh or Bali)",
      "country": "India or Country Name",
      "is_international": ${isIntl},
      "region_tag": "Short region label (e.g., Uttarakhand or Indonesia)",
      "tagline": "Catchy 8-12 word hook",
      "why_it_fits": "2 concise sentences explaining why it fits their budget, origin, dates, and vibe.",
      "best_season": "Best weather note for their chosen dates/month",
      "estimated_total_inr": 25000,
      "estimated_per_person_inr": 12500,
      "visa_status": "${isIntl ? 'e.g., Visa-Free / Visa-on-Arrival / e-Visa' : 'Domestic (No Visa)'}",
      "highlights": ["Highlight 1", "Highlight 2", "Highlight 3"]
    }
  ]
}
`.trim();
}

export function buildFullPlanPrompt(tripInput) {
  const stats = computeTripStats(tripInput);

  return `
${formatTripContext(tripInput)}

TASK:
Generate a complete, deeply practical, structured travel guide in strict JSON.
Important rules:
1. All prices must be realistic integers in INR (Indian Rupees).
2. Group each day's itinerary by nearby neighborhoods/clusters to minimize travel time.
3. Include realistic transit legs from ${tripInput.originCity} to the destination.
4. ${stats.isInternational ? 'Because this is an INTERNATIONAL trip outside India, DO NOT recommend trains or buses from India to the destination, and MUST populate "international_essentials" with accurate Indian passport visa, SIM card, and currency tips.' : 'Because this is a domestic India trip, set "international_essentials" to null.'}
5. Evaluate honestly whether ₹${stats.totalBudget.toLocaleString('en-IN')} is enough for ${stats.totalPeople} people for ${stats.days} days and set "fits_budget" accordingly.

Return strictly valid JSON matching this EXACT schema:
{
  "trip_meta": {
    "destination": "City/Region Name",
    "country": "Country",
    "is_international": ${stats.isInternational},
    "origin_city": "${tripInput.originCity || 'Lucknow'}",
    "duration_days": ${stats.days},
    "nights": ${stats.nights},
    "dates_label": "Readable date or month label",
    "travelers_summary": "${stats.adults} Adults${stats.children > 0 ? `, ${stats.children} Children` : ''} (${tripInput.groupType})",
    "total_people": ${stats.totalPeople},
    "total_budget_inr": ${stats.totalBudget},
    "estimated_total_inr": 24000,
    "fits_budget": true,
    "budget_verdict": "Short 1-sentence verdict on budget fit",
    "budget_tip": "Practical tip to stretch budget or upgrade experience"
  },
  "budget_split": {
    "currency": "INR",
    "target_budget_inr": ${stats.totalBudget},
    "total_estimated_inr": 24000,
    "per_person_inr": 12000,
    "categories": [
      { "key": "travel", "label": "Travel & Transit", "amount_inr": 7000, "percentage": 29, "notes": "Round-trip transit + local commute" },
      { "key": "stay", "label": "Rooms & Stays", "amount_inr": 8000, "percentage": 33, "notes": "Nights and room count" },
      { "key": "food", "label": "Food & Cafes", "amount_inr": 4500, "percentage": 19, "notes": "Daily meals estimate" },
      { "key": "activities", "label": "Activities & Entry", "amount_inr": 2500, "percentage": 10, "notes": "Sightseeing & experiences" },
      { "key": "buffer", "label": "Emergency Buffer", "amount_inr": 2000, "percentage": 9, "notes": "Tips, misc & contingency" }
    ]
  },
  "stays": [
    {
      "name": "Real or representative stay name / property style",
      "type": "Hostel / Budget Hotel / Resort / Homestay",
      "neighborhood": "Specific best area to stay",
      "nightly_rate_inr": 2200,
      "total_stay_inr": 8800,
      "rating_hint": "4.5★ value pick",
      "why_recommended": "1-2 sentences explaining location & vibe match.",
      "amenities": ["Wi-Fi", "Breakfast", "Walkable"],
      "booking_query": "Property or area search query for booking platforms"
    }
  ],
  "transit": {
    "main_mode_used": "Chosen or recommended main transit mode",
    "origin_to_destination_summary": "1-2 sentence overview of best route from origin",
    "total_transit_cost_inr": 7000,
    "legs": [
      {
        "step_number": 1,
        "mode": "Flight / Train / Bus / Cab",
        "from": "Origin Point",
        "to": "Hub / Destination",
        "duration": "e.g., 2h 15m",
        "estimated_cost_inr": 4500,
        "booking_tip": "Practical booking timing or route hack"
      }
    ],
    "budget_hacks": ["Actionable transit hack 1", "Actionable transit hack 2", "Actionable transit hack 3"],
    "local_commute": {
      "recommended_mode": "e.g., Rented Scooter or Metro",
      "daily_estimated_inr": 500,
      "tips": ["Local commute tip 1", "Local commute tip 2"]
    }
  },
  "itinerary": [
    {
      "day": 1,
      "title": "Short engaging day theme",
      "area_cluster": "Neighborhood/Zone focused on today",
      "estimated_day_cost_inr": 3500,
      "morning": {
        "time": "8:30 AM – 12:30 PM",
        "activity": "Specific activity and places",
        "location": "Specific place/area",
        "entry_fee_inr": 100,
        "tip": "Best time or crowd-avoiding tip"
      },
      "afternoon": {
        "time": "1:00 PM – 4:30 PM",
        "activity": "Lunch spot + afternoon sightseeing nearby",
        "location": "Nearby location",
        "entry_fee_inr": 250,
        "tip": "Practical afternoon tip"
      },
      "evening": {
        "time": "5:30 PM – 9:00 PM",
        "activity": "Sunset / market / dinner experience",
        "location": "Evening hub",
        "entry_fee_inr": 0,
        "tip": "Evening vibe or food tip"
      },
      "must_visit_spots": [
        {
          "name": "Place name",
          "best_time": "Early morning / Sunset",
          "entry_fee_inr": 100,
          "why_go": "Concise reason"
        }
      ]
    }
  ],
  "essentials": {
    "local_foods_to_try": [
      { "name": "Dish name", "description": "What it is & where to find it", "avg_price_inr": 250, "veg_friendly": true }
    ],
    "weather_summary": "Expected weather & temperature range for their travel month/dates.",
    "packing_list": [
      { "category": "Clothing", "items": ["Item 1", "Item 2", "Item 3"] },
      { "category": "Documents & Tech", "items": ["Item 1", "Item 2"] },
      { "category": "Health & Misc", "items": ["Item 1", "Item 2"] }
    ],
    "safety_and_etiquette": ["Tip 1", "Tip 2", "Tip 3"],
    "international_essentials": ${
      stats.isInternational
        ? `{
      "visa_requirement": "Clear requirement for Indian passport holders",
      "visa_cost_and_process": "Fee in INR/USD & processing days",
      "passport_validity_note": "6 months validity + blank pages reminder",
      "sim_and_connectivity": "Best eSIM / airport local SIM options & approx INR cost",
      "currency_and_payments": "Local currency, forex card vs cash tips",
      "local_currency_code": "e.g., IDR / THB / AED"
    }`
        : 'null'
    }
  }
}

Ensure "stays" has 3-4 options and "itinerary" has exactly ${stats.days} day objects (day 1 through day ${stats.days}).
`.trim();
}

export function buildRegenerateSectionPrompt(tripInput, currentPlan, sectionKey, instruction) {
  const allowedSchemas = {
    budget_split: `{
  "currency": "INR",
  "target_budget_inr": number,
  "total_estimated_inr": number,
  "per_person_inr": number,
  "categories": [
    { "key": "travel" | "stay" | "food" | "activities" | "buffer", "label": string, "amount_inr": number, "percentage": number, "notes": string }
  ]
}`,
    stays: `{
  "stays": [
    {
      "name": string,
      "type": string,
      "neighborhood": string,
      "nightly_rate_inr": number,
      "total_stay_inr": number,
      "rating_hint": string,
      "why_recommended": string,
      "amenities": [string],
      "booking_query": string
    }
  ]
}`,
    transit: `{
  "main_mode_used": string,
  "origin_to_destination_summary": string,
  "total_transit_cost_inr": number,
  "legs": [
    { "step_number": number, "mode": string, "from": string, "to": string, "duration": string, "estimated_cost_inr": number, "booking_tip": string }
  ],
  "budget_hacks": [string],
  "local_commute": {
    "recommended_mode": string,
    "daily_estimated_inr": number,
    "tips": [string]
  }
}`,
    itinerary: `{
  "itinerary": [
    {
      "day": number,
      "title": string,
      "area_cluster": string,
      "estimated_day_cost_inr": number,
      "morning": { "time": string, "activity": string, "location": string, "entry_fee_inr": number, "tip": string },
      "afternoon": { "time": string, "activity": string, "location": string, "entry_fee_inr": number, "tip": string },
      "evening": { "time": string, "activity": string, "location": string, "entry_fee_inr": number, "tip": string },
      "must_visit_spots": [ { "name": string, "best_time": string, "entry_fee_inr": number, "why_go": string } ]
    }
  ]
}`,
    essentials: `{
  "local_foods_to_try": [ { "name": string, "description": string, "avg_price_inr": number, "veg_friendly": boolean } ],
  "weather_summary": string,
  "packing_list": [ { "category": string, "items": [string] } ],
  "safety_and_etiquette": [string],
  "international_essentials": null | {
    "visa_requirement": string,
    "visa_cost_and_process": string,
    "passport_validity_note": string,
    "sim_and_connectivity": string,
    "currency_and_payments": string,
    "local_currency_code": string
  }
}`,
  };

  return `
${formatTripContext(tripInput)}

CURRENT SECTION ("${sectionKey}"):
${JSON.stringify(currentPlan?.[sectionKey] ?? null, null, 2)}

OTHER TRIP CONTEXT SUMMARY:
Destination: ${currentPlan?.trip_meta?.destination || tripInput.specificPlace}
Duration: ${currentPlan?.trip_meta?.duration_days} days

USER MODIFICATION REQUEST:
"${instruction}"

TASK:
Regenerate ONLY the "${sectionKey}" section incorporating the user's request while keeping all numbers realistic in INR and coherent with the rest of the trip.
Return strictly valid JSON matching this schema:
${allowedSchemas[sectionKey]}
`.trim();
}

export function buildFollowUpChatPrompt(tripInput, currentPlan, question) {
  return `
${formatTripContext(tripInput)}

GENERATED TRIP PLAN SUMMARY (JSON):
${JSON.stringify(currentPlan, null, 2)}

USER FOLLOW-UP QUESTION:
"${question}"

Answer concisely, practically, and accurately tailored to their exact trip plan, group size, budget, and dates. Use bullet points and INR prices where helpful. Do not output raw JSON; respond in clean readable prose with clear headings/bullets.
`.trim();
}
