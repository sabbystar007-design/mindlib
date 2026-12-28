// js/ai.js — Open Library Fetch, Cloudflare Worker Proxy & Hardened JSON Repair
import { safeGet } from './store.js';

export const PROXY_URL = 'https://mindlib-proxy.sabbystar007.workers.dev';
export const ALLOWED_PROXY_ORIGIN = 'https://sabbystar007-design.github.io';
const FENCE = String.fromCharCode(96, 96, 96);

export const MODEL_CONFIGS = [
  { id: 'gemini-2.5-flash-lite', thinkingLevel: null, dropTemp: false },
  { id: 'gemini-2.5-flash', thinkingLevel: null, dropTemp: false },
  { id: 'gemini-3-flash-preview', thinkingLevel: null, dropTemp: true }
];

export const TTS_MODELS = ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts'];

export function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

export function isProxyOriginAllowed() {
  return location.origin === ALLOWED_PROXY_ORIGIN;
}

export function hasProxyConfigured() {
  return Boolean(PROXY_URL && /^https:\/\//i.test(PROXY_URL));
}

export function buildGeminiRequest(model, personalKey) {
  const path = `/v1beta/models/${model}:generateContent`;
  if (personalKey) {
    return {
      url: `https://generativelanguage.googleapis.com${path}`,
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': personalKey }
    };
  }
  if (hasProxyConfigured()) {
    return {
      url: `${PROXY_URL.replace(/\/+$/, '')}${path}`,
      headers: { 'Content-Type': 'application/json' }
    };
  }
  return null;
}

export async function fetchJsonWithRetry(url, timeoutMs = 11000, retries = 2) {
  let lastErr = null;
  for (let attempt = 0; attempt < retries; attempt++) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const res = await fetch(url, controller ? { signal: controller.signal } : {});
      if (timer) clearTimeout(timer);
      if (res.status === 429 && attempt < retries - 1) {
        await sleep(1300 * (attempt + 1));
        continue;
      }
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } catch (err) {
      if (timer) clearTimeout(timer);
      lastErr = err;
      if (attempt < retries - 1) await sleep(750);
    }
  }
  throw lastErr || new Error('Network error');
}

function stripMarkdownFences(raw) {
  let s = String(raw || '').trim();
  if (s.toLowerCase().startsWith(FENCE + 'json')) s = s.slice(7).trim();
  else if (s.startsWith(FENCE)) s = s.slice(3).trim();
  if (s.endsWith(FENCE)) s = s.slice(0, -3).trim();
  return s;
}

function repairJsonControlChars(str) {
  let out = '', inStr = false, esc = false;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (inStr) {
      if (esc) { out += ch; esc = false; }
      else if (ch === '\\') { out += ch; esc = true; }
      else if (ch === '"') { out += ch; inStr = false; }
      else if (ch === '\n') out += '\\n';
      else if (ch === '\r') out += '\\r';
      else if (ch === '\t') out += '\\t';
      else if (ch.charCodeAt(0) < 32) out += ' ';
      else out += ch;
    } else {
      out += ch;
      if (ch === '"') inStr = true;
    }
  }
  return out;
}

function tryParseJson(rawText, expectArray) {
  const stripped = stripMarkdownFences(rawText);
  const attempts = [stripped];
  const openCh = expectArray ? '[' : '{';
  const closeCh = expectArray ? ']' : '}';
  const first = stripped.indexOf(openCh);
  const last = stripped.lastIndexOf(closeCh);
  if (first !== -1 && last > first) attempts.push(stripped.slice(first, last + 1));

  for (const att of attempts) {
    for (const variant of [att, repairJsonControlChars(att)]) {
      try {
        const parsed = JSON.parse(variant);
        if (expectArray) {
          if (Array.isArray(parsed) && parsed.length) return parsed;
          if (parsed && Array.isArray(parsed.cards) && parsed.cards.length) return parsed.cards;
        } else if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          return parsed;
        }
      } catch {}
    }
  }
  return null;
}

