import { jsonResponse } from '../_shared.js';

export async function onRequestGet({ env }) {
  return jsonResponse({
    ok: true,
    hasApiKey: Boolean((env?.GEMINI_API_KEY || '').trim()),
    model: env?.GEMINI_MODEL || 'gemini-3.5-flash',
  });
}
