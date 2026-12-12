import dotenv from 'dotenv';
const explicitPort = process.env.PORT;
dotenv.config({ override: true });
if (explicitPort) process.env.PORT = explicitPort;
import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { callGemini } from './geminiClient.js';
import { sanitizeTripInput } from './logic.js';
import {
  SYSTEM_TRAVEL_PLANNER,
  buildSuggestDestinationsPrompt,
  buildFullPlanPrompt,
  buildRegenerateSectionPrompt,
  buildFollowUpChatPrompt,
} from './prompts.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../dist');

const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

const ALLOWED_SECTIONS = new Set([
  'budget_split',
  'stays',
  'transit',
  'itinerary',
  'essentials',
]);

function getKeyOverride(req) {
  const headerKey = req.headers['x-custom-gemini-key'];
  return typeof headerKey === 'string' && headerKey.trim()
    ? headerKey.trim()
    : undefined;
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    hasApiKey: Boolean((process.env.GEMINI_API_KEY || '').trim()),
    model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  });
});

app.post('/api/suggest-destinations', async (req, res) => {
  try {
    const { sanitized } = sanitizeTripInput(req.body || {});
    const prompt = buildSuggestDestinationsPrompt(sanitized);

    const result = await callGemini({
      systemInstruction: SYSTEM_TRAVEL_PLANNER,
      contents: prompt,
      expectJson: true,
      temperature: 0.6,
      apiKeyOverride: getKeyOverride(req),
    });

    const recommendations = Array.isArray(result.json?.recommendations)
      ? result.json.recommendations
      : [];

    res.json({
      recommendations,
      meta: { model: result.model, endpoint: result.endpointUsed },
    });
  } catch (error) {
    console.error('Error in /api/suggest-destinations:', error);
    res.status(error.status || 500).json({
      error: error.message || 'Failed to suggest destinations.',
    });
  }
});

app.post('/api/generate-plan', async (req, res) => {
  try {
    const { sanitized } = sanitizeTripInput(req.body || {});
    const prompt = buildFullPlanPrompt(sanitized);

    const result = await callGemini({
      systemInstruction: SYSTEM_TRAVEL_PLANNER,
      contents: prompt,
      expectJson: true,
      temperature: 0.4,
      apiKeyOverride: getKeyOverride(req),
    });

    res.json({
      plan: result.json,
      meta: { model: result.model, endpoint: result.endpointUsed },
    });
  } catch (error) {
    console.error('Error in /api/generate-plan:', error);
    res.status(error.status || 500).json({
      error: error.message || 'Failed to generate trip plan.',
    });
  }
});

app.post('/api/regenerate-section', async (req, res) => {
  try {
    const { tripInput, currentPlan, sectionKey, instruction } = req.body || {};

    if (!ALLOWED_SECTIONS.has(sectionKey)) {
      return res.status(400).json({ error: 'Invalid sectionKey provided.' });
    }
    if (!instruction || !String(instruction).trim()) {
      return res.status(400).json({ error: 'Please provide an instruction.' });
    }

    const { sanitized } = sanitizeTripInput(tripInput || {});
    const prompt = buildRegenerateSectionPrompt(
      sanitized,
      currentPlan,
      sectionKey,
      instruction.trim()
    );

    const result = await callGemini({
      systemInstruction: SYSTEM_TRAVEL_PLANNER,
      contents: prompt,
      expectJson: true,
      temperature: 0.5,
      apiKeyOverride: getKeyOverride(req),
    });

    let updatedValue = result.json;
    if (sectionKey === 'stays' && Array.isArray(result.json?.stays)) {
      updatedValue = result.json.stays;
    } else if (sectionKey === 'itinerary' && Array.isArray(result.json?.itinerary)) {
      updatedValue = result.json.itinerary;
    }

    res.json({
      sectionKey,
      data: updatedValue,
      meta: { model: result.model, endpoint: result.endpointUsed },
    });
  } catch (error) {
    console.error('Error in /api/regenerate-section:', error);
    res.status(error.status || 500).json({
      error: error.message || 'Failed to regenerate section.',
    });
  }
});

app.post('/api/ask', async (req, res) => {
  try {
    const { tripInput, currentPlan, question, history = [] } = req.body || {};
    if (!question || !String(question).trim()) {
      return res.status(400).json({ error: 'Question is required.' });
    }

    const { sanitized } = sanitizeTripInput(tripInput || {});
    const contents = [];

    // Include recent conversation turns if provided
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

    const result = await callGemini({
      systemInstruction: SYSTEM_TRAVEL_PLANNER,
      contents,
      expectJson: false,
      temperature: 0.55,
      apiKeyOverride: getKeyOverride(req),
    });

    res.json({
      answer: result.text,
      meta: { model: result.model, endpoint: result.endpointUsed },
    });
  } catch (error) {
    console.error('Error in /api/ask:', error);
    res.status(error.status || 500).json({
      error: error.message || 'Failed to answer follow-up question.',
    });
  }
});

if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

const PORT = Number(process.env.PORT) || 3001;
app.listen(PORT, () => {
  console.log(`GhoomiGhoomi server listening on http://localhost:${PORT}`);
});
