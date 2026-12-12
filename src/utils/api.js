async function requestJson(url, options = {}, customApiKey = '') {
  const headers = {
    'Content-Type': 'application/json',
    ...(customApiKey ? { 'x-custom-gemini-key': customApiKey.trim() } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export function fetchHealth() {
  return requestJson('/api/health');
}

export function suggestDestinations(tripInput, customApiKey) {
  return requestJson(
    '/api/suggest-destinations',
    {
      method: 'POST',
      body: JSON.stringify(tripInput),
    },
    customApiKey
  );
}

export function generateFullPlan(tripInput, customApiKey) {
  return requestJson(
    '/api/generate-plan',
    {
      method: 'POST',
      body: JSON.stringify(tripInput),
    },
    customApiKey
  );
}

export function regenerateSection(
  { tripInput, currentPlan, sectionKey, instruction },
  customApiKey
) {
  return requestJson(
    '/api/regenerate-section',
    {
      method: 'POST',
      body: JSON.stringify({ tripInput, currentPlan, sectionKey, instruction }),
    },
    customApiKey
  );
}

export function askFollowUpQuestion(
  { tripInput, currentPlan, question, history },
  customApiKey
) {
  return requestJson(
    '/api/ask',
    {
      method: 'POST',
      body: JSON.stringify({ tripInput, currentPlan, question, history }),
    },
    customApiKey
  );
}
