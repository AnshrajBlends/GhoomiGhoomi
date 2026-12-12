import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker.js';

test('worker routes /api/health and falls back to ASSETS for static pages', async () => {
  const healthRes = await worker.fetch(
    new Request('https://example.com/api/health', { method: 'GET' }),
    { GEMINI_API_KEY: 'test-key', GEMINI_MODEL: 'gemini-3.5-flash' }
  );
  assert.equal(healthRes.status, 200);
  const healthBody = await healthRes.json();
  assert.equal(healthBody.ok, true);
  assert.equal(healthBody.hasApiKey, true);

  let assetCalled = false;
  const pageRes = await worker.fetch(
    new Request('https://example.com/', { method: 'GET' }),
    {
      ASSETS: {
        fetch: async () => {
          assetCalled = true;
          return new Response('<html>ok</html>', { status: 200 });
        },
      },
    }
  );
  assert.equal(assetCalled, true);
  assert.equal(pageRes.status, 200);
});

test('worker returns 404 JSON for unknown /api/* path instead of 405', async () => {
  const res = await worker.fetch(
    new Request('https://example.com/api/unknown', { method: 'POST' }),
    {}
  );
  assert.equal(res.status, 404);
});
