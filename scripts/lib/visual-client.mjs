import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

const ENV_LOCAL_PATH = path.join(process.cwd(), '.env.local');
if (fs.existsSync(ENV_LOCAL_PATH)) {
  dotenv.config({ path: ENV_LOCAL_PATH, override: false, quiet: true });
}

const DEFAULT_GEMINI_IMAGE_MODEL = 'imagen-3.0-generate-002';
const DEFAULT_CLOUDFLARE_IMAGE_MODEL = '@cf/black-forest-labs/flux-1-schnell';

const EDITORIAL_STYLE_SUFFIX =
  'High-contrast editorial monochrome visual (matte dark canvas #0A0A0A, crisp white/light-gray #FAFAFA linework and sharp typography, subtle #10B981 or #F59E0B accent only when meaningful), wide 1200x628 (16:9) landscape composition, all text centered inside the safe middle 80% away from edges, minimal clutter, no watermarks.';

function detectImageFormat(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 12) return null;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return 'png';
  }
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'jpg';
  }
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

function validateAndSaveImage(buf, slug, outDir) {
  if (!Buffer.isBuffer(buf) || buf.length <= 10 * 1024) {
    throw new Error(`Generated image too small (${buf?.length ?? 0} bytes, must be > 10KB)`);
  }
  const ext = detectImageFormat(buf);
  if (!ext) {
    throw new Error('Generated buffer does not have valid PNG, JPEG, or WebP magic bytes');
  }
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, `${slug}.${ext}`);
  fs.writeFileSync(outPath, buf);
  return {
    outPath,
    publicPath: `/diagrams/${slug}.${ext}`,
    bytes: buf.length,
    ext,
  };
}

async function tryGeminiVisual({ styledPrompt }) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return { skipped: true, reason: 'GEMINI_API_KEY not set' };
  }

  const model = (process.env.GEMINI_IMAGE_MODEL || DEFAULT_GEMINI_IMAGE_MODEL).trim();
  console.log(`[visual-client] Trying primary provider Gemini (${model})...`);

  const isGeminiNative = model.startsWith('gemini-');
  const endpoint = isGeminiNative
    ? `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`
    : `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:predict?key=${encodeURIComponent(apiKey)}`;

  const body = isGeminiNative
    ? {
        contents: [{ parts: [{ text: styledPrompt }] }],
        generationConfig: { responseModalities: ['IMAGE'] },
      }
    : {
        instances: [{ prompt: styledPrompt }],
        parameters: { sampleCount: 1, aspectRatio: '16:9' },
      };

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(60_000),
  });

  if (!res.ok) {
    const shortBody = (await res.text().catch(() => '')).replace(/\s+/g, ' ').slice(0, 300);
    throw new Error(`Gemini (${model}) HTTP ${res.status}: ${shortBody || 'empty response'}`);
  }

  const data = await res.json();
  let b64 = null;
  if (isGeminiNative) {
    const parts = data?.candidates?.[0]?.content?.parts ?? [];
    const imgPart = parts.find((p) => p?.inlineData?.data);
    b64 = imgPart?.inlineData?.data ?? null;
  } else {
    b64 = data?.predictions?.[0]?.bytesBase64Encoded ?? null;
  }

  if (!b64) {
    throw new Error(`Gemini (${model}) returned 200 OK but no image payload`);
  }

  return { skipped: false, buffer: Buffer.from(b64, 'base64') };
}

async function tryCloudflareVisual({ styledPrompt }) {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const apiToken = process.env.CLOUDFLARE_API_TOKEN?.trim();
  if (!accountId || !apiToken) {
    return { skipped: true, reason: 'CLOUDFLARE_ACCOUNT_ID or CLOUDFLARE_API_TOKEN not set' };
  }

  const model = (process.env.CLOUDFLARE_IMAGE_MODEL || DEFAULT_CLOUDFLARE_IMAGE_MODEL).trim();
  console.log(`[visual-client] Trying fallback provider Cloudflare Workers AI (${model})...`);

  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${model}`;
  const attempts = [
    { prompt: styledPrompt, steps: 4, width: 1200, height: 628 },
    { prompt: styledPrompt, steps: 4, width: 1280, height: 720 },
    { prompt: styledPrompt, steps: 4 },
  ];

  let res = null;
  let lastBody = '';
  for (const body of attempts) {
    res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(60_000),
    });
    if (res.status !== 400) break;
    lastBody = (await res.text().catch(() => '')).replace(/\s+/g, ' ').slice(0, 300);
  }

  if (!res.ok) {
    const shortBody = lastBody || (await res.text().catch(() => '')).replace(/\s+/g, ' ').slice(0, 300);
    throw new Error(`Cloudflare (${model}) HTTP ${res.status}: ${shortBody || 'empty response'}`);
  }

  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const data = await res.json();
    const b64 = data?.result?.image;
    if (!b64) {
      throw new Error(`Cloudflare (${model}) JSON missing result.image`);
    }
    return { skipped: false, buffer: Buffer.from(b64, 'base64') };
  }

  return { skipped: false, buffer: Buffer.from(await res.arrayBuffer()) };
}

/**
 * 2-Provider Visual Pipeline:
 * 1. Primary: Gemini API (GEMINI_API_KEY, optional GEMINI_IMAGE_MODEL)
 * 2. Fallback: Cloudflare Workers AI (CLOUDFLARE_ACCOUNT_ID + CLOUDFLARE_API_TOKEN, optional CLOUDFLARE_IMAGE_MODEL)
 */
export async function generateVisual({ prompt, slug, outDir }) {
  const styledPrompt = `${String(prompt || '').trim()}\n\nStyle: ${EDITORIAL_STYLE_SUFFIX}`;
  const errors = [];

  try {
    const gem = await tryGeminiVisual({ styledPrompt });
    if (gem.skipped) {
      errors.push(gem.reason);
    } else {
      const saved = validateAndSaveImage(gem.buffer, slug, outDir);
      console.log(`[visual-client] Saved Gemini visual to ${saved.publicPath} (${saved.bytes} bytes)`);
      return { path: saved.publicPath, provider: 'gemini', bytes: saved.bytes };
    }
  } catch (err) {
    console.warn(`[visual-client] Primary Gemini failed: ${err.message}`);
    errors.push(err.message);
  }

  try {
    const cf = await tryCloudflareVisual({ styledPrompt });
    if (cf.skipped) {
      errors.push(cf.reason);
    } else {
      const saved = validateAndSaveImage(cf.buffer, slug, outDir);
      console.log(`[visual-client] Saved Cloudflare visual to ${saved.publicPath} (${saved.bytes} bytes)`);
      return { path: saved.publicPath, provider: 'cloudflare', bytes: saved.bytes };
    }
  } catch (err) {
    console.warn(`[visual-client] Fallback Cloudflare failed: ${err.message}`);
    errors.push(err.message);
  }

  throw new Error(errors.join(' | '));
}

export async function generatePosterVisual(opts) {
  return generateVisual(opts);
}
