import { sanitizeTripInput } from '../../server/logic.js';
import {
  SYSTEM_TRAVEL_PLANNER,
  buildFullPlanPrompt,
} from '../../server/prompts.js';
import { callGeminiEdge, jsonResponse } from '../_shared.js';

export async function onRequestPost({ request, env }) {
  try {
    const body = await request.json().catch(() => ({}));
    const { sanitized } = sanitizeTripInput(body);
    const prompt = buildFullPlanPrompt(sanitized);

    const result = await callGeminiEdge(env, {
      systemInstruction: SYSTEM_TRAVEL_PLANNER,
      contents: prompt,
      expectJson: true,
      temperature: 0.4,
    });

    return jsonResponse({
      plan: result.json,
      meta: { model: result.model, endpoint: result.endpointUsed },
    });
  } catch (error) {
    return jsonResponse(
      { error: error.message || 'Failed to generate trip plan.' },
      error.status || 500
    );
  }
}
