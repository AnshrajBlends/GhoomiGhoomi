import { sanitizeTripInput } from '../../server/logic.js';
import {
  SYSTEM_TRAVEL_PLANNER,
  buildSuggestDestinationsPrompt,
} from '../../server/prompts.js';
import { callGeminiEdge, jsonResponse } from '../_shared.js';

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json().catch(() => ({}));
    const { sanitized } = sanitizeTripInput(body);
    const prompt = buildSuggestDestinationsPrompt(sanitized);

    const result = await callGeminiEdge(env, {
      systemInstruction: SYSTEM_TRAVEL_PLANNER,
      contents: prompt,
      expectJson: true,
      temperature: 0.6,
    });

    const recommendations = Array.isArray(result.json?.recommendations)
      ? result.json.recommendations
      : [];

    return jsonResponse({
      recommendations,
      meta: { model: result.model, endpoint: result.endpointUsed },
    });
  } catch (error) {
    return jsonResponse(
      { error: error.message || 'Failed to suggest destinations.' },
      error.status || 500
    );
  }
}
