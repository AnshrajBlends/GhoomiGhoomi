import { sanitizeTripInput } from '../../server/logic.js';
import {
  SYSTEM_TRAVEL_PLANNER,
  buildFollowUpChatPrompt,
} from '../../server/prompts.js';
import { callGeminiEdge, jsonResponse } from '../_shared.js';

export async function onRequestPost({ request, env }) {
  try {
    const { tripInput, currentPlan, question, history = [] } =
      await request.json().catch(() => ({}));

    if (!question || !String(question).trim()) {
      return jsonResponse({ error: 'Question is required.' }, 400);
    }

    const { sanitized } = sanitizeTripInput(tripInput || {});
    const contents = [];

    if (Array.isArray(history)) {
      for (const msg of history.slice(-6)) {
        if (msg?.text && (msg.role === 'user' || msg.role === 'model')) {
          contents.push({
            role: msg.role,
            parts: [{ text: String(msg.text) }],
          });
        }
      }
    }

    contents.push({
      role: 'user',
      parts: [
        {
          text: buildFollowUpChatPrompt(
            sanitized,
            currentPlan,
            String(question).trim()
          ),
        },
      ],
    });

    const result = await callGeminiEdge(env, {
      systemInstruction: SYSTEM_TRAVEL_PLANNER,
      contents,
      expectJson: false,
      temperature: 0.55,
    });

    return jsonResponse({
      answer: result.text,
      meta: { model: result.model, endpoint: result.endpointUsed },
    });
  } catch (error) {
    return jsonResponse(
      { error: error.message || 'Failed to answer follow-up question.' },
      error.status || 500
    );
  }
}
