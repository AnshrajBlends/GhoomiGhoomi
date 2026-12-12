import https from 'node:https';
import tls from 'node:tls';
import dns from 'node:dns';
import { execFileSync } from 'node:child_process';

// Prefer IPv4 on networks where IPv6 routes are unreachable
dns.setDefaultResultOrder('ipv4first');

/**
 * Gemini REST client.
 * Uses Google AI Studio / Gemini Developer API (generativelanguage.googleapis.com)
 * with automatic model fallback and Windows system CA trust support.
 */

const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash';
const FALLBACK_MODELS = [
  'gemini-3.5-flash',
  'gemini-3.5-flash-lite',
  'gemini-flash-latest',
];

let cachedHttpsAgent = null;

function getWindowsAwareHttpsAgent() {
  if (cachedHttpsAgent) return cachedHttpsAgent;

  let extraCerts = [];
  if (process.platform === 'win32') {
    try {
      const psScript = [
        '$certs = @(Get-ChildItem Cert:\\LocalMachine\\Root, Cert:\\CurrentUser\\Root, Cert:\\LocalMachine\\CA, Cert:\\CurrentUser\\CA -ErrorAction SilentlyContinue)',
        '$sb = New-Object System.Text.StringBuilder',
        'foreach ($c in $certs) { $b64 = [Convert]::ToBase64String($c.RawData, [Base64FormattingOptions]::InsertLineBreaks); $null = $sb.AppendLine("-----BEGIN CERTIFICATE-----").AppendLine($b64).AppendLine("-----END CERTIFICATE-----") }',
        '[Console]::Out.Write($sb.ToString())',
      ].join('; ');
      const pem = execFileSync(
        'powershell.exe',
        ['-NoProfile', '-NonInteractive', '-Command', psScript],
        { encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 }
      );
      if (pem && pem.includes('BEGIN CERTIFICATE')) {
        extraCerts = [pem];
      }
    } catch {
      // Fall back to Node's default CA store if PowerShell cert read fails
    }
  }

  cachedHttpsAgent = new https.Agent({
    keepAlive: true,
    ca: [...tls.rootCertificates, ...extraCerts],
  });
  return cachedHttpsAgent;
}

function postJson(urlString, headers, payload) {
  return new Promise((resolve, reject) => {
    const url = new URL(urlString);
    const bodyStr = JSON.stringify(payload);
    const req = https.request(
      {
        hostname: url.hostname,
        port: url.port || 443,
        path: `${url.pathname}${url.search}`,
        method: 'POST',
        agent: getWindowsAwareHttpsAgent(),
        headers: {
          ...headers,
          'Content-Length': Buffer.byteLength(bodyStr),
        },
        timeout: 90000,
      },
      (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          const raw = Buffer.concat(chunks).toString('utf8');
          let data = null;
          try {
            data = JSON.parse(raw);
          } catch {
            data = null;
          }
          resolve({
            ok: res.statusCode >= 200 && res.statusCode < 300,
            status: res.statusCode || 500,
            data,
            raw,
          });
        });
      }
    );

    req.on('timeout', () => {
      req.destroy(new Error('Gemini API request timed out.'));
    });
    req.on('error', reject);
    req.write(bodyStr);
    req.end();
  });
}

function buildModelAttemptList(primaryModel) {
  const cleanPrimary = (primaryModel || DEFAULT_MODEL).replace(/^models\//, '');
  const unique = [cleanPrimary, ...FALLBACK_MODELS.filter((m) => m !== cleanPrimary)];
  return unique;
}

export function extractJsonFromText(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    throw new Error('Empty response received from Gemini.');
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
      const candidate = trimmed.slice(firstBrace, lastBrace + 1);
      return JSON.parse(candidate);
    }

    throw new Error('Could not parse valid JSON from Gemini output.');
  }
}

export async function callGemini({
  systemInstruction,
  contents,
  expectJson = false,
  temperature = 0.4,
  apiKeyOverride,
  model = DEFAULT_MODEL,
}) {
  const apiKey = (apiKeyOverride || process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    const err = new Error('Missing GEMINI_API_KEY configuration.');
    err.status = 400;
    throw err;
  }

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
    body.systemInstruction = {
      parts: [{ text: systemInstruction }],
    };
  }

  const modelsToTry = buildModelAttemptList(model);
  let lastError = null;

  for (const modelName of modelsToTry) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    try {
      const response = await postJson(
        url,
        { 'Content-Type': 'application/json' },
        body
      );
      const data = response.data;

      if (!response.ok) {
        const msg =
          data?.error?.message ||
          `Gemini API error (${response.status}) on ${modelName}`;
        lastError = new Error(msg);
        lastError.status = response.status;
        if ([404, 429, 500, 502, 503, 504].includes(response.status)) {
          continue;
        }
        throw lastError;
      }

      const text =
        data?.candidates?.[0]?.content?.parts
          ?.map((p) => p.text || '')
          .join('') || '';

      if (!text) {
        const finishReason = data?.candidates?.[0]?.finishReason;
        throw new Error(
          `Gemini returned empty content${finishReason ? ` (${finishReason})` : ''}.`
        );
      }

      return {
        text,
        json: expectJson ? extractJsonFromText(text) : null,
        endpointUsed: 'generativelanguage-v1beta',
        model: modelName,
      };
    } catch (err) {
      lastError = err;
      if (err.status && ![404, 429, 500, 502, 503, 504].includes(err.status)) {
        throw err;
      }
    }
  }

  throw lastError || new Error('Failed to reach Gemini API.');
}