function salvageCompleteCards(raw) {
  const rep = repairJsonControlChars(String(raw || ''));
  const cards = [];
  let inStr = false, esc = false, depth = 0, st = -1;
  for (let i = 0; i < rep.length; i++) {
    const ch = rep[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') inStr = true;
    else if (ch === '{') { if (depth === 0) st = i; depth++; }
    else if (ch === '}' && depth > 0) {
      depth--;
      if (depth === 0 && st !== -1) {
        try {
          const obj = JSON.parse(rep.slice(st, i + 1));
          if (obj && typeof obj === 'object' && (obj.content || obj.argument || obj.claim || obj.outcome || obj.book_a_view)) {
            cards.push(obj);
          }
        } catch {}
        st = -1;
      }
    }
  }
  return cards;
}

export async function callGeminiStructured(personalKey, prompt, schema, expectArray, isCreative, statusCb) {
  const key = personalKey || safeGet('gemini_api_key') || '';
  let lastError = 'Service busy. Please try again.';
  let bestSalvaged = [];

  for (const cfg of MODEL_CONFIGS) {
    let useSchema = Boolean(schema);
    let useThink = Boolean(cfg.thinkingLevel);
    const req = buildGeminiRequest(cfg.id, key);
    if (!req) throw new Error('Proxy URL not configured yet.');

    for (let attempt = 1; attempt <= 2; attempt++) {
      const genCfg = { responseMimeType: 'application/json', maxOutputTokens: 16384 };
      if (useSchema) genCfg.responseSchema = schema;
      if (useThink && cfg.thinkingLevel) genCfg.thinkingConfig = { thinkingLevel: cfg.thinkingLevel };
      if (!cfg.dropTemp) genCfg.temperature = isCreative ? 0.8 : 0.65;

      let res, data;
      try {
        res = await fetch(req.url, {
          method: 'POST',
          headers: req.headers,
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: genCfg })
        });
        data = await res.json();
      } catch (netErr) {
        if (!key && !isProxyOriginAllowed()) throw new Error('Origin blocked by proxy.');
        lastError = (netErr && netErr.message) || 'Network error';
        if (statusCb) statusCb(`Connection blip — retrying (${cfg.id})...`);
        await sleep(1100 * attempt);
        continue;
      }

      const errMsg = (data && data.error && data.error.message) || '';
      if (!res.ok || errMsg) {
        if (res.status === 403 && /origin/i.test(errMsg)) throw new Error('Origin not allowed by proxy.');
        lastError = errMsg || ('HTTP ' + res.status);
        if (res.status === 400 && /responseSchema|response_schema|thinkingConfig|thinking_config|thinkingLevel/i.test(errMsg)) {
          if (/responseSchema|response_schema/i.test(errMsg)) useSchema = false;
          if (/thinking/i.test(errMsg)) useThink = false;
          continue;
        }
        if (res.status === 429 || res.status === 503 || /high demand|overloaded|unavailable/i.test(errMsg)) {
          if (statusCb) statusCb('Model busy — switching/retrying...');
          await sleep(1300 * attempt);
          continue;
        }
        break;
      }

      const cand = data.candidates && data.candidates[0];
      const finishReason = (cand && cand.finishReason) || 'UNKNOWN';
      const rawText = ((cand && cand.content && cand.content.parts) || [])
        .filter((p) => !p.thought && typeof p.text === 'string')
        .map((p) => p.text).join('');

      if (!rawText.trim()) { lastError = 'Empty response'; await sleep(900); continue; }
      const parsed = tryParseJson(rawText, expectArray);
      if (parsed) {
        if (!expectArray || finishReason === 'STOP' || parsed.length >= 2) {
          return { data: parsed, partial: expectArray && finishReason !== 'STOP' };
        }
        if (parsed.length > bestSalvaged.length) bestSalvaged = parsed;
      } else if (expectArray) {
        const sal = salvageCompleteCards(rawText);
        if (sal.length > bestSalvaged.length) bestSalvaged = sal;
      }
      lastError = 'Incomplete JSON';
      if (statusCb) statusCb('Repairing response...');
      await sleep(800);
    }
  }
  if (expectArray && bestSalvaged.length >= 1) return { data: bestSalvaged, partial: true };
  throw new Error(lastError);
}

export async function fetchOpenLibraryPopular(queryStr, limit = 25, offset = 0, sortMode = 'readinglog') {
  const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(queryStr)}&sort=${encodeURIComponent(sortMode)}&fields=key,title,author_name,edition_count,readinglog_count,first_publish_year&limit=${limit}&offset=${offset}`;
  const d = await fetchJsonWithRetry(url, 11000, 2);
  return (d.docs || []).filter((b) => b && b.title).map((b) => {
    const rl = Number(b.readinglog_count || 0);
    const ed = Number(b.edition_count || 1);
    return {
      key: b.key || '',
      source: 'Open Library',
      title: b.title,
      author: (b.author_name && b.author_name[0]) || 'Unknown',
      pop: rl > 0 ? rl : ed * 10,
      badge: rl > 0 ? `${rl.toLocaleString()} readers` : `${ed} ed.`,
      sourceUrl: b.key ? `https://openlibrary.org${b.key}` : ''
    };
  });
}

