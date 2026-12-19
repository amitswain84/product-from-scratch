import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import dotenv from 'dotenv';
import OpenAI from 'openai';

const ROOT = process.cwd();
const ENV_LOCAL_PATH = path.join(ROOT, '.env.local');
const CONFIG_PATH = path.join(ROOT, '.ai', 'engine-config.json');

if (fs.existsSync(ENV_LOCAL_PATH)) {
  dotenv.config({ path: ENV_LOCAL_PATH, override: false, quiet: true });
}

function loadApiConfig() {
  if (!fs.existsSync(CONFIG_PATH)) {
    throw new Error(`Missing engine config at ${CONFIG_PATH}`);
  }
  const config = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  if (!config?.api?.base_url || !config?.api?.writer_model || !config?.api?.critic_model) {
    throw new Error('Invalid api configuration in .ai/engine-config.json');
  }
  return config.api;
}

function createClient(apiConfig) {
  const apiKey = process.env.NVIDIA_API_KEY;
  if (!apiKey || apiKey.trim() === '') {
    throw new Error(
      'NVIDIA_API_KEY is missing. Set it in .env.local for local runs or as a GitHub Actions secret.'
    );
  }
  return new OpenAI({
    apiKey,
    baseURL: apiConfig.base_url,
    timeout: 120_000,
  });
}

function isRetryableError(err) {
  const status = err?.status ?? err?.statusCode ?? err?.response?.status;
  if ([429, 500, 502, 503, 504].includes(status)) return true;

  const code = err?.code || err?.cause?.code || '';
  if (['ETIMEDOUT', 'ECONNRESET', 'ECONNABORTED', 'ENOTFOUND', 'EAI_AGAIN'].includes(code)) {
    return true;
  }

  const msg = String(err?.message || '').toLowerCase();
  return msg.includes('timeout') || msg.includes('timed out') || msg.includes('rate limit');
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callWithRetry({
  model,
  systemPrompt,
  userPrompt,
  temperature,
  maxTokens,
  jsonMode = false,
  extraBody = {},
}) {
  const apiConfig = loadApiConfig();
  const client = createClient(apiConfig);
  const maxRetries = Number.isInteger(apiConfig.max_retries) ? apiConfig.max_retries : 3;
  const backoffs = Array.isArray(apiConfig.retry_backoff_seconds)
    ? apiConfig.retry_backoff_seconds
    : [15, 45, 90];

  const messages = [];
  if (systemPrompt) {
    messages.push({ role: 'system', content: systemPrompt });
  }
  messages.push({ role: 'user', content: userPrompt });

  let lastError;
  let bodyExtras = { ...extraBody };
  if (model.toLowerCase().includes('nemotron')) {
    bodyExtras.chat_template_kwargs = {
      force_nonempty_content: true,
      ...(bodyExtras.chat_template_kwargs || {}),
    };
  }
  if (jsonMode) {
    bodyExtras.response_format = { type: 'json_object' };
  }
  for (let attempt = 1; attempt <= maxRetries + 1; attempt += 1) {
    try {
      console.log(`[nvidia-client] Calling ${model} (attempt ${attempt}/${maxRetries + 1})...`);
      const response = await client.chat.completions.create({
        model,
        messages,
        temperature,
        max_tokens: maxTokens,
        ...bodyExtras,
      });

      const content = response.choices?.[0]?.message?.content ?? '';
      if (content.trim() === '' && !bodyExtras.chat_template_kwargs?.force_nonempty_content) {
        console.warn(`[nvidia-client] ${model} returned empty content; retrying with force_nonempty_content=true...`);
        bodyExtras = {
          ...bodyExtras,
          chat_template_kwargs: {
            ...(bodyExtras.chat_template_kwargs || {}),
            force_nonempty_content: true,
          },
        };
        continue;
      }

      const usage = response.usage;
      if (usage) {
        console.log(
          `[nvidia-client] ${model} ok — tokens: prompt=${usage.prompt_tokens ?? '?'} completion=${usage.completion_tokens ?? '?'} total=${usage.total_tokens ?? '?'}`
        );
      } else {
        console.log(`[nvidia-client] ${model} ok`);
      }
      return content;
    } catch (err) {
      lastError = err;
      const canRetry = attempt <= maxRetries && isRetryableError(err);
      if (!canRetry) {
        throw err;
      }
      const waitSec = backoffs[Math.min(attempt - 1, backoffs.length - 1)] ?? 15;
      console.warn(
        `[nvidia-client] ${model} failed (${err?.status ?? err?.code ?? err?.message}); retrying in ${waitSec}s...`
      );
      await sleep(waitSec * 1000);
    }
  }

  throw lastError;
}

export async function callWriter({
  systemPrompt = '',
  userPrompt,
  temperature = 0.7,
  maxTokens = 4096,
  jsonMode = false,
}) {
  const apiConfig = loadApiConfig();
  return callWithRetry({
    model: apiConfig.writer_model,
    systemPrompt,
    userPrompt,
    temperature,
    maxTokens,
    jsonMode,
  });
}

export async function callCritic({
  systemPrompt = '',
  userPrompt,
  temperature = 0.2,
  maxTokens = 2048,
  jsonMode = false,
}) {
  const apiConfig = loadApiConfig();
  return callWithRetry({
    model: apiConfig.critic_model,
    systemPrompt,
    userPrompt,
    temperature,
    maxTokens,
    jsonMode,
  });
}

function extractBalancedJsonObject(str) {
  const start = str.indexOf('{');
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < str.length; i += 1) {
    const ch = str[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
    } else if (ch === '{') {
      depth += 1;
    } else if (ch === '}') {
      depth -= 1;
      if (depth === 0) {
        return str.slice(start, i + 1);
      }
    }
  }
  return null;
}

export function extractJson(text) {
  if (typeof text !== 'string') {
    throw new Error('extractJson expected a string');
  }
  let cleaned = text
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .trim();

  const fenceMatch =
    cleaned.match(/```json\s*([\s\S]*?)\s*```/i) ||
    cleaned.match(/```\s*\n([\s\S]*?)\s*```/i);
  if (fenceMatch) {
    cleaned = fenceMatch[1].trim();
  }

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    const balanced = extractBalancedJsonObject(cleaned);
    if (balanced) {
      return JSON.parse(balanced);
    }
    throw new Error(`Failed to parse JSON from model output: ${err.message}`);
  }
}

async function runSmokeTest() {
  console.log('Running NVIDIA NIM client smoke test...');
  const writerReply = await callWriter({
    systemPrompt: 'Follow instructions strictly.',
    userPrompt: 'Reply with exactly: WRITER_OK',
    temperature: 0,
    maxTokens: 256,
  });
  console.log('Writer response:', writerReply.trim());

  const criticReply = await callCritic({
    systemPrompt: 'Follow instructions strictly.',
    userPrompt: 'Reply with exactly: CRITIC_OK',
    temperature: 0,
    maxTokens: 256,
  });
  console.log('Critic response:', criticReply.replace(/<think>[\s\S]*?<\/think>/gi, '').trim());
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain && process.argv.includes('--test')) {
  runSmokeTest().catch((err) => {
    console.error('Smoke test failed:', err?.status ?? '', err?.message || err);
    process.exit(1);
  });
}
