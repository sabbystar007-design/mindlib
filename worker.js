export default {
  async fetch(request, env) {
    const allowedOrigin = 'https://sabbystar007-design.github.io';
    const origin = request.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': origin === allowedOrigin ? origin : allowedOrigin,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, x-goog-api-key',
      'Access-Control-Expose-Headers': 'X-MindLib-Provider'
    };

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'POST') return new Response('Method Not Allowed', { status: 405, headers: cors });
    if (origin && origin !== allowedOrigin) {
      return new Response(JSON.stringify({ error: { message: 'Origin not allowed by proxy.' } }), {
        status: 403,
        headers: { ...cors, 'Content-Type': 'application/json' }
      });
    }

    const url = new URL(request.url);
    const bodyText = await request.text();
    let payload = {};
    try { payload = JSON.parse(bodyText); } catch (e) {}

    // Extract prompt text for shared KV cache & fallback providers
    const promptText = payload?.contents?.[0]?.parts?.[0]?.text || '';
    const isAudio = Array.isArray(payload?.generationConfig?.responseModalities) &&
      payload.generationConfig.responseModalities.includes('AUDIO');

    // Tier 2: Shared Cloudflare KV Cache (text requests only)
    let kvKey = '';
    if (!isAudio && env.MINDLIB_KV && promptText) {
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(promptText));
      const hash = [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
      kvKey = 'ml_v1_' + hash;
      const hit = await env.MINDLIB_KV.get(kvKey);
      if (hit) {
        return new Response(hit, {
          status: 200,
          headers: { ...cors, 'Content-Type': 'application/json', 'X-MindLib-Provider': 'kv' }
        });
      }
    }

    const wrapAsGemini = (text) => JSON.stringify({
      candidates: [{ finishReason: 'STOP', content: { parts: [{ text }] } }]
    });

    const saveKv = async (respText) => {
      if (kvKey && env.MINDLIB_KV && respText) {
        await env.MINDLIB_KV.put(kvKey, respText, { expirationTtl: 60 * 60 * 24 * 30 });
      }
    };

    // Tier 3A: Gemini (Primary)
    if (env.GEMINI_API_KEY) {
      const gemUrl = `https://generativelanguage.googleapis.com${url.pathname}?key=${env.GEMINI_API_KEY}`;
      try {
        const gRes = await fetch(gemUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: bodyText });
        if (gRes.ok) {
          const gText = await gRes.text();
          if (!isAudio) await saveKv(gText);
          return new Response(gText, {
            status: 200,
            headers: { ...cors, 'Content-Type': 'application/json', 'X-MindLib-Provider': 'gemini' }
          });
        }
        if (isAudio || (gRes.status !== 429 && gRes.status !== 503)) {
          return new Response(await gRes.text(), {
            status: gRes.status,
            headers: { ...cors, 'Content-Type': 'application/json', 'X-MindLib-Provider': 'gemini' }
          });
        }
      } catch (e) {}
    }

    if (isAudio) {
      return new Response(JSON.stringify({ error: { message: 'HD TTS quota reached. Switch to Device Voice (Free).' } }), {
        status: 429,
        headers: { ...cors, 'Content-Type': 'application/json', 'X-MindLib-Provider': 'gemini' }
      });
    }

    const sysMsg = 'Return ONLY valid JSON matching the user request. No markdown fences or extra prose.';

    // Tier 3B: Cloudflare Workers AI (10,000 Neurons/day free)
    if (env.AI && promptText) {
      try {
        const aiOut = await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
          messages: [{ role: 'system', content: sysMsg }, { role: 'user', content: promptText }],
          max_tokens: 2048
        });
        const text = aiOut?.response || '';
        if (text) {
          const wrapped = wrapAsGemini(text);
          await saveKv(wrapped);
          return new Response(wrapped, {
            status: 200,
            headers: { ...cors, 'Content-Type': 'application/json', 'X-MindLib-Provider': 'workers' }
          });
        }
      } catch (e) {}
    }

    // Tier 3C: OpenRouter (:free models)
    if (env.OPENROUTER_API_KEY && promptText) {
      try {
        const orRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${env.OPENROUTER_API_KEY}`
          },
          body: JSON.stringify({
            model: 'openrouter/free',
            messages: [{ role: 'system', content: sysMsg }, { role: 'user', content: promptText }],
            temperature: 0.65
          })
        });
        if (orRes.ok) {
          const orJson = await orRes.json();
          const text = orJson?.choices?.[0]?.message?.content || '';
          if (text) {
            const wrapped = wrapAsGemini(text);
            await saveKv(wrapped);
            return new Response(wrapped, {
              status: 200,
              headers: { ...cors, 'Content-Type': 'application/json', 'X-MindLib-Provider': 'openrouter' }
            });
          }
        }
      } catch (e) {}
    }

    // Tier 3D: Groq
    if (env.GROQ_API_KEY && promptText) {
      try {
        const grRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${env.GROQ_API_KEY}`
          },
          body: JSON.stringify({
            model: 'openai/gpt-oss-120b',
            messages: [{ role: 'system', content: sysMsg }, { role: 'user', content: promptText }],
            temperature: 0.65
          })
        });
        if (grRes.ok) {
          const grJson = await grRes.json();
          const text = grJson?.choices?.[0]?.message?.content || '';
          if (text) {
            const wrapped = wrapAsGemini(text);
            await saveKv(wrapped);
            return new Response(wrapped, {
              status: 200,
              headers: { ...cors, 'Content-Type': 'application/json', 'X-MindLib-Provider': 'groq' }
            });
          }
        }
      } catch (e) {}
    }

    return new Response(JSON.stringify({ error: { message: 'All free AI providers are temporarily busy. Try again shortly.' } }), {
      status: 429,
      headers: { ...cors, 'Content-Type': 'application/json' }
    });
  }
};
