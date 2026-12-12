import { sanitizeTripInput } from '../../server/logic.js';
import {
  SYSTEM_TRAVEL_PLANNER,
  buildRegenerateSectionPrompt,
} from '../../server/prompts.js';
import { callGeminiEdge, jsonResponse } from '../_shared.js';

const ALLOWED_SECTIONS = new Set([
  'budget_split',
  'stays',
  'transit',
  'itinerary',
  'essentials',
]);

export async function onRequestPost({ request, env }) {
  try {
    const { tripInput, currentPlan, sectionKey, instruction } =
      await request.json().catch(() => ({}));

    if (!ALLOWED_SECTIONS.has(sectionKey)) {
      return jsonResponse({ error: 'Invalid sectionKey provided.' }, 400);
    }
    if (!instruction || !String(instruction).trim()) {
      return jsonResponse({ error: 'Please provide an instruction.' }, 400);
    }

    const { sanitized } = sanitizeTripInput(tripInput || {});
    const prompt = buildRegenerateSectionPrompt(
      sanitized,
      currentPlan,
      sectionKey,
      instruction.trim()
    );

    const result = await callGeminiEdge(env, {
      systemInstruction: SYSTEM_TRAVEL_PLANNER,
      contents: prompt,
      expectJson: true,
      temperature: 0.5,
    });

    let updatedValue = result.json;
    if (sectionKey === 'stays' && Array.isArray(result.json?.stays)) {
      updatedValue = result.json.stays;
    } else if (sectionKey === 'itinerary' && Array.isArray(result.json?.itinerary)) {
      updatedValue = result.json.itinerary;
    }

    return jsonResponse({
      sectionKey,
      data: updatedValue,
      meta: { model: result.model, endpoint: result.endpointUsed },
    });
  } catch (error) {
    return jsonResponse(
      { error: error.message || 'Failed to regenerate section.' },
      error.status || 500
    );
  }
}
