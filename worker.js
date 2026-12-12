import { onRequestGet as healthGet } from './functions/api/health.js';
import { onRequestPost as suggestPost } from './functions/api/suggest-destinations.js';
import { onRequestPost as generatePlanPost } from './functions/api/generate-plan.js';
import { onRequestPost as regenerateSectionPost } from './functions/api/regenerate-section.js';
import { onRequestPost as askPost } from './functions/api/ask.js';
import { jsonResponse } from './functions/_shared.js';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    if (request.method === 'OPTIONS' && pathname.startsWith('/api/')) {
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        },
      });
    }

    if (pathname === '/api/health' && request.method === 'GET') {
      return healthGet({ request, env });
    }
    if (pathname === '/api/suggest-destinations' && request.method === 'POST') {
      return suggestPost({ request, env });
    }
    if (pathname === '/api/generate-plan' && request.method === 'POST') {
      return generatePlanPost({ request, env });
    }
    if (pathname === '/api/regenerate-section' && request.method === 'POST') {
      return regenerateSectionPost({ request, env });
    }
    if (pathname === '/api/ask' && request.method === 'POST') {
      return askPost({ request, env });
    }

    if (pathname.startsWith('/api/')) {
      return jsonResponse({ error: 'API route not found.' }, 404);
    }

    if (env?.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response('Not found', { status: 404 });
  },
};
