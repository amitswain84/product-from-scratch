import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import sharp from 'sharp';

const ENV_LOCAL_PATH = path.join(process.cwd(), '.env.local');
if (fs.existsSync(ENV_LOCAL_PATH)) {
  dotenv.config({ path: ENV_LOCAL_PATH, override: false, quiet: true });
}

const DEFAULT_GEMINI_IMAGE_MODEL = 'gemini-2.5-flash-image';
const DEFAULT_GEMINI_VISION_MODEL = 'gemini-3.5-flash-lite';
const DEFAULT_CLOUDFLARE_IMAGE_MODEL = '@cf/leonardo/lucid-origin';
const TARGET_WIDTH = 1280;
const TARGET_HEIGHT = 720;

export const STRICT_NEGATIVE_PROMPT = [
  'text, words, letters, typography, numbers, labels, titles, captions, UI copy,',
  'illegible text, gibberish, garbled letters, fake handwriting, Lorem ipsum,',
  'watermarks, logos, font characters, speech bubbles, code snippets, axis labels, sticky note writing,',
  'misspelled words, unreadable paragraphs, cartoon clip art, stock photo office people,',
  'glowing blue AI brains, neon cyberpunk slop, cluttered rainbow colors, low contrast, blurry edges,',
  'flat empty background with single lonely icon',
].join(' ');

