import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

const ENV_LOCAL_PATH = path.join(process.cwd(), '.env.local');
if (fs.existsSync(ENV_LOCAL_PATH)) {
  dotenv.config({ path: ENV_LOCAL_PATH, override: false, quiet: true });
}

const POSTER_STYLE_SUFFIX =
  'Wide landscape 1200x628 (1.91:1) editorial minimalist illustration on a matte dark background (#0A0A0A), crisp monochrome lines (#FAFAFA), at most 1-2 subtle accent colors (#10B981 or #F59E0B), keep all diagram text centered inside the safe middle 80% of the canvas away from edges, avoid bright beige or yellow paper backgrounds, zero clutter, no watermarks.';

export async function generateNapkinVisual({ prompt, slug, outDir }) {
  const apiKey = process.env.NAPKIN_API_KEY;
  if (!apiKey || apiKey.trim() === '') {
    console.warn('[visual-client] NAPKIN_API_KEY not set — skipping Napkin AI visual.');
    return null;
  }

  try {
    fs.mkdirSync(outDir, { recursive: true });
    console.log(`[visual-client] Requesting Napkin AI visual for "${slug}"...`);

    const createRes = await fetch('https://api.napkin.ai/v1/visual', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        format: 'svg',
        content: prompt,
        color_mode: 'dark',
        transparent: true,
        orientation: 'landscape',
        width: 1200,
        height: 628,
      }),
      signal: AbortSignal.timeout(45_000),
    });

    if (!createRes.ok) {
      console.warn(`[visual-client] Napkin AI returned ${createRes.status}; skipping.`);
      return null;
    }

    const createData = await createRes.json();
    let downloadUrl = createData?.generated_files?.[0]?.url || createData?.url || null;
    const requestId = createData?.id;

    if (!downloadUrl && requestId) {
      for (let i = 0; i < 10; i += 1) {
        await new Promise((r) => setTimeout(r, 2000));
        const statusRes = await fetch(`https://api.napkin.ai/v1/visual/${requestId}/status`, {
          headers: { Authorization: `Bearer ${apiKey}` },
          signal: AbortSignal.timeout(15_000),
        });
        if (!statusRes.ok) break;
        const statusData = await statusRes.json();
        downloadUrl = statusData?.generated_files?.[0]?.url || statusData?.url || null;
        if (downloadUrl || statusData?.status === 'failed') break;
      }
    }

    if (!downloadUrl) {
      console.warn('[visual-client] Napkin AI did not return a downloadable visual URL; skipping.');
      return null;
    }

    const fileRes = await fetch(downloadUrl, { signal: AbortSignal.timeout(30_000) });
    if (!fileRes.ok) {
      console.warn(`[visual-client] Failed to download Napkin visual (${fileRes.status}); skipping.`);
      return null;
    }

    const contentType = fileRes.headers.get('content-type') || '';
    const ext = contentType.includes('png') || downloadUrl.endsWith('.png') ? 'png' : 'svg';
    const outPath = path.join(outDir, `${slug}.${ext}`);
    const buf = Buffer.from(await fileRes.arrayBuffer());
    fs.writeFileSync(outPath, buf);

    console.log(`[visual-client] Saved Napkin visual to public/diagrams/${slug}.${ext}`);
    return `/diagrams/${slug}.${ext}`;
  } catch (err) {
    console.warn(`[visual-client] Napkin AI error (${err.message}); skipping.`);
    return null;
  }
}

async function tryCloudflarePoster({ styledPrompt, outPath }) {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const apiToken = process.env.CLOUDFLARE_API_TOKEN;
  if (!accountId || !apiToken) return false;

  console.log('[visual-client] Generating 1200x628 poster via Cloudflare Workers AI...');
  const endpoint = `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/black-forest-labs/flux-1-schnell`;
  const attempts = [
    { prompt: styledPrompt, steps: 4, width: 1200, height: 628 },
    { prompt: styledPrompt, steps: 4, width: 1280, height: 720 },
    { prompt: styledPrompt, steps: 4 },
  ];

  let res = null;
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
  }

  if (!res.ok) {
    throw new Error(`Cloudflare AI returned ${res.status}`);
  }

  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const data = await res.json();
    const b64 = data?.result?.image;
    if (!b64) throw new Error('Cloudflare AI JSON missing result.image');
    fs.writeFileSync(outPath, Buffer.from(b64, 'base64'));
    return true;
  }

  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(outPath, buf);
  return true;
}

async function tryGeminiPoster({ styledPrompt, outPath }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return false;

  console.log('[visual-client] Generating poster via Gemini API...');
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:predict?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        instances: [{ prompt: styledPrompt }],
        parameters: { sampleCount: 1, aspectRatio: '16:9' },
      }),
      signal: AbortSignal.timeout(60_000),
    }
  );

  if (!res.ok) {
    throw new Error(`Gemini API returned ${res.status}`);
  }

  const data = await res.json();
  const b64 = data?.predictions?.[0]?.bytesBase64Encoded;
  if (!b64) {
    throw new Error('Gemini API response missing bytesBase64Encoded');
  }
  fs.writeFileSync(outPath, Buffer.from(b64, 'base64'));
  return true;
}

export async function generatePosterVisual({ prompt, slug, outDir }) {
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, `${slug}.png`);
  const styledPrompt = `${prompt.trim()}\n\nStyle: ${POSTER_STYLE_SUFFIX}`;

  try {
    if (await tryCloudflarePoster({ styledPrompt, outPath })) {
      console.log(`[visual-client] Saved Cloudflare poster to public/diagrams/${slug}.png`);
      return `/diagrams/${slug}.png`;
    }
  } catch (err) {
    console.warn(`[visual-client] Cloudflare poster failed (${err.message}); trying Gemini fallback...`);
  }

  try {
    if (await tryGeminiPoster({ styledPrompt, outPath })) {
      console.log(`[visual-client] Saved Gemini poster to public/diagrams/${slug}.png`);
      return `/diagrams/${slug}.png`;
    }
  } catch (err) {
    console.warn(`[visual-client] Gemini poster failed (${err.message}); skipping.`);
    return null;
  }

  console.warn('[visual-client] No poster API keys configured (CLOUDFLARE_* or GEMINI_API_KEY) — skipping poster.');
  return null;
}
