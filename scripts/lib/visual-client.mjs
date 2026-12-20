import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import sharp from 'sharp';

const ENV_LOCAL_PATH = path.join(process.cwd(), '.env.local');
if (fs.existsSync(ENV_LOCAL_PATH)) {
  dotenv.config({ path: ENV_LOCAL_PATH, override: false, quiet: true });
}

const DEFAULT_GEMINI_IMAGE_MODEL = 'gemini-2.5-flash-image';
const DEFAULT_CLOUDFLARE_IMAGE_MODEL = '@cf/leonardo/lucid-origin';
const TARGET_WIDTH = 1280;
const TARGET_HEIGHT = 720;

const EDITORIAL_STYLE_SUFFIX = [
  '16:9 widescreen editorial product-design illustration (Linear / Stripe Press / Vercel / Apple keynote aesthetic).',
  'Deep obsidian/charcoal canvas (#0B0B0D to #141416), crisp matte white and off-white key surfaces, subtle cool-gray structural grids, and ONE restrained high-contrast accent color (#F59E0B electric amber or #10B981 emerald or #38BDF8 sky).',
  'Rich layered depth with 5-8 concrete visual elements, ultra-sharp edges, generous breathing room, balanced left-to-right 16:9 composition.',
  'STRICT NEGATIVE RULES: NO garbled or misspelled paragraphs of text, NO watermarks, NO stock-photo smiling office workers, NO generic glowing brains or robots, NO cluttered unreadable dashboards. Keep any text labels minimal or zero.',
].join(' ');

function detectImageFormat(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 12) return null;
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'png';
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}

async function normalizeAndSaveImage(buf, slug, outDir) {
  if (!Buffer.isBuffer(buf) || buf.length <= 10 * 1024) {
    throw new Error(`Generated image too small (${buf?.length ?? 0} bytes, must be > 10KB)`);
  }
  const srcFormat = detectImageFormat(buf);
  if (!srcFormat) {
    throw new Error('Generated buffer does not have valid PNG, JPEG, or WebP magic bytes');
  }

  const srcMeta = await sharp(buf).metadata();
  console.log(
    `[visual-client] Raw provider output: ${srcMeta.width}x${srcMeta.height} (${srcFormat}, ${buf.length} bytes)`
  );

  // Normalize to exact 1280x720 (16:9) lossless PNG
  const normalizedBuf = await sharp(buf)
    .resize(TARGET_WIDTH, TARGET_HEIGHT, { fit: 'cover', position: 'center' })
    .png({ compressionLevel: 9 })
    .toBuffer();

  const outMeta = await sharp(normalizedBuf).metadata();
  if (
    outMeta.width !== TARGET_WIDTH ||
    outMeta.height !== TARGET_HEIGHT ||
    Math.abs(outMeta.width / outMeta.height - 16 / 9) > 0.01
  ) {
    throw new Error(`Normalized image dimensions invalid: ${outMeta.width}x${outMeta.height}`);
  }
  if (normalizedBuf.length <= 10 * 1024) {
    throw new Error(`Normalized PNG too small (${normalizedBuf.length} bytes)`);
  }

  fs.mkdirSync(outDir, { recursive: true });
  // Remove any stale diagram files with old extensions for this slug
  for (const oldExt of ['png', 'jpg', 'webp', 'svg']) {
    const stale = path.join(outDir, `${slug}.${oldExt}`);
    if (fs.existsSync(stale)) {
      fs.unlinkSync(stale);
    }
  }

  const outPath = path.join(outDir, `${slug}.png`);
  fs.writeFileSync(outPath, normalizedBuf);
  return {
    outPath,
    publicPath: `/diagrams/${slug}.png`,
    bytes: normalizedBuf.length,
    width: outMeta.width,
    height: outMeta.height,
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
        generationConfig: {
          responseModalities: ['IMAGE'],
          imageConfig: { aspectRatio: '16:9' },
        },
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

  const runCfModel = async (cfModel, body) => {
    const endpoint = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/${cfModel}`;
    return fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(60_000),
    });
  };

  // Explicit 16:9 widescreen dimensions first; if a model rejects width/height or is unavailable, fall back cleanly
  const attempts = [
    { cfModel: model, body: { prompt: styledPrompt, width: 1344, height: 768 } },
    { cfModel: model, body: { prompt: styledPrompt, width: 1280, height: 720 } },
    { cfModel: '@cf/leonardo/phoenix-1.0', body: { prompt: styledPrompt, width: 1344, height: 768 } },
    { cfModel: '@cf/black-forest-labs/flux-1-schnell', body: { prompt: styledPrompt, steps: 6 } },
  ];

  let res = null;
  let lastBody = '';
  for (const { cfModel, body } of attempts) {
    res = await runCfModel(cfModel, body);
    if (res.ok) break;
    lastBody = (await res.text().catch(() => '')).replace(/\s+/g, ' ').slice(0, 300);
    if (res.status !== 400 && res.status !== 410 && res.status !== 404) break;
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
 * Normalizes every output to exact 1280x720 (16:9) PNG.
 */
export async function generateVisual({ prompt, slug, outDir }) {
  const styledPrompt = `${String(prompt || '').trim()}\n\nArt Direction: ${EDITORIAL_STYLE_SUFFIX}`;
  const errors = [];

  try {
    const gem = await tryGeminiVisual({ styledPrompt });
    if (gem.skipped) {
      errors.push(gem.reason);
    } else {
      const saved = await normalizeAndSaveImage(gem.buffer, slug, outDir);
      console.log(
        `[visual-client] Saved Gemini visual to ${saved.publicPath} (${saved.width}x${saved.height}, ${saved.bytes} bytes)`
      );
      return {
        path: saved.publicPath,
        provider: 'gemini',
        bytes: saved.bytes,
        width: saved.width,
        height: saved.height,
      };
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
      const saved = await normalizeAndSaveImage(cf.buffer, slug, outDir);
      console.log(
        `[visual-client] Saved Cloudflare visual to ${saved.publicPath} (${saved.width}x${saved.height}, ${saved.bytes} bytes)`
      );
      return {
        path: saved.publicPath,
        provider: 'cloudflare',
        bytes: saved.bytes,
        width: saved.width,
        height: saved.height,
      };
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