const EDITORIAL_STYLE_SUFFIX = [
  '16:9 widescreen studio editorial product-design illustration (Linear / Stripe Press / Vercel / Apple keynote aesthetic).',
  'Deep matte obsidian/charcoal canvas (#09090B to #121215), crisp #18181B surfaces, #27272A hairline borders, #F4F4F5 off-white key shapes,',
  'tactile matte-anodized dark aluminum and smoked glass materials, soft top-left studio rim light, subtle ambient occlusion,',
  'STRICT ZERO-TEXT POLICY: ZERO text, ZERO words, ZERO letters, ZERO numbers, ZERO typography anywhere inside the image—represent all UI/card content with sleek horizontal skeleton bars, rounded pill placeholders, geometric status dots, sparklines, progress rings, and pure icons.',
  'Ultra-sharp edges, ~10% safe outer margin.',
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

async function normalizeToPngBuffer(buf) {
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

  return {
    buffer: normalizedBuf,
    bytes: normalizedBuf.length,
    width: outMeta.width,
    height: outMeta.height,
  };
}

function writeFinalDiagram(normalizedBuf, slug, outDir) {
  fs.mkdirSync(outDir, { recursive: true });
  for (const oldExt of ['png', 'jpg', 'webp', 'svg']) {
    const stale = path.join(outDir, `${slug}.${oldExt}`);
    if (fs.existsSync(stale)) {
      fs.unlinkSync(stale);
    }
  }
  const outPath = path.join(outDir, `${slug}.png`);
  fs.writeFileSync(outPath, normalizedBuf);
  const hash = crypto.createHash('sha256').update(normalizedBuf).digest('hex').slice(0, 8);
  return {
    outPath,
    publicPath: `/diagrams/${slug}.png`,
    cacheBustedUrl: `/diagrams/${slug}.png?v=${hash}`,
    hash,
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

async function tryCloudflareVisual({ styledPrompt, negativePrompt }) {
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

  const attempts = [
    { cfModel: model, body: { prompt: styledPrompt, negative_prompt: negativePrompt, width: 1344, height: 768 } },
    { cfModel: model, body: { prompt: styledPrompt, width: 1344, height: 768 } },
    { cfModel: model, body: { prompt: styledPrompt, width: 1280, height: 720 } },
    { cfModel: '@cf/leonardo/phoenix-1.0', body: { prompt: styledPrompt, negative_prompt: negativePrompt, width: 1344, height: 768 } },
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

async function generateOnce({ styledPrompt, negativePrompt }) {
  const errors = [];

  try {
    const gem = await tryGeminiVisual({ styledPrompt });
    if (gem.skipped) {
      errors.push(gem.reason);
    } else {
      const normalized = await normalizeToPngBuffer(gem.buffer);
      return { ...normalized, provider: 'gemini' };
    }
  } catch (err) {
    console.warn(`[visual-client] Primary Gemini failed: ${err.message}`);
    errors.push(err.message);
  }

  try {
    const cf = await tryCloudflareVisual({ styledPrompt, negativePrompt });
    if (cf.skipped) {
      errors.push(cf.reason);
    } else {
      const normalized = await normalizeToPngBuffer(cf.buffer);
      return { ...normalized, provider: 'cloudflare' };
    }
  } catch (err) {
    console.warn(`[visual-client] Fallback Cloudflare failed: ${err.message}`);
    errors.push(err.message);
  }

  throw new Error(errors.join(' | '));
}

async function critiqueVisualWithGemini({ pngBuffer, lesson, archetype }) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const model = (process.env.GEMINI_VISION_MODEL || DEFAULT_GEMINI_VISION_MODEL).trim();
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const prompt = `
Score this 16:9 dark-mode editorial poster for the Product Management lesson below on a 1-10 scale.
Lesson Title: "${lesson?.title || ''}"
Lesson Goal: "${lesson?.goal || ''}"
Expected Archetype: "${archetype || 'editorial'}"

CRITICAL ZERO-TEXT CHECK:
- Inspect the ENTIRE image carefully for ANY visible letters, words, numbers, fake UI text, labels, captions, or gibberish typography.
- If ANY text/letters/numbers/gibberish appear anywhere, set "contains_text_or_gibberish": true AND score "artifact_check" <= 3.

Score each criterion from 1 to 10:
- topic_relevance: Does it visually represent this exact lesson?
- composition_density: Rich 5-8+ cohesive elements, zero empty barren canvas, balanced 16:9 framing?
- theme_harmony_contrast: Sharp dark-mode monochrome base (#09090B-#18181B), restrained accent, crisp edges?
- artifact_check: Zero text/letters/numbers/gibberish, no distorted shapes or sloppy overlaps? (<= 3 if contains_text_or_gibberish is true)

Return ONLY valid JSON:
{
  "contains_text_or_gibberish": <boolean>,
  "topic_relevance": <number 1-10>,
  "composition_density": <number 1-10>,
  "theme_harmony_contrast": <number 1-10>,
  "artifact_check": <number 1-10>,
  "average_score": <number>,
  "fix_note": "<concise 1-sentence fix instruction if any score is weak or text appears, else empty string>"
}
`.trim();

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: prompt },
              { inlineData: { mimeType: 'image/png', data: pngBuffer.toString('base64') } },
            ],
          },
        ],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
      }),
      signal: AbortSignal.timeout(30_000),
    });

    if (!res.ok) {
      const shortBody = (await res.text().catch(() => '')).replace(/\s+/g, ' ').slice(0, 200);
      console.warn(`[visual-client] Vision critique skipped (${model} HTTP ${res.status}): ${shortBody}`);
      return null;
    }

    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;
    const parsed = JSON.parse(text);
    const containsText = Boolean(parsed.contains_text_or_gibberish);
    const artifactScore = containsText ? Math.min(3, Number(parsed.artifact_check) || 3) : Number(parsed.artifact_check);
    const scores = [
      Number(parsed.topic_relevance),
      Number(parsed.composition_density),
      Number(parsed.theme_harmony_contrast),
      artifactScore,
    ].filter((n) => Number.isFinite(n));
    if (scores.length < 4) return null;

    const avg = Number((scores.reduce((a, b) => a + b, 0) / 4).toFixed(2));
    const min = Math.min(...scores);
    return {
      contains_text_or_gibberish: containsText,
      topic_relevance: scores[0],
      composition_density: scores[1],
      theme_harmony_contrast: scores[2],
      artifact_check: scores[3],
      average_score: avg,
      min_score: min,
      fix_note: String(parsed.fix_note || '').trim(),
    };
  } catch (err) {
    console.warn(`[visual-client] Vision critique error (${err.message}); keeping generated image.`);
    return null;
  }
}

