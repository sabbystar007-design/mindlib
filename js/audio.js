// js/audio.js — TTS Audio Engine, Real Web Audio EQ & Expanded Player Controls
import { buildGeminiRequest, TTS_MODELS } from './ai.js';

export const EXPORT_SAMPLE_RATE = 24000;

export function base64ToBytes(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export function buildWavHeader(pcmByteLen, sr = EXPORT_SAMPLE_RATE) {
  const h = new ArrayBuffer(44);
  const v = new DataView(h);
  const ws = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  ws(0, 'RIFF'); v.setUint32(4, 36 + pcmByteLen, true);
  ws(8, 'WAVE'); ws(12, 'fmt '); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true);
  v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  ws(36, 'data'); v.setUint32(40, pcmByteLen, true);
  return new Uint8Array(h);
}

export function wrapPcmAsWav(pcm, sr = EXPORT_SAMPLE_RATE) {
  return new Blob([buildWavHeader(pcm.length, sr), pcm], { type: 'audio/wav' });
}

export function bytesToWavBlob(bytes, mime = '') {
  if (bytes.length >= 4 && bytes[0] === 82 && bytes[1] === 73) return new Blob([bytes], { type: 'audio/wav' });
  const m = /rate=(\d+)/i.exec(mime);
  return wrapPcmAsWav(bytes, m ? parseInt(m[1], 10) : EXPORT_SAMPLE_RATE);
}

export async function fetchGeminiTtsAudio(personalKey, verbatim, voiceName, toneStyle) {
  const trimmed = verbatim.length > 4200 ? verbatim.slice(0, 4200) : verbatim;
  let lastErr = 'TTS error';
  for (const model of TTS_MODELS) {
    const req = buildGeminiRequest(model, personalKey);
    if (!req) throw new Error('Proxy missing');
    const res = await fetch(req.url, {
      method: 'POST',
      headers: req.headers,
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: trimmed, speechMetadata: { style: toneStyle } }] }],
        generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { voice: voiceName } } }
      })
    });
    const data = await res.json();
    const parts = (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
    const ap = parts.find((p) => (p.inlineData && p.inlineData.data) || (p.inline_data && p.inline_data.data));
    if (ap) {
      const inl = ap.inlineData || ap.inline_data;
      const wav = bytesToWavBlob(base64ToBytes(inl.data), inl.mimeType || inl.mime_type || '');
      return { url: URL.createObjectURL(wav), wavBlob: wav };
    }
    lastErr = (data.error && data.error.message) || ('HTTP ' + res.status);
  }
  throw new Error(lastErr);
}

const eqGraph = { ready: false, ctx: null, src: null, low: null, high: null };

export function applyVoiceToneEq(audioEl, mode = 'studio', existingCtx = null) {
  if (!audioEl) return;
  try {
    if (!eqGraph.ready) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = existingCtx || new AC();
      const src = ctx.createMediaElementSource(audioEl);
      const low = ctx.createBiquadFilter();
      low.type = 'lowshelf';
      low.frequency.value = 260;
      const high = ctx.createBiquadFilter();
      high.type = 'highshelf';
      high.frequency.value = 3200;
      src.connect(low);
      low.connect(high);
      high.connect(ctx.destination);
      Object.assign(eqGraph, { ready: true, ctx, src, low, high });
    }
    if (eqGraph.ctx.state === 'suspended') eqGraph.ctx.resume().catch(() => {});
    if (mode === 'warm') {
      eqGraph.low.gain.value = 4.5;
      eqGraph.high.gain.value = -4.0;
    } else if (mode === 'commute') {
      eqGraph.low.gain.value = -3.0;
      eqGraph.high.gain.value = 5.0;
    } else {
      eqGraph.low.gain.value = 0;
      eqGraph.high.gain.value = 1.5;
    }
  } catch {}
}

export function bindExpandedPlayerControls({
  onClose, onFlipCover, onClip, onTogglePlay, onPrev, onNext, onSkipBack15, onSkipFwd15
}) {
  const bind = (id, fn) => {
    const el = document.getElementById(id);
    if (el && typeof fn === 'function') {
      el.onclick = (e) => { e.stopPropagation(); fn(e); };
    }
  };
  bind('lfCloseBtn', onClose);
  bind('lfCoverWrap', onFlipCover);
  bind('lfClipBtn', onClip);
  bind('lfPlayBtn', onTogglePlay);
  bind('lfPrevBtn', onPrev);
  bind('lfNextBtn', onNext);
  bind('lfBack15Btn', onSkipBack15);
  bind('lfFwd15Btn', onSkipFwd15);
}
