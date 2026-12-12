const FALLBACK_MODELS = [
  'gemini-3.5-flash',
  'gemini-3.5-flash-lite',
  'gemini-flash-latest',
];

function extractJsonFromText(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    throw new Error('Empty response received.');
  }

  const trimmed = rawText.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const fenceMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
    if (fenceMatch && fenceMatch[1]) {
      try {
        return JSON.parse(fenceMatch[1].trim());
      } catch {
        // continue to brace search
      }
    }

    const firstBrace = trimmed.indexOf('{');
    const lastBrace = trimmed.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(trimmed.slice(firstBrace, lastBrace + 1));
    }

    throw new Error('Could not parse valid JSON from AI output.');
  }
}

export function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export async function callGeminiEdge(
  env,
  { systemInstruction, contents, expectJson = false, temperature = 0.4 }
) {
  const apiKey = (env?.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    const err = new Error('Missing GEMINI_API_KEY environment variable in Cloudflare Pages.');
    err.status = 500;
    throw err;
  }

  const primary = (env?.GEMINI_MODEL || 'gemini-3.5-flash').replace(/^models\//, '');
  const models = [primary, ...FALLBACK_MODELS.filter((m) => m !== primary)];

  const body = {
    contents: Array.isArray(contents)
      ? contents
      : [{ role: 'user', parts: [{ text: String(contents) }] }],
    generationConfig: {
      temperature,
      ...(expectJson ? { responseMimeType: 'application/json' } : {}),
    },
  };

  if (systemInstruction) {
    body.systemInstruction = { parts: [{ text: systemInstruction }] };
  }

  let lastError = null;

  for (const modelName of models) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      modelName
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      const msg = data?.error?.message || `API error (${res.status}) on ${modelName}`;
      lastError = new Error(msg);
      lastError.status = res.status;
      if ([404, 429, 500, 502, 503, 504].includes(res.status)) {
        continue;
      }
      throw lastError;
    }

    const text =
      data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    if (!text) {
      throw new Error('Empty response received from model.');
    }

    return {
      text,
      json: expectJson ? extractJsonFromText(text) : null,
      model: modelName,
      endpointUsed: 'cloudflare-pages-edge',
    };
  }

  throw lastError || new Error('Failed to reach AI API.');
}