/**
 * 2-Provider Visual Pipeline with Vision Self-Critique & 1x Auto-Retry:
 * 1. Primary: Gemini API
 * 2. Fallback: Cloudflare Workers AI
 * 3. Vision Critique: Gemini Vision (scores 1-10; retries once if avg < 7.5 or min < 6)
 */
export async function generateVisual({
  prompt,
  negativePrompt = STRICT_NEGATIVE_PROMPT,
  slug,
  outDir,
  lesson = null,
  archetype = 'editorial',
}) {
  const baseStyledPrompt = [
    String(prompt || '').trim(),
    `Art Direction: ${EDITORIAL_STYLE_SUFFIX}`,
    `Avoid: ${negativePrompt}`,
  ].join('\n\n');

  let best = await generateOnce({ styledPrompt: baseStyledPrompt, negativePrompt });
  let bestCritique = await critiqueVisualWithGemini({
    pngBuffer: best.buffer,
    lesson,
    archetype,
  });

  if (bestCritique) {
    console.log(
      `[visual-client] Vision critique #1: avg=${bestCritique.average_score}/10 (min=${bestCritique.min_score}) — ${JSON.stringify(bestCritique)}`
    );
  }

  let retried = false;
  const needsRetry =
    bestCritique &&
    (bestCritique.contains_text_or_gibberish || bestCritique.average_score < 7.5 || bestCritique.min_score < 6);

  if (needsRetry) {
    retried = true;
    const zeroTextFix = bestCritique.contains_text_or_gibberish
      ? 'Regenerate the exact same 16:9 composition and visual quality, but completely remove ALL letters, words, numbers, and text from every card, block, and shape—replace all text lines with clean solid geometric skeleton bars and pure icons.'
      : '';
    const retryPrompt = [
      baseStyledPrompt,
      `CRITICAL VISUAL FIX REQUIRED: ${[zeroTextFix, bestCritique.fix_note].filter(Boolean).join(' ')}`,
    ].join('\n\n');

    console.log('[visual-client] Visual failed zero-text/quality threshold; regenerating once...');
    try {
      const candidate = await generateOnce({ styledPrompt: retryPrompt, negativePrompt });
      const candidateCritique = await critiqueVisualWithGemini({
        pngBuffer: candidate.buffer,
        lesson,
        archetype,
      });

      if (candidateCritique) {
        console.log(
          `[visual-client] Vision critique #2: avg=${candidateCritique.average_score}/10 (min=${candidateCritique.min_score}, text=${candidateCritique.contains_text_or_gibberish})`
        );
        // Prefer a clean zero-text image over one with gibberish letters
        const bestHasText = bestCritique.contains_text_or_gibberish;
        const candHasText = candidateCritique.contains_text_or_gibberish;
        if ((bestHasText && !candHasText) || (bestHasText === candHasText && candidateCritique.average_score >= bestCritique.average_score)) {
          best = candidate;
          bestCritique = candidateCritique;
        }
      } else {
        best = candidate;
      }
    } catch (retryErr) {
      console.warn(`[visual-client] Visual retry failed (${retryErr.message}); keeping attempt #1.`);
    }
  }

  const saved = writeFinalDiagram(best.buffer, slug, outDir);
  console.log(
    `[visual-client] Saved ${best.provider} visual to ${saved.cacheBustedUrl} (${best.width}x${best.height}, ${best.bytes} bytes, score=${bestCritique?.average_score ?? 'unscored'}, text=${bestCritique?.contains_text_or_gibberish ?? 'unknown'}, retried=${retried})`
  );

  return {
    path: saved.publicPath,
    url: saved.cacheBustedUrl,
    hash: saved.hash,
    provider: best.provider,
    bytes: best.bytes,
    width: best.width,
    height: best.height,
    archetype,
    visual_score: bestCritique?.average_score ?? null,
    contains_text_or_gibberish: bestCritique?.contains_text_or_gibberish ?? null,
    retried,
  };
}

export async function generatePosterVisual(opts) {
  return generateVisual(opts);
}
