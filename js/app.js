// js/app.js — MindLib v8.13 Complete Feature Parity (All v8.12 Single-File Features Restored)
import {
  hydrateAndMigrateKV, safeGet, safeSet, safeRemove, safeParse,
  idbPut, idbGet, idbGetAll, idbDelete, renderVirtualList
} from './store.js';
import {
  PROXY_URL, ALLOWED_PROXY_ORIGIN, isProxyOriginAllowed, hasProxyConfigured,
  callGeminiStructured, fetchOpenLibraryPopular, fetchJsonWithRetry, sleep
} from './ai.js';
import {
  EXPORT_SAMPLE_RATE, buildWavHeader, fetchGeminiTtsAudio,
  applyVoiceToneEq, bindExpandedPlayerControls
} from './audio.js';
import {
  RING_CIRC, PIN_RING_PERIM, LF_PLAY_RING_CIRC, SPEED_STEPS, SLEEP_MODES,
  SRS_INTERVALS, COUNCIL_VOICES, MAIN_TAB_ORDER, LAB_TOOL_LABELS,
  SMART_LINK_TERMS, THEMES, EXPORT_PALETTES, EDITORIAL_COVER_PALETTES,
  WRITING_VOICES, LIFE_ROLES, FOCUS_PAINS_GROUPS, SITUATION_PACKS,
  TRACK_DOMAINS, GUIDED_TRACKS, BOOK_ERAS, TOUR_SLIDES, MANUAL_SECTIONS,
  MOODS, QUIZ_QUESTIONS, VOICE_OPTIONS, GENRES, LENS_OPTIONS, CLASSIC_BOOKS,
  DEBATE_STYLES, VOICE_PAIRS, DEBATE_TOPICS, COUNCIL_PRESETS, COUNCIL_TONES,
  COUNCIL_DILEMMAS, GENRE_COMBOS, GENRE_CONCEPTS,
  CARD_SCHEMA, SINGLE_CARD_SCHEMA, CONTRA_SCHEMA, MINDMAP_SCHEMA, TOC_SCHEMA,
  CHAPTER_BATCH_SCHEMA, CASES_SCHEMA, CHEAT_SCHEMA, DRILL_SCHEMA, QUIZ_SCHEMA,
  DEBATE_SCHEMA, COUNCIL_SCHEMA, PRACTICE_SCHEMA, LENS_SCHEMA, TEACH_SCHEMA,
  GLOSSARY_SCHEMA, LINEAGE_SCHEMA, COMPARE_SCHEMA, BILINGUAL_SCHEMA,
  REALITY_SCHEMA, MASHUP_SCHEMA
} from './data.js';
import {
  cleanDisplayText, escapeXml, slugKey, hexToRgb, pdfSafeText, triggerBlobDownload,
  getPaletteById, wrapCanvasLines, stampQrOnCanvas, getPdfColors, fillPdfPageBg,
  addStyledPdfPage, drawPdfCoverPage, renderPdfSectionStyled, finalizePdfFooters,
  generateAndDownloadEpub, downloadAnkiCsv, downloadObsidianMarkdown,
  downloadDailyReminderIcs, drawCarouselSlide
} from './export.js';

const $ = (id) => document.getElementById(id);
const haptic = (p) => { try { if (navigator.vibrate) navigator.vibrate(p || 15); } catch {} };
const escapeHtml = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escapeAttr = (s) => escapeHtml(s).replace(/"/g, '&quot;');
const safeHttpUrl = (u) => { const s = String(u || '').trim(); return /^https?:\/\//i.test(s) ? s : ''; };
const hashStr = (s) => { let h = 2166136261; const str = String(s || ''); for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); };
const sanitizeCardTitle = (raw, fb) => cleanDisplayText(raw || '').replace(/^(?:card\s*\d+\s*[:\-–—.]\s*|\d+[.)]\s*)/i, '').replace(/^["'“”‘’]+|["'“”‘’]+$/g, '').trim() || fb;
const formatTimeSec = (sec) => { if (!isFinite(sec) || sec < 0) return '0:00'; const t = Math.floor(sec); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
const getGenreById = (id) => GENRES.find((g) => g.id === id) || GENRES[0];
const getThemeObj = (id) => THEMES.find((t) => t.id === id) || THEMES[0];
const getExportPalette = () => getPaletteById(exportPrefsState.paletteId);
const localDateKey = (dObj) => { const d = dObj || new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const shuffleArray = (arr) => { const c = arr.slice(); for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c; };
const matchGenreIdByName = (s) => { const q = String(s || '').toLowerCase(); if (!q) return ''; const h = GENRES.find((g) => g.name.toLowerCase().includes(q) || q.includes(g.id)); return h ? h.id : ''; };
const getCaseColor = (cat) => ({ experiment: '#38bdf8', failure: '#fb7185', historical: '#f59e0b', modern: '#22c55e' }[cat] || 'var(--accent)');
const estimateReadTime = (t) => { const s = Math.max(15, Math.round((String(t || '').trim().split(/\s+/).filter(Boolean).length / 210) * 60)); return s < 60 ? `~${s} sec` : `~${Math.round(s / 60)} min`; };

// --- Global State ---
let uiPrefs = null, activeMainTab = 'discover', activeLabTab = 'reviews', labInHub = true, deckInTrack = false;
let currentThemeId = 'midnight', currentMood = 'locked', currentBook = null, activeDiscoverDepth = 'spark';
let currentCards = [], activeCardIndex = 0, insightRound = 1, profileTab = 'saved', historySpineMode = false;
let currentLensMap = {}, activeLens = 'original', bilingualMap = {}, activeBilingual = false, counterpointMap = {};
let currentCheatData = null, currentCases = [], casesFilterCat = 'all', casesSpoiler = true, casesSort = 'order', casesViewMode = 'timeline';
let currentMindmap = null, mmLayout = 'radial', mmZoom = 1, sketchSeedMap = {};
let doodleCtxState = { idx: -1, color: '#38bdf8', drawing: false, history: [] };
let lastSearchResults = [], discoverLoading = false, discoverSearchRunId = 0;
let quizStep = 0, quizAnswers = {}, quizNote = '', quizResults = [];
let currentGenre = GENRES[0], currentGenreSort = 'readinglog', genreBooks = [], genreLoading = false, genreLoadRunId = 0;
let sumStates = { discover: { book: null, data: null, items: [], runId: 0, generating: false }, genre: { book: null, data: null, items: [], runId: 0, generating: false } };
let currentDebate = null, currentCouncil = null, graphNodes = [], conZoom = 1;
let drillState = { running: false, items: [], idx: 0, score: 0, combo: 0, timeLeft: 60, timerId: null };
let sprintState = { mins: 5, secsLeft: 300, running: false, timerId: null };
let askCtx = { book: null, contextText: '', messages: [], busy: false };
let activePlaylistQueue = [], activePlaylistIdx = 0, activePlaylistName = '', tourSlideIdx = 0;
let tracksFilterState = { q: '', domain: 'all', mastery: 'all', duration: 'all', startedOnly: false, sort: 'rec', limit: 20 };
let activeRoadmapTrackId = '', activeExpandedTrackId = '';
let exportPrefsState = { paletteId: 'linen_navy', pdfStyle: 'classic', palFilter: 'all', qr: true, scope: 'discover' };
let reducedFx = false, highContrast = false, eqStyle = 'halo', dwellMode = 'balanced';
let lfFlipped = false, kcFilter = 'all', wakeLockSentinel = null, activeUndoFn = null, vizRafId = null, vizPhase = 0;
let digestSlideIdx = 0, rsvpWords = [], rsvpIdx = 0, rsvpTimer = null, rsvpRunning = false;
let sbIdx = 0, sbTimer = null, sbPlaying = false, pendingRestoreData = null, activeSelText = '';
let returnScrollY = null, returnPillTimer = null, lastScrollY = 0, suppressWordClickUntil = 0;

// --- Audio State ---
const ttsAudio = new Audio(), audioCache = new Map();
let audioDecodeCtx = null, ttsState = 'idle', ttsEngine = 'none', ttsMode = 'none', ttsSumScope = 'genre';
let ttsSummaryIdx = -1, ttsDebateIdx = -1, ttsCouncilIdx = -1;
let lastAudioCtx = { mode: 'none', scope: 'discover', idx: 0 };
let activeSpeechId = 0, syncRafId = null, activeTokens = [], activeVerbatim = '', lastActiveWordIdx = -1;
let currentSpeed = 1, sleepMode = 'off', sleepTimerId = null, isScrubbingAudio = false;
let carouselCtx = { template: 'editorial', slides: [], allPool: [], index: 0, bookTitle: '', deepUrl: '' };

const getSumState = (sc) => (sc === 'discover' ? sumStates.discover : sumStates.genre);
const getSumEls = (sc) => sc === 'discover'
  ? { status: 'discSumStatus', backbone: 'discSumBackbone', toc: 'discSumTocStrip', list: 'discSumChaptersList', loadMore: 'discLoadMoreChaptersBtn', stopBtn: 'discSumStopBtn', playFull: 'discPlayFullBtn', exec: 'discExecStripSlot', next: 'discReadNextDock' }
  : { status: 'summaryGenStatus', backbone: 'summaryBackbone', toc: 'summaryTocStrip', list: 'summaryChaptersList', loadMore: 'loadMoreChaptersBtn', stopBtn: 'summaryStopGenBtn', playFull: 'playFullSummaryBtn', exec: 'sumExecStripSlot', next: 'sumReadNextDock' };
const discoverAudioCacheKey = (bt, d, w, ci, v) => `disc_${slugKey(`${bt || ''}_${d}_w${w}_c${ci}`)}_${v}`;
const summaryAudioCacheKey = (bt, i, v) => `sum_${slugKey(bt || '')}_${i}_${v}`;
const debateAudioCacheKey = (id, i, v) => `deb_${slugKey(id || '')}_r${i}_${v}`;
const councilAudioCacheKey = (id, i, v) => `coun_${slugKey(id || '')}_s${i}_${v}`;

let toastTimer = null;
function showToast(msg, undoFn) {
  const t = $('toast'), txt = $('toastText'), ub = $('toastUndoBtn');
  if (!t) return;
  if (txt) txt.textContent = msg;
  activeUndoFn = typeof undoFn === 'function' ? undoFn : null;
  if (ub) ub.style.display = activeUndoFn ? 'inline-block' : 'none';
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.classList.remove('show'); activeUndoFn = null; }, activeUndoFn ? 4200 : 2700);
}
function animateNumber(el, val) { if (el) el.textContent = String(Number(val) || 0); }
function floatXpPop(text, anchorEl) {
  if (reducedFx) return;
  let x = window.innerWidth / 2, y = 96;
  if (anchorEl && anchorEl.getBoundingClientRect) { const r = anchorEl.getBoundingClientRect(); if (r.width > 0) { x = r.left + r.width / 2; y = Math.max(40, r.top); } }
  const pop = document.createElement('div');
  pop.className = 'xp-float-pop'; pop.textContent = text;
  pop.style.left = `${Math.round(x)}px`; pop.style.top = `${Math.round(y)}px`;
  document.body.appendChild(pop); setTimeout(() => pop.remove(), 820);
}
function triggerCelebration(_t, toastMsg) {
  haptic([20, 45, 25]); if (toastMsg) showToast(toastMsg);
  const w = $('goalRingWrap'); if (w) { w.classList.remove('celebrate'); void w.offsetWidth; w.classList.add('celebrate'); }
}
function moveGlider(wrapId, gliderId) {
  const wrap = $(wrapId), glider = $(gliderId);
  if (!wrap || !glider || wrapId === 'discoverDepthBar') return;
  const active = wrap.querySelector('button.active');
  if (!active) { glider.style.opacity = '0'; wrap.classList.remove('has-glider'); return; }
  wrap.classList.add('has-glider'); glider.style.opacity = '1';
  glider.style.width = `${active.offsetWidth}px`; glider.style.height = `${active.offsetHeight}px`;
  glider.style.transform = `translate(${active.offsetLeft}px,${active.offsetTop}px)`;
}
function syncOnlineStatus() { document.body.classList.toggle('is-offline', typeof navigator.onLine === 'boolean' && !navigator.onLine); }
function applyTimeOfDayGlow() { const hr = new Date().getHours(); document.body.classList.toggle('tod-warm', hr >= 20 || hr < 5); }
async function requestWakeLock() { if (!('wakeLock' in navigator) || wakeLockSentinel) return; try { wakeLockSentinel = await navigator.wakeLock.request('screen'); wakeLockSentinel.addEventListener('release', () => { wakeLockSentinel = null; }); } catch {} }
function releaseWakeLock() { if (wakeLockSentinel) { try { wakeLockSentinel.release(); } catch {} wakeLockSentinel = null; } }

// --- Storage Helpers ---
const getProfile = () => {
  const s = safeParse(safeGet('mindlib_profile'), null);
  if (s && typeof s === 'object') { s.saved = Array.isArray(s.saved) ? s.saved : []; s.viewed = Array.isArray(s.viewed) ? s.viewed : []; s.history = Array.isArray(s.history) ? s.history : []; return s; }
  return { name: 'Reader', saved: [], viewed: [], history: [] };
};
const saveProfile = (p) => { safeSet('mindlib_profile', JSON.stringify(p)); updateElevateStatsUI(); };
const findHistoryIndex = (p, book) => {
  const t = String((book && book.title) || '').trim().toLowerCase();
  const a = String((book && book.author) || '').trim().toLowerCase();
  return p.history.findIndex((h) => String(h.title || '').trim().toLowerCase() === t && (!a || String(h.author || '').trim().toLowerCase() === a));
};
const ensureDiscoverEntryDepths = (e) => {
  if (!e) return { spark: [], blueprint: [] };
  if (!e.depths || typeof e.depths !== 'object') e.depths = { spark: [], blueprint: [] };
  if (!Array.isArray(e.depths.spark)) e.depths.spark = [];
  if (!Array.isArray(e.depths.blueprint)) e.depths.blueprint = [];
  if (Array.isArray(e.waves) && e.waves.length && !e.depths.spark.length) e.depths.spark = e.waves.slice();
  return e.depths;
};
const getBookDepthWaves = (p, book, mode) => {
  if (mode !== 'spark' && mode !== 'blueprint') return [];
  const idx = findHistoryIndex(p, book);
  return idx === -1 ? [] : (ensureDiscoverEntryDepths(p.history[idx])[mode] || []);
};
function saveWaveToHistory(book, mode, waveNum, cards) {
  const m = mode === 'blueprint' ? 'blueprint' : 'spark', p = getProfile(), nowStr = new Date().toLocaleDateString(), idx = findHistoryIndex(p, book);
  const entry = idx !== -1 ? p.history.splice(idx, 1)[0] : { type: 'discover', title: book.title, author: book.author || 'Unknown', key: book.key || '', genreId: book.genreId || '', mood: currentMood, date: nowStr, waves: [], depths: { spark: [], blueprint: [] } };
  const depths = ensureDiscoverEntryDepths(entry);
  entry.lastDepth = m; entry.date = nowStr; entry.updatedAt = Date.now();
  const rec = { wave: waveNum, date: nowStr, lastCardIdx: 0, cards: cards.map((c) => ({ hook_tag: c.hook_tag || '', title: c.title, content: c.content, voice_style: c.voice_style || '' })) };
  const arr = depths[m], wIdx = arr.findIndex((w) => w.wave === waveNum);
  if (wIdx !== -1) arr[wIdx] = rec; else arr.push(rec);
  entry.waves = depths.spark.slice();
  p.history.unshift(entry);
  if (p.history.length > 40) p.history = p.history.slice(0, 40);
  saveProfile(p);
}

const getHighlights = () => { const a = safeParse(safeGet('mindlib_highlights'), []); return Array.isArray(a) ? a : []; };
const saveHighlights = (a) => safeSet('mindlib_highlights', JSON.stringify(a.slice(0, 200)));
const getPrinciples = () => { const a = safeParse(safeGet('mindlib_principles'), []); return Array.isArray(a) ? a : []; };
const savePrinciples = (a) => { safeSet('mindlib_principles', JSON.stringify(a.slice(0, 80))); renderRuleOfWeek(); };
const getSavedGlossaryTerms = () => { const a = safeParse(safeGet('mindlib_glossary_wiki'), []); return Array.isArray(a) ? a : []; };
const addGlossaryTerms = (bookTitle, items) => {
  if (!Array.isArray(items) || !items.length) return;
  const list = getSavedGlossaryTerms(), seen = new Set(list.map((x) => String(x.term || '').toLowerCase()));
  items.forEach((it) => { if (!it || !it.term) return; const k = String(it.term).toLowerCase().trim(); if (!seen.has(k)) { seen.add(k); list.unshift({ term: cleanDisplayText(it.term), definition: cleanDisplayText(it.definition || ''), book: bookTitle || 'MindLib' }); } });
  safeSet('mindlib_glossary_wiki', JSON.stringify(list.slice(0, 140)));
};
const getSrsList = () => { const a = safeParse(safeGet('mindlib_srs'), []); return Array.isArray(a) ? a : []; };
const saveSrsList = (a) => { safeSet('mindlib_srs', JSON.stringify(a.slice(0, 120))); updateDueCountsUI(); };
const getDueSrsCards = () => getSrsList().filter((x) => (Number(x.dueAt) || 0) <= Date.now());
const getExperiments = () => { const a = safeParse(safeGet('mindlib_exps'), []); return Array.isArray(a) ? a : []; };
const saveExperiments = (a) => { safeSet('mindlib_exps', JSON.stringify(a.slice(0, 60))); renderActiveExperimentsStrip(); };
const getShelfMap = () => { const o = safeParse(safeGet('mindlib_shelf'), {}); return (o && typeof o === 'object') ? o : {}; };
const bookNoteKey = (b) => slugKey((b && (b.key || (`${b.title}|${b.author || ''}`))) || 'unknown');
const getBookShelfEntry = (b) => (b && b.title) ? (getShelfMap()[bookNoteKey(b)] || { status: '', rating: 0, collections: [] }) : { status: '', rating: 0, collections: [] };
const getCustomShelves = () => { const a = safeParse(safeGet('mindlib_custom_shelves'), []); return Array.isArray(a) ? a : []; };
const saveCustomShelves = (a) => { safeSet('mindlib_custom_shelves', JSON.stringify(a.slice(0, 20))); renderCustomShelvesUI(); };
const getAllBookNotes = () => { const o = safeParse(safeGet('mindlib_notes'), {}); return (o && typeof o === 'object') ? o : {}; };
const getBookNote = (b) => String(getAllBookNotes()[bookNoteKey(b)] || '');
const saveBookNote = (b, t) => { if (!b) return; const o = getAllBookNotes(), k = bookNoteKey(b), v = String(t || '').trim(); if (v) o[k] = v; else delete o[k]; safeSet('mindlib_notes', JSON.stringify(o)); showToast(v ? 'Note saved' : 'Note cleared'); };
const getPlaylists = () => { const a = safeParse(safeGet('mindlib_playlists'), []); return Array.isArray(a) ? a : []; };
const savePlaylists = (a) => safeSet('mindlib_playlists', JSON.stringify(a.slice(0, 30)));
const getTrackProgress = () => { const o = safeParse(safeGet('mindlib_tracks'), {}); return (o && typeof o === 'object') ? o : {}; };
const saveTrackProgress = (o) => safeSet('mindlib_tracks', JSON.stringify(o));
const getCompletedSprints = () => { const a = safeParse(safeGet('mindlib_sprints_done'), []); return Array.isArray(a) ? a : []; };
const markSprintCompleted = (id) => { const list = getCompletedSprints(); if (id && !list.includes(id)) { list.push(id); safeSet('mindlib_sprints_done', JSON.stringify(list)); } };
const summaryStorageKey = (b) => `mindlib_sum_${slugKey((b && (b.key || (`${b.title}|${b.author || ''}`))) || 'unknown')}`;
const hasCachedSummary = (b) => Boolean(safeParse(safeGet(summaryStorageKey(b)), null)?.overview);
const getSummaryCacheAsync = async (b) => { const k = summaryStorageKey(b), r = await idbGet('summaries', k); return (r && r.data && r.data.overview) ? r.data : safeParse(safeGet(k), null); };
const saveSummaryCache = (b, d) => { const k = summaryStorageKey(b); d.updatedAt = Date.now(); idbPut('summaries', { id: k, data: d, updatedAt: d.updatedAt }); safeSet(k, JSON.stringify(d)); };
const clearSummaryCache = (b) => { const k = summaryStorageKey(b); safeRemove(k); idbDelete('summaries', k); };
const genreCacheKey = (gid, sort) => `mindlib_gc_${gid}_${sort}`;
const getGenreCache = (gid, sort) => safeParse(safeGet(genreCacheKey(gid, sort)), null);
const saveGenreCache = (gid, sort, o) => safeSet(genreCacheKey(gid, sort), JSON.stringify(o));

function getReadingStats() {
  let r = safeParse(safeGet('mindlib_stats'), null);
  if (!r || typeof r !== 'object') r = { goal: 5, xp: 0, freezes: 0, lastActiveDate: '', frozenDays: [], days: {}, categories: {}, seenToday: { date: localDateKey(), keys: [] }, ritual: { date: localDateKey(), recall: false, learn: false, commit: false, bonus: false }, reviewsDone: 0, debatesDone: 0, expsDone: 0, drillBest: 0, sprintsDone: 0, pdfBorder: 'classic' };
  if (!r.seenToday || r.seenToday.date !== localDateKey()) r.seenToday = { date: localDateKey(), keys: [] };
  if (!r.ritual || r.ritual.date !== localDateKey()) r.ritual = { date: localDateKey(), recall: false, learn: false, commit: false, bonus: false };
  return r;
}
const saveReadingStats = (s) => safeSet('mindlib_stats', JSON.stringify(s));
function awardXp(pts, msg, anchorEl) { const s = getReadingStats(); s.xp += Math.max(0, pts || 0); saveReadingStats(s); if (pts > 0) floatXpPop(`+${pts} XP`, anchorEl || $('goalRingWrap')); updateElevateStatsUI(); if (msg) showToast(msg); }
function computeStreak(sObj) {
  const s = sObj || getReadingStats(), d = new Date(), days = s.days || {}, frz = s.frozenDays || [];
  const hit = (k) => (Number(days[k]) > 0) || frz.includes(k);
  if (!hit(localDateKey(d))) d.setDate(d.getDate() - 1);
  let st = 0; for (let i = 0; i < 365; i++) { if (hit(localDateKey(d))) { st++; d.setDate(d.getDate() - 1); } else break; }
  return st;
}
function markRitualStep(k) {
  const s = getReadingStats(); if (s.ritual[k]) return; s.ritual[k] = true;
  if (s.ritual.recall && s.ritual.learn && s.ritual.commit && !s.ritual.bonus) { s.ritual.bonus = true; s.xp += 50; triggerCelebration($('goalRingWrap'), 'Daily Ritual complete! +50 XP'); }
  saveReadingStats(s); updateElevateStatsUI();
}
function recordReadingActivity(uk, cat) {
  const s = getReadingStats(), tk = localDateKey(), ck = String(uk || '').trim().toLowerCase();
  if (!ck || s.seenToday.keys.includes(ck)) return;
  s.lastActiveDate = tk; s.seenToday.keys.push(ck); s.days[tk] = (Number(s.days[tk]) || 0) + 1;
  s.categories[cat || 'General'] = (Number(s.categories[cat || 'General']) || 0) + 1;
  s.xp += 10; saveReadingStats(s); markRitualStep('learn'); updateElevateStatsUI();
}
function scheduleSrsCard(bt, tag, body, m) {
  const list = getSrsList(), id = slugKey(`${bt}_${tag}`).slice(0, 48);
  if (list.some((x) => x.id === id)) return;
  list.unshift({ id, book: bt, tag, body: String(body || '').slice(0, 700), mood: m || currentMood, stage: 0, dueAt: Date.now() + 86400000 });
  saveSrsList(list);
}
function reviewSrsCard(id, ok) {
  const list = getSrsList(), it = list.find((x) => x.id === id); if (!it) return;
  it.stage = ok ? Math.min(3, (it.stage || 0) + 1) : 0;
  const days = SRS_INTERVALS[it.stage] || 1; it.dueAt = Date.now() + days * 86400000;
  saveSrsList(list); const s = getReadingStats(); s.reviewsDone = (s.reviewsDone || 0) + 1; saveReadingStats(s);
  markRitualStep('recall'); awardXp(ok ? 15 : 8, `Next in ${days}d`);
}
function addHighlight(bt, sec, sn) {
  const c = cleanDisplayText(sn || ''); if (!c || c.length < 4) { showToast('Select text first'); return false; }
  const list = getHighlights(), norm = c.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (list.some((h) => h.text.toLowerCase().replace(/[^a-z0-9]/g, '') === norm && h.book.toLowerCase() === String(bt || '').toLowerCase())) { showToast('Already highlighted'); return false; }
  list.unshift({ id: `hl_${Date.now()}_${Math.floor(Math.random() * 999)}`, book: bt || 'MindLib', section: sec || '', text: c.slice(0, 500), date: new Date().toLocaleDateString() });
  saveHighlights(list); awardXp(5, 'Highlight saved (+5 XP)'); return true;
}
function addExperiment(t, b, w) {
  const c = cleanDisplayText(t || ''); if (!c) return;
  const list = getExperiments(); if (list.some((x) => x.text.toLowerCase() === c.toLowerCase())) return;
  list.unshift({ id: `exp_${Date.now()}_${Math.floor(Math.random() * 999)}`, text: c, book: b || 'Personal', window: w || '24h', done: false, note: '', roi: 0 });
  saveExperiments(list); markRitualStep('commit'); awardXp(10, 'Pinned to Action Lab (+10 XP)');
}
function toggleExperimentDone(id) {
  const list = getExperiments(), it = list.find((x) => x.id === id); if (!it) return;
  it.done = !it.done;
  if (it.done) { const s = getReadingStats(); s.expsDone = (s.expsDone || 0) + 1; saveReadingStats(s); awardXp(20, 'Completed! (+20 XP)'); }
  saveExperiments(list);
}
function addPrinciple(text, sourceBook) {
  const c = cleanDisplayText(text || ''); if (!c || c.length < 4) return false;
  const list = getPrinciples(); if (list.some((p) => p.text.toLowerCase() === c.toLowerCase())) { showToast('Already in Principles'); return false; }
  list.unshift({ id: `pr_${Date.now()}`, text: c.slice(0, 260), book: sourceBook || 'Personal', date: new Date().toLocaleDateString() });
  savePrinciples(list); awardXp(10, 'Added to Principles (+10 XP)'); return true;
}
function buildBookDeepLink(book, depthMode) {
  if (!book || !book.title) return location.href.split('?')[0];
  const p = new URLSearchParams(); p.set('book', book.title);
  if (book.author) p.set('author', book.author);
  p.set('depth', depthMode || 'spark');
  if (book.genreId) p.set('genre', book.genreId);
  return `${location.href.split('?')[0].split('#')[0]}?${p.toString()}`;
}

// --- UI Prefs, Themes & Covers ---
function getUiPrefs() {
  const s = safeParse(safeGet('mindlib_ui_prefs'), null);
  if (s && typeof s === 'object') return {
    editorialCovers: s.editorialCovers !== false, goalShelves: s.goalShelves !== false,
    compactTopPill: s.compactTopPill !== false, roadmapTracks: Boolean(s.roadmapTracks),
    ambientOrbs: s.ambientOrbs !== false, genrePaper: s.genrePaper !== false,
    audioReactive: s.audioReactive !== false, selBar: s.selBar !== false,
    wmParallax: s.wmParallax !== false, bgPreGen: Boolean(s.bgPreGen),
    sketchAnim: s.sketchAnim || 'ink', sketchPaper: s.sketchPaper || 'default',
    tabAnim: s.tabAnim || 'spring', launchAnim: s.launchAnim || 'cinematic',
    voiceToneEq: s.voiceToneEq || 'studio', gestDoubleTap: s.gestDoubleTap || 'save',
    gestLongPress: s.gestLongPress || 'peek', gestEdgeTap: s.gestEdgeTap || 'flip'
  };
  return { editorialCovers: true, goalShelves: true, compactTopPill: true, roadmapTracks: false, ambientOrbs: true, genrePaper: true, audioReactive: true, selBar: true, wmParallax: true, bgPreGen: false, sketchAnim: 'ink', sketchPaper: 'default', tabAnim: 'spring', launchAnim: 'cinematic', voiceToneEq: 'studio', gestDoubleTap: 'save', gestLongPress: 'peek', gestEdgeTap: 'flip' };
}
function saveUiPrefs(p) { safeSet('mindlib_ui_prefs', JSON.stringify(p)); applyUiPrefs(p); }
function syncSwitchTile(tileId, badgeId, inputId, isOn) {
  if ($(inputId)) $(inputId).checked = Boolean(isOn);
  if ($(tileId)) $(tileId).classList.toggle('on', Boolean(isOn));
  if ($(badgeId)) $(badgeId).textContent = isOn ? 'ON' : 'OFF';
}
function applyUiPrefs(p) {
  uiPrefs = p || getUiPrefs();
  document.body.classList.toggle('compact-top-pill', Boolean(uiPrefs.compactTopPill));
  document.body.classList.toggle('show-goal-shelves', Boolean(uiPrefs.goalShelves));
  document.body.classList.toggle('show-ambient-orbs', Boolean(uiPrefs.ambientOrbs));
  document.body.classList.toggle('genre-paper-tex', Boolean(uiPrefs.genrePaper));
  document.body.classList.toggle('audio-reactive-glow', Boolean(uiPrefs.audioReactive));
  document.body.setAttribute('data-tabanim', uiPrefs.tabAnim || 'spring');
  if ($('appSplashOverlay')) $('appSplashOverlay').setAttribute('data-launch', uiPrefs.launchAnim || 'cinematic');
  syncSwitchTile('tileEditorialCovers', 'badgeEditorialCovers', 'editorialCoversToggle', uiPrefs.editorialCovers);
  syncSwitchTile('tileGoalShelves', 'badgeGoalShelves', 'goalShelvesToggle', uiPrefs.goalShelves);
  syncSwitchTile('tileCompactTopPill', 'badgeCompactTopPill', 'compactTopPillToggle', uiPrefs.compactTopPill);
  syncSwitchTile('tileRoadmapTracks', 'badgeRoadmapTracks', 'roadmapTracksToggle', uiPrefs.roadmapTracks);
  syncSwitchTile('tileAmbientOrbs', 'badgeAmbientOrbs', 'ambientOrbsToggle', uiPrefs.ambientOrbs);
  syncSwitchTile('tileGenrePaper', 'badgeGenrePaper', 'genrePaperToggle', uiPrefs.genrePaper);
  syncSwitchTile('tileAudioReactive', 'badgeAudioReactive', 'audioReactiveToggle', uiPrefs.audioReactive);
  syncSwitchTile('tileSelBar', 'badgeSelBar', 'selBarToggle', uiPrefs.selBar);
  syncSwitchTile('tileWmParallax', 'badgeWmParallax', 'wmParallaxToggle', uiPrefs.wmParallax);
  syncSwitchTile('tileBgPreGen', 'badgeBgPreGen', 'bgPreGenToggle', uiPrefs.bgPreGen);
  if ($('profileSkAnimSelect')) $('profileSkAnimSelect').value = uiPrefs.sketchAnim;
  if ($('profileTabAnimSelect')) $('profileTabAnimSelect').value = uiPrefs.tabAnim;
  if ($('profileLaunchAnimSelect')) $('profileLaunchAnimSelect').value = uiPrefs.launchAnim;
  if ($('gestDoubleTapSel')) $('gestDoubleTapSel').value = uiPrefs.gestDoubleTap;
  if ($('gestLongPressSel')) $('gestLongPressSel').value = uiPrefs.gestLongPress;
  if ($('gestEdgeTapSel')) $('gestEdgeTapSel').value = uiPrefs.gestEdgeTap;
  document.querySelectorAll('#skAnimBar .sk-anim-chip').forEach((ch) => ch.classList.toggle('active', ch.getAttribute('data-skanim') === uiPrefs.sketchAnim));
  document.querySelectorAll('#skPaperBar .sk-paper-chip').forEach((ch) => ch.classList.toggle('active', ch.getAttribute('data-paper') === uiPrefs.sketchPaper));
  document.querySelectorAll('.js-eqtone-btn').forEach((ch) => ch.classList.toggle('active', ch.getAttribute('data-eqtone') === uiPrefs.voiceToneEq));
  renderGoalShelves();
  syncTrackViewModeUI();
}
function applySmartLinksToContainer(rootEl) {
  if (!rootEl || !SMART_LINK_TERMS.length) return;
  const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, null, false);
  const textNodes = []; let node;
  while ((node = walker.nextNode())) {
    if (!node.nodeValue || node.nodeValue.trim().length < 4) continue;
    const p = node.parentNode; if (!p || p.closest('button, a, .smart-link, script, style')) continue;
    textNodes.push(node);
  }
  const used = new Set(), pattern = new RegExp(`\\b(${SMART_LINK_TERMS.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`, 'gi');
  textNodes.forEach((tn) => {
    const val = tn.nodeValue; pattern.lastIndex = 0; const m = pattern.exec(val); if (!m) return;
    const key = m[0].toLowerCase(); if (used.has(key)) return; used.add(key);
    const span = document.createElement('span'); span.className = 'smart-link'; span.setAttribute('data-slink', key); span.textContent = m[0];
    const frag = document.createDocumentFragment();
    if (m.index > 0) frag.appendChild(document.createTextNode(val.slice(0, m.index)));
    frag.appendChild(span);
    if (m.index + m[0].length < val.length) frag.appendChild(document.createTextNode(val.slice(m.index + m[0].length)));
    if (tn.parentNode) tn.parentNode.replaceChild(frag, tn);
  });
}
function wrapSvgTitleLines(title, maxChars) {
  const words = cleanDisplayText(title || 'MindLib').split(/\s+/).filter(Boolean), lines = []; let cur = '';
  for (const w of words) { if ((cur + ' ' + w).trim().length > maxChars && cur) { lines.push(cur.trim()); cur = w; if (lines.length >= 3) break; } else cur = (cur + ' ' + w).trim(); }
  if (cur && lines.length < 3) lines.push(cur.trim()); return lines.length ? lines : ['MindLib'];
}
function buildProceduralCoverSvg(title, author, accentHex, genreId, badgeLabel) {
  const h = hashStr(`${title || ''}|${author || ''}`);
  if (!uiPrefs || uiPrefs.editorialCovers) {
    const pal = EDITORIAL_COVER_PALETTES[h % EDITORIAL_COVER_PALETTES.length];
    const titleSvg = wrapSvgTitleLines(title, 12).map((ln, li) => `<text x="12" y="${(badgeLabel ? 35 : 26) + li * 13}" fill="${pal.ink}" font-size="11.2" font-weight="800" font-family="Outfit,sans-serif">${escapeXml(ln.slice(0, 16))}</text>`).join('');
    const kicker = badgeLabel ? `<text x="12" y="18" fill="${pal.accent}" font-size="6.2" font-weight="800" letter-spacing="0.9">◆ ${escapeXml(badgeLabel.toUpperCase())}</text>` : '';
    return `<svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="140" fill="${pal.bg}"/>${kicker}${titleSvg}<circle cx="50" cy="104" r="22" fill="${pal.accent}" opacity="0.9"/><rect x="0" y="0" width="5" height="140" fill="rgba(255,255,255,0.2)"/></svg>`;
  }
  const acc = accentHex || getThemeObj(currentThemeId).accent || '#38bdf8';
  return `<svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="140" fill="#101827"/><circle cx="50" cy="70" r="28" fill="${acc}" fill-opacity="0.28" stroke="${acc}" stroke-width="2"/><rect x="6" y="6" width="88" height="128" rx="5" fill="none" stroke="rgba(255,255,255,0.16)"/></svg>`;
}
function setPinProgress(pct) {
  const c = Math.max(0, Math.min(100, Number(pct) || 0)), off = (PIN_RING_PERIM * (1 - c / 100)).toFixed(1);
  ['discPinRing', 'sumPinRing', 'folioRingRect'].forEach((id) => { if ($(id)) $(id).setAttribute('stroke-dashoffset', off); });
  ['discPinBackPct', 'sumPinBackPct', 'folioBackPct'].forEach((id) => { if ($(id)) $(id).textContent = `${Math.round(c)}%`; });
}
function syncListenFocusCover(book, accentHex) {
  const lfEl = $('lfCoverSvg'), bgEl = $('lfBgBackdrop');
  const b = book || currentBook || { title: 'MindLib', author: '' };
  const acc = accentHex || (b.genreId ? getGenreById(b.genreId).accent : getThemeObj(currentThemeId).accent);
  const svg = buildProceduralCoverSvg(b.title, b.author, acc, b.genreId);
  if (bgEl) bgEl.innerHTML = svg;
  if (!lfEl) return;
  lfEl.innerHTML = lfFlipped
    ? `<div style="width:100%;height:100%;background:var(--surface-hi);color:var(--text);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:10px;text-align:center;"><div style="font-size:0.6rem;color:var(--muted);">Book Stats</div><div style="font-size:1.15rem;font-weight:800;color:var(--accent);">${escapeHtml(b.title.slice(0, 18))}</div><div style="font-size:0.6rem;color:var(--muted);">Tap to flip</div></div>`
    : svg;
}
function syncPinnedCoverUI(book, depthMode, accentHex) {
  if (!book || !book.title) return;
  const acc = accentHex || (book.genreId ? getGenreById(book.genreId).accent : getThemeObj(currentThemeId).accent);
  const svg = buildProceduralCoverSvg(book.title, book.author, acc, book.genreId);
  const rgb = hexToRgb(acc);
  document.documentElement.style.setProperty('--book-bleed', `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.2)`);
  if ($('discPinCoverSvg')) $('discPinCoverSvg').innerHTML = svg;
  if ($('summaryHeroCover')) $('summaryHeroCover').innerHTML = svg;
  if ($('scbCoverSvgSlot')) $('scbCoverSvgSlot').innerHTML = svg;
  if ($('folioCoverSvg')) $('folioCoverSvg').innerHTML = svg;
  if ($('folioBookTitle')) $('folioBookTitle').textContent = book.title;
  syncListenFocusCover(book, acc);
}
function applyTheme(themeId, silent) {
  let obj = getThemeObj(themeId); const st = getReadingStats();
  if (obj.unlockXp > 0 && st.xp < obj.unlockXp && !silent) { showToast(`Earn ${obj.unlockXp} XP to unlock ${obj.name}`); return; }
  if (obj.unlockXp > 0 && st.xp < obj.unlockXp && silent) obj = THEMES[0];
  currentThemeId = obj.id; document.documentElement.setAttribute('data-theme', obj.id); safeSet('mindlib_theme', obj.id);
  if ($('activeThemeLabel')) $('activeThemeLabel').textContent = obj.name;
  document.querySelectorAll('#themePickerGrid .theme-swatch-card').forEach((b) => b.classList.toggle('active', b.getAttribute('data-theme-id') === obj.id));
  if (activeMainTab === 'genres') applyGenreTheme(currentGenre);
  else { document.documentElement.style.removeProperty('--accent'); document.documentElement.style.removeProperty('--accent-dark'); document.documentElement.style.removeProperty('--glow'); }
  if (!silent) showToast(`Theme: ${obj.name}`);
}
function renderThemePicker() {
  const grid = $('themePickerGrid'); if (!grid) return;
  const xp = getReadingStats().xp;
  grid.innerHTML = THEMES.map((t) => {
    const locked = t.unlockXp > 0 && xp < t.unlockXp;
    return `<button type="button" class="theme-swatch-card${t.id === currentThemeId ? ' active' : ''}${locked ? ' locked' : ''}" data-theme-id="${t.id}"><div class="theme-mini-card" style="background:${t.surface};border-color:${t.accent};"><div class="tmc-bar" style="background:${t.accent};"></div><div class="tmc-lines"><div class="tmc-line" style="background:${t.text};width:82%;"></div></div><div class="tmc-btn" style="background:${t.accent};"></div></div><div><div class="theme-name">${locked ? '🔒 ' : ''}${escapeHtml(t.name)}</div><div class="theme-sub">${escapeHtml(locked ? `${t.unlockXp} XP` : t.sub)}</div></div></button>`;
  }).join('');
}
function renderExportPaletteGrids() {
  const cur = exportPrefsState.paletteId, flt = exportPrefsState.palFilter || 'all';
  const rows = EXPORT_PALETTES.filter((p) => flt === 'all' || (flt === 'dark' ? p.isDark : !p.isDark));
  const html = rows.map((p) => `<button type="button" class="pal-swatch${p.id === cur ? ' active' : ''}" data-palid="${p.id}"><div class="pal-bars"><span style="background:${p.bg};"></span><span style="background:${p.accent};"></span><span style="background:${p.ink};"></span></div><div class="pal-meta"><span class="pal-name">${escapeHtml(p.name)}</span><span class="pal-mode">${p.isDark ? 'DARK' : 'LIGHT'}</span></div></button>`).join('');
  ['profilePaletteGrid', 'hubPaletteGrid'].forEach((id) => { if ($(id)) $(id).innerHTML = html; });
  if ($('carPaletteSelect')) { $('carPaletteSelect').innerHTML = EXPORT_PALETTES.map((p) => `<option value="${p.id}">${escapeHtml(p.name)}</option>`).join(''); $('carPaletteSelect').value = cur; }
}
function applyMoodTheme(mood) { if (!MOODS[mood]) return; currentMood = mood; document.querySelectorAll('#moodGrid .mood-card').forEach((c) => c.classList.toggle('active', c.getAttribute('data-mood') === mood)); }
function applyGenreTheme(genre) {
  if (!genre) return; currentGenre = genre;
  if ($('genreActiveSwatch')) $('genreActiveSwatch').style.background = genre.accent;
  if ($('genreActiveName')) { $('genreActiveName').textContent = genre.name; $('genreActiveName').style.color = genre.accent; }
  if (activeMainTab === 'genres') { const r = document.documentElement.style; r.setProperty('--accent', genre.accent); r.setProperty('--accent-dark', genre.dark); r.setProperty('--glow', genre.glow); }
}
function renderOriginBanner() {
  const b = $('originAlert'); if (!b) return;
  const blocked = hasProxyConfigured() && !safeGet('gemini_api_key') && !isProxyOriginAllowed();
  b.style.display = blocked ? 'flex' : 'none';
  if (blocked) { b.innerHTML = `<span><strong>Origin Notice:</strong> Proxy accepts <code>${escapeHtml(ALLOWED_PROXY_ORIGIN)}</code>. Add a personal key locally.</span><button type="button" id="originFixBtn">Add Key</button>`; if ($('originFixBtn')) $('originFixBtn').onclick = openSettings; }
}
function getComfortPrefs() { const s = safeParse(safeGet('mindlib_comfort'), null); return (s && typeof s === 'object') ? { size: s.size || 'm', line: s.line || 'normal', font: s.font || 'sans', width: s.width || 'standard', dim: Number(s.dim) || 0 } : { size: 'm', line: 'normal', font: 'sans', width: 'standard', dim: 0 }; }
function applyComfortSettings(c) {
  const p = c || getComfortPrefs(), rs = document.documentElement.style;
  rs.setProperty('--read-size', { s: '0.88rem', m: '0.97rem', l: '1.08rem', xl: '1.2rem' }[p.size] || '0.97rem');
  rs.setProperty('--read-lh', { compact: '1.62', normal: '1.86', relaxed: '2.1' }[p.line] || '1.86');
  rs.setProperty('--read-font', { sans: '"Plus Jakarta Sans","Inter",sans-serif', serif: '"Lora",Georgia,serif', legible: '"IBM Plex Sans",Arial,sans-serif' }[p.font] || '"Plus Jakarta Sans",sans-serif');
  rs.setProperty('--read-measure', { narrow: '54ch', standard: '68ch', wide: '84ch' }[p.width] || '68ch');
  rs.setProperty('--night-dim', String(Math.max(0, Math.min(0.35, Number(p.dim) || 0))));
  safeSet('mindlib_comfort', JSON.stringify(p));
}
function getWriterPrefs() { const s = safeParse(safeGet('mindlib_writer_prefs'), null); return (s && typeof s === 'object') ? { voice: s.voice || 'mirror', role: s.role || 'general', pains: Array.isArray(s.pains) ? s.pains : [] } : { voice: 'mirror', role: 'general', pains: [] }; }
function syncWriterPrefsUI() {
  const wp = getWriterPrefs(), vOpts = WRITING_VOICES.map((v) => `<option value="${v.id}">${escapeHtml(v.label)}</option>`).join('');
  ['discWriteVoiceSelect', 'profileWriteVoiceSelect'].forEach((id) => { if ($(id)) { $(id).innerHTML = vOpts; $(id).value = wp.voice; } });
  if ($('snapRoleSelect')) { $('snapRoleSelect').innerHTML = LIFE_ROLES.map((r) => `<option value="${r.id}">${escapeHtml(r.label)}</option>`).join(''); $('snapRoleSelect').value = wp.role; }
}
function buildWriterSystemDirective(includeBridge) {
  const wp = getWriterPrefs(), vObj = WRITING_VOICES.find((v) => v.id === wp.voice) || WRITING_VOICES[0];
  return `VOICE: ${vObj.directive}\n4-BEAT MIRROR-FIRST (plain text, NO markdown):\n1) Line 1 starts with "MIRROR: ".\n2) Hidden mechanism + anchor.\n3) Line starting with "GOLDEN LINE: ".\n4) Bullet "• MOVE: ".${includeBridge ? '\nEnd with 1 short curiosity bridge.' : ''}`;
}
function getVoicePrefs() { const s = safeParse(safeGet('mindlib_voice_prefs'), null); return (s && s.gender) ? s : { gender: 'male', maleVoice: 'Orus', femaleVoice: 'Kore' }; }
const getSelectedVoiceId = () => { const p = getVoicePrefs(); return p.gender === 'female' ? p.femaleVoice : p.maleVoice; };
const getAnimStyle = () => safeGet('mindlib_anim_style') || 'glow';
function syncVoiceUI() {
  const p = getVoicePrefs(), list = VOICE_OPTIONS[p.gender] || VOICE_OPTIONS.male;
  document.querySelectorAll('.js-gender-male').forEach((b) => b.classList.toggle('active', p.gender === 'male'));
  document.querySelectorAll('.js-gender-female').forEach((b) => b.classList.toggle('active', p.gender === 'female'));
  document.querySelectorAll('.js-voice-select').forEach((sel) => { sel.innerHTML = list.map((v) => `<option value="${v.id}">${escapeHtml(v.label)}</option>`).join(''); sel.value = getSelectedVoiceId(); });
  document.querySelectorAll('.js-anim-btn').forEach((b) => b.classList.toggle('active', b.getAttribute('data-anim') === getAnimStyle()));
  document.querySelectorAll('.eq-style-chip').forEach((b) => b.classList.toggle('active', b.getAttribute('data-eq') === eqStyle));
}
function renderRuleOfWeek() {
  const el = $('ruleOfWeekLine'); if (!el) return;
  const pinned = safeGet('mindlib_rule_week') || (getPrinciples()[0] && getPrinciples()[0].text) || '';
  if (pinned) { el.textContent = `“${pinned}”`; el.style.display = '-webkit-box'; } else el.style.display = 'none';
}
function updateDueCountsUI() {
  const n = getDueSrsCards().length;
  ['sideDueNum', 'labDueCount', 'hubDueCount', 'homeDueCount'].forEach((id) => { if ($(id)) $(id).textContent = String(n); });
}
function renderActiveExperimentsStrip() {
  const sh = $('activeExpShell'), box = $('activeExpList'); if (!sh || !box) return;
  const open = getExperiments().filter((x) => !x.done).slice(0, 2);
  if (!open.length) { sh.classList.remove('show'); return; }
  sh.classList.add('show');
  box.innerHTML = open.map((it) => `<div class="exp-row"><button type="button" class="exp-check" data-exptoggle="${escapeAttr(it.id)}"></button><div class="exp-text"><div>${escapeHtml(it.text)}</div><div class="exp-meta">${escapeHtml(it.book)} • ${escapeHtml(it.window)}</div></div></div>`).join('');
}
function updateElevateStatsUI() {
  const s = getReadingStats(), p = getProfile(), tc = Number(s.days[localDateKey()]) || 0, goal = Math.max(1, Number(s.goal) || 5), pct = Math.min(1, tc / goal), st = computeStreak(s);
  animateNumber($('topStreakNum'), st); animateNumber($('profileStreakNum'), st);
  if ($('mobCapStreakNum')) $('mobCapStreakNum').textContent = String(st);
  if ($('sideStreakNum')) $('sideStreakNum').textContent = `${st}d streak`;
  ['topTodayNum', 'sideTodayCount', 'profileTodayNum'].forEach((id) => { if ($(id)) $(id).textContent = String(tc); });
  if ($('sideGoalTarget')) $('sideGoalTarget').textContent = String(goal);
  if ($('topXpBadge')) $('topXpBadge').textContent = `${s.xp} XP`;
  if ($('sideXpText')) $('sideXpText').textContent = `${s.xp} XP`;
  animateNumber($('profileXpNum'), s.xp);
  if ($('goalRingText')) $('goalRingText').textContent = `${tc}/${goal}`;
  if ($('goalRingProgress')) $('goalRingProgress').style.strokeDashoffset = (RING_CIRC * (1 - pct)).toFixed(2);
  if ($('sideGoalFill')) $('sideGoalFill').style.width = `${Math.round(pct * 100)}%`;
  ['topSavedNum', 'sideSavedNum', 'vaultCount'].forEach((id) => { if ($(id)) $(id).textContent = String(p.saved.length); });
  if ($('topBooksNum')) $('topBooksNum').textContent = String(p.history.length);
  renderRuleOfWeek(); updateDueCountsUI();
}
function showLoader(msg) { $('loaderText').textContent = msg; $('loader').style.display = 'block'; $('skelLabel').textContent = msg; $('deckSkeleton').classList.add('show'); }
function hideLoader() { $('loader').style.display = 'none'; $('deckSkeleton').classList.remove('show'); }

// --- Navigation (Hoisted Functions) ---
function switchMainTab(tab, slideDir) {
  haptic();
  const target = ['genres', 'profile', 'lab'].includes(tab) ? tab : 'discover';
  const prevIdx = MAIN_TAB_ORDER.indexOf(activeMainTab), nextIdx = MAIN_TAB_ORDER.indexOf(target);
  const dir = slideDir || (nextIdx > prevIdx ? 'right' : (nextIdx < prevIdx ? 'left' : ''));
  activeMainTab = target; safeSet('mindlib_last_tab', target);
  document.body.classList.remove('zen-mode', 'chrome-hidden');
  document.querySelectorAll('.js-nav-btn').forEach((b) => b.classList.toggle('active', b.getAttribute('data-view') === target));
  MAIN_TAB_ORDER.forEach((id) => {
    const p = $(`${id}View`); if (!p) return;
    p.classList.remove('slide-left', 'slide-right', 'tab-anim-drag'); p.style.transform = '';
    const isAct = id === target; p.classList.toggle('active', isAct);
    if (isAct && dir && !reducedFx) { void p.offsetWidth; p.classList.add(dir === 'right' ? 'slide-right' : 'slide-left'); }
  });
  if ($('todayBanner')) $('todayBanner').style.display = (target === 'profile' || target === 'lab') ? 'none' : 'flex';
  if (target === 'genres') { applyGenreTheme(currentGenre); if (!genreBooks.length && !genreLoading) loadGenreInitial(currentGenre, currentGenreSort, false); }
  else if (target === 'profile') refreshProfileView();
  else if (target === 'lab') syncLabHubUI();
  else { applyMoodTheme(currentMood); renderTodayFeed(); renderGoalShelves(); requestAnimationFrame(() => moveGlider('dashTabsBar', 'dashGlider')); }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function switchDashTab(dashId) {
  document.querySelectorAll('#dashTabsBar .dash-tab-btn').forEach((b) => b.classList.toggle('active', b.getAttribute('data-dash') === dashId));
  ['ritual', 'gem', 'resume', 'sprints'].forEach((k) => { if ($(`dash_${k}`)) $(`dash_${k}`).classList.toggle('active', k === dashId); });
  moveGlider('dashTabsBar', 'dashGlider');
  if (dashId === 'sprints') renderSituationPacks();
}
function syncLabHubUI() {
  if ($('labHubView')) $('labHubView').style.display = labInHub ? 'flex' : 'none';
  if ($('labToolBar')) $('labToolBar').classList.toggle('show', !labInHub);
  if ($('labActiveToolTitle')) $('labActiveToolTitle').textContent = LAB_TOOL_LABELS[activeLabTab] || 'Lab Tool';
  document.querySelectorAll('#labView .lab-panel').forEach((p) => p.classList.toggle('active', !labInHub && p.id === `lab_${activeLabTab}`));
  updateDueCountsUI();
  if (!labInHub) {
    if (activeLabTab === 'reviews') renderSrsLab();
    else if (activeLabTab === 'knowledge') renderKnowledgeCentre();
    else if (activeLabTab === 'tracks') { syncTrackViewModeUI(); if (!uiPrefs.roadmapTracks) renderTracksLab(); }
    else if (activeLabTab === 'actions') renderLabExperiments();
    else if (activeLabTab === 'playlists') renderPlaylistsLab();
  }
}
function openLabTool(sub) { haptic(10); activeLabTab = sub || 'reviews'; labInHub = false; syncLabHubUI(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
function backToLabHub() { haptic(10); labInHub = true; syncLabHubUI(); window.scrollTo({ top: 0, behavior: 'smooth' }); }

// --- Guided Tracks (Full List + 3-Stage Roadmap) ---
function toggleTrackDayComplete(trackId, dayNum, anchorEl) {
  const p = getTrackProgress(); if (!Array.isArray(p[trackId])) p[trackId] = [];
  const idx = p[trackId].indexOf(dayNum);
  if (idx !== -1) { p[trackId].splice(idx, 1); saveTrackProgress(p); showToast(`Day ${dayNum} unmarked`); return false; }
  p[trackId].push(dayNum); saveTrackProgress(p); awardXp(25, `Track Day ${dayNum} done (+25 XP)`, anchorEl); return true;
}
function buildTrackCardHtml(tr, prog) {
  const doneDays = Array.isArray(prog[tr.id]) ? prog[tr.id] : [];
  const isExpanded = activeExpandedTrackId === tr.id;
  const daysToShow = isExpanded ? tr.days : tr.days.slice(0, 4);
  const rows = daysToShow.map((d, i) => {
    const isDone = doneDays.includes(d.day), unlocked = i === 0 || doneDays.includes(tr.days[i - 1].day) || isDone;
    return `<div class="track-day-row${isDone ? ' done' : (!unlocked ? ' locked' : '')}"><div style="min-width:0;flex:1;"><div style="font-size:0.78rem;font-weight:800;">Day ${d.day}: ${escapeHtml(d.book)}</div><div style="font-size:0.65rem;color:var(--muted);">${escapeHtml(d.author)} · ${escapeHtml(d.focus)}</div></div><div style="display:flex;gap:5px;">${unlocked ? `<button type="button" class="wave-chip accent" data-trread="${escapeAttr(d.book)}" data-trauth="${escapeAttr(d.author)}">Read</button><button type="button" class="wave-chip${isDone ? ' active' : ''}" data-trdone="${escapeAttr(tr.id)}" data-trday="${d.day}">${isDone ? '✓' : 'Done'}</button>` : '<span style="font-size:0.65rem;color:var(--muted);">🔒</span>'}</div></div>`;
  }).join('');
  const expandBtn = tr.days.length > 4 ? `<button type="button" class="wave-chip" style="width:100%;justify-content:center;margin-top:7px;" data-trexpand="${escapeAttr(tr.id)}">${isExpanded ? '▴ Collapse Days' : `▾ Show all ${tr.days.length} days`}</button>` : '';
  return `<div class="track-card" style="border-top:3px solid ${tr.accent};"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;"><strong style="font-size:0.92rem;line-height:1.25;">${escapeHtml(tr.title)}</strong><button type="button" class="wave-chip accent" data-trroadmap="${escapeAttr(tr.id)}">🗺 Map</button></div><div class="track-badges"><span class="track-badge mastery">${escapeHtml(tr.mastery)}</span><span class="track-badge">${tr.daysCount} days</span><span class="cached-pill">${doneDays.length}/${tr.daysCount}</span></div>${rows}${expandBtn}</div>`;
}
function renderTracksLab() {
  const box = $('tracksList'); if (!box) return;
  const prog = getTrackProgress(), f = tracksFilterState, q = String(f.q || '').trim().toLowerCase();
  const filtered = GUIDED_TRACKS.filter((tr) => {
    if (f.domain !== 'all' && tr.domainId !== f.domain) return false;
    if (f.mastery !== 'all' && tr.mastery !== f.mastery) return false;
    if (f.duration !== 'all' && tr.daysCount !== Number(f.duration)) return false;
    if (f.startedOnly && (!Array.isArray(prog[tr.id]) || !prog[tr.id].length)) return false;
    if (q && !`${tr.title} ${tr.domainLabel} ${tr.mastery} ${tr.daysCount} day`.toLowerCase().includes(q)) return false;
    return true;
  });
  filtered.sort((a, b) => {
    const da = Array.isArray(prog[a.id]) ? prog[a.id].length : 0, db = Array.isArray(prog[b.id]) ? prog[b.id].length : 0;
    if (f.sort === 'short') return a.daysCount - b.daysCount || a.rank - b.rank;
    if (f.sort === 'long') return b.daysCount - a.daysCount || a.rank - b.rank;
    if (f.sort === 'prog') return (db / b.daysCount) - (da / a.daysCount) || a.rank - b.rank;
    if (f.sort === 'az') return a.title.localeCompare(b.title);
    return a.rank - b.rank;
  });
  if ($('tracksCountLabel')) $('tracksCountLabel').textContent = `Showing ${filtered.length} of ${GUIDED_TRACKS.length} tracks`;
  renderVirtualList(box, filtered, (tr) => buildTrackCardHtml(tr, prog), { rowHeight: 220, chunkSize: 12 });
}
function renderTrackRoadmap(trackId) {
  const box = $('gpRoadmapWrap'); if (!box) return;
  const tr = GUIDED_TRACKS.find((x) => x.id === trackId) || GUIDED_TRACKS[0]; if (!tr) return;
  activeRoadmapTrackId = tr.id;
  const prog = getTrackProgress(), doneDays = Array.isArray(prog[tr.id]) ? prog[tr.id] : [];
  const total = tr.days.length, pct = total ? Math.round((doneDays.length / total) * 100) : 0;
  const pickerHtml = `<select id="gpTrackPicker" class="clean-select" style="margin-bottom:10px;padding:8px 10px;font-size:0.8rem;">${GUIDED_TRACKS.map((t) => `<option value="${escapeAttr(t.id)}"${t.id === tr.id ? ' selected' : ''}>${escapeHtml(t.title)}</option>`).join('')}</select>`;
  const nodesHtml = tr.days.map((d, idx) => {
    const isDone = doneDays.includes(d.day), unlocked = idx === 0 || doneDays.includes(tr.days[idx - 1].day) || isDone;
    return `<div class="gp-dot${unlocked ? '' : ' locked'}"></div><div class="gp-node${isDone ? ' done' : ''}"><div class="gp-node-meta">Day ${d.day} of ${total}${isDone ? ' ✓' : ''}</div><div class="gp-node-cover">${buildProceduralCoverSvg(d.book, d.author, tr.accent, tr.domainId === 'stoicism' ? 'philosophy' : tr.domainId)}</div><div style="font-family:var(--display-font);font-size:0.95rem;font-weight:800;">${escapeHtml(d.book)}</div><div style="font-size:0.72rem;color:var(--muted);">${escapeHtml(d.author)}</div><div class="gp-node-btns"><button type="button" class="pill-btn" style="justify-content:center;" data-rmread="${escapeAttr(d.book)}" data-rmauth="${escapeAttr(d.author)}">Read</button><button type="button" class="wave-chip${isDone ? ' active' : ' accent'}" data-rmdone="${escapeAttr(tr.id)}" data-rmday="${d.day}">${isDone ? 'Completed ✓' : 'Mark Done'}</button></div></div>`;
  }).join('');
  box.innerHTML = `${pickerHtml}<div class="gp-plan-card"><div class="gp-kicker">Growth Plan · ${pct}% Complete</div><div class="gp-title">${escapeHtml(tr.title)}</div><div class="gp-badges"><span class="gp-badge">${escapeHtml(tr.mastery)}</span><span class="gp-badge">${doneDays.length}/${tr.daysCount} done</span></div></div><div class="gp-roadmap" style="--gp-prog:${pct}%;">${nodesHtml}</div>`;
  if ($('gpTrackPicker')) $('gpTrackPicker').addEventListener('change', (e) => renderTrackRoadmap(e.target.value));
}
function syncTrackViewModeUI() {
  const isRm = Boolean(uiPrefs && uiPrefs.roadmapTracks);
  if ($('tracksViewModeBtn')) $('tracksViewModeBtn').textContent = isRm ? '☰ List View' : '🗺 Roadmap View';
  if ($('tracksListControls')) $('tracksListControls').style.display = isRm ? 'none' : 'block';
  if ($('tracksList')) $('tracksList').style.display = isRm ? 'none' : 'block';
  if ($('gpRoadmapWrap')) $('gpRoadmapWrap').style.display = isRm ? 'block' : 'none';
  if ($('tracksLoadMoreBtn')) $('tracksLoadMoreBtn').style.display = 'none';
  if (isRm) renderTrackRoadmap(activeRoadmapTrackId || (GUIDED_TRACKS[0] && GUIDED_TRACKS[0].id));
}

// --- Audio Engine & Word Sync ---
function buildPlainVerbatim(title, content) {
  const tClean = cleanDisplayText(title || '');
  const lines = String(content || '').replace(/([^\n])\s*([•▪▸])\s+/g, '$1\n$2 ').split(/\n+/).map((s) => cleanDisplayText(s.replace(/^(?:[•▪▸]|[-–—])\s+/, ''))).filter(Boolean);
  return `${tClean ? `${tClean}.\n\n` : ''}${lines.join('.\n')}`.trim();
}
function buildTokenizedBlock(titleText, contentText, keyPrefix) {
  const tokens = []; let verbatim = '', titleHtml = '', bodyHtml = '';
  cleanDisplayText(titleText || '').split(/\s+/).filter(Boolean).forEach((w, i, a) => {
    const idx = tokens.length; tokens.push({ idx, word: w, el: null });
    verbatim += w + (i < a.length - 1 ? ' ' : '.\n\n');
    titleHtml += `<span class="tts-word" data-widx="${idx}" data-tok="${keyPrefix}">${escapeHtml(w)}</span> `;
  });
  String(contentText || '').replace(/([^\n])\s*([•▪▸])\s+/g, '$1\n$2 ').split(/\n+/).map((s) => s.trim()).filter(Boolean).forEach((ln, li) => {
    const stripped = cleanDisplayText(ln.replace(/^(?:[•▪▸]|[-–—])\s+/, '')); if (!stripped) return;
    const isMirror = li === 0 && /^mirror\s*:/i.test(stripped);
    const isGolden = /^(?:golden line|rule)\s*:/i.test(stripped);
    const isMove = /^move\s*:/i.test(stripped);
    let lineHtml = '';
    stripped.split(/\s+/).filter(Boolean).forEach((w, wi, wa) => {
      const idx = tokens.length; tokens.push({ idx, word: w, el: null });
      verbatim += w + (wi < wa.length - 1 ? ' ' : '.\n');
      lineHtml += `<span class="tts-word" data-widx="${idx}" data-tok="${keyPrefix}">${escapeHtml(w)}</span> `;
    });
    if (isMirror) bodyHtml += `<div class="tts-para beat-hook">${lineHtml}</div>`;
    else if (isGolden) bodyHtml += `<div class="tts-para golden-callout"><span>${lineHtml}</span><button type="button" class="golden-copy-btn" data-gcopy="${escapeAttr(stripped.replace(/^(?:golden line|rule)\s*:\s*/i, ''))}">Copy</button></div>`;
    else if (isMove) bodyHtml += `<div class="tts-para beat-move"><span class="tts-bullet">✓</span><span class="tts-para-text">${lineHtml}<button type="button" class="try-today-btn" data-try="${escapeAttr(stripped.replace(/^move\s*:\s*/i, '').slice(0, 220))}">+ Try Today</button></span></div>`;
    else bodyHtml += `<p class="tts-para">${lineHtml}</p>`;
  });
  return { tokens, verbatim: verbatim.trim(), titleHtml, bodyHtml };
}
function updateMiniPlayer(show, kicker, title) {
  const mp = $('miniPlayer'); if (!mp) return;
  mp.classList.toggle('show', Boolean(show));
  document.body.classList.toggle('has-mini-player', Boolean(show));
  if (show) {
    $('miniPlayerKicker').textContent = `${kicker || 'Playing'} • Tap to expand`;
    $('miniPlayerTitle').textContent = title || '';
    if ($('mpSpeedBtn')) $('mpSpeedBtn').textContent = `${currentSpeed}×`;
    syncListenFocusCover(currentBook);
    syncListenFocusMeta();
  }
}
function syncListenFocusMeta() {
  if ($('lfBookTitle')) $('lfBookTitle').textContent = (currentBook && currentBook.title) || ($('miniPlayerTitle') && $('miniPlayerTitle').textContent) || 'MindLib';
  if ($('lfSub')) $('lfSub').textContent = ($('miniPlayerKicker') && $('miniPlayerKicker').textContent) || (ttsState === 'playing' ? 'Playing' : 'Paused');
  if ($('lfPlayBtn')) { $('lfPlayBtn').textContent = ttsState === 'playing' ? '■' : '▶'; $('lfPlayBtn').classList.toggle('is-playing', ttsState === 'playing'); }
  if ($('lfCurrLine') && activeVerbatim) $('lfCurrLine').textContent = activeVerbatim.slice(0, 260);
}
function openListenFocus() { lfFlipped = false; syncListenFocusCover(currentBook); syncListenFocusMeta(); $('listenFocusOverlay').classList.add('show'); startVizLoop(); }
function closeListenFocus() { $('listenFocusOverlay').classList.remove('show'); }
function startVizLoop() {
  if (vizRafId || reducedFx) return;
  const frame = () => {
    if (ttsState !== 'playing' && !$('listenFocusOverlay').classList.contains('show')) { vizRafId = null; return; }
    vizPhase += 0.065; const acc = getThemeObj(currentThemeId).accent || '#38bdf8';
    const mpC = $('mpVizCanvas');
    if (mpC) {
      const g = mpC.getContext('2d'); g.clearRect(0, 0, mpC.width, mpC.height); g.fillStyle = acc;
      for (let i = 0; i < 32; i++) { const w = Math.abs(Math.sin(vizPhase * 2 + i * 0.45)), bh = Math.max(3, w * (ttsState === 'playing' ? mpC.height - 6 : 6)); g.fillRect(i * (mpC.width / 32) + 2, (mpC.height - bh) / 2, (mpC.width / 32) - 5, bh); }
    }
    const lfC = $('lfVizCanvas');
    if (lfC && $('listenFocusOverlay').classList.contains('show')) {
      const g = lfC.getContext('2d'), cx = lfC.width / 2, cy = lfC.height / 2;
      g.clearRect(0, 0, lfC.width, lfC.height); g.strokeStyle = acc; g.lineWidth = 4; g.lineCap = 'round';
      for (let i = 0; i < 36; i++) { const ang = (Math.PI * 2 * i) / 36 + vizPhase * 0.14, mag = ttsState === 'playing' ? (12 + Math.abs(Math.sin(vizPhase * 2.4 + i * 0.5)) * 34) : 6; g.beginPath(); g.moveTo(cx + Math.cos(ang) * 144, cy + Math.sin(ang) * 144); g.lineTo(cx + Math.cos(ang) * (144 + mag), cy + Math.sin(ang) * (144 + mag)); g.stroke(); }
    }
    vizRafId = requestAnimationFrame(frame);
  };
  vizRafId = requestAnimationFrame(frame);
}
function startGeminiSyncLoop(speechId) {
  if (syncRafId) cancelAnimationFrame(syncRafId);
  const tick = () => {
    if (speechId !== activeSpeechId || ttsState !== 'playing') return;
    const dur = ttsAudio.duration || 1, t = ttsAudio.currentTime || 0, pct = Math.max(0, Math.min(100, (t / dur) * 100));
    if (!isScrubbingAudio) { if ($('mpScrubBar')) $('mpScrubBar').value = pct.toFixed(1); if ($('lfScrubBar')) $('lfScrubBar').value = pct.toFixed(1); }
    if ($('lfPlayRingFg')) $('lfPlayRingFg').setAttribute('stroke-dashoffset', (LF_PLAY_RING_CIRC * (1 - pct / 100)).toFixed(1));
    const fT = formatTimeSec(t), fD = formatTimeSec(dur);
    if ($('mpCurTime')) $('mpCurTime').textContent = fT; if ($('mpDurTime')) $('mpDurTime').textContent = fD;
    if ($('lfCurTime')) $('lfCurTime').textContent = fT; if ($('lfDurTime')) $('lfDurTime').textContent = fD;
    if (activeTokens.length) {
      const wi = Math.min(activeTokens.length - 1, Math.floor((t / dur) * activeTokens.length));
      if (wi !== lastActiveWordIdx) {
        activeTokens.forEach((tok, i) => { if (!tok.el) return; tok.el.classList.toggle('active', i === wi); tok.el.classList.toggle('spoken', i < wi); tok.el.classList.toggle('upcoming', i > wi); });
        lastActiveWordIdx = wi;
      }
    }
    syncRafId = requestAnimationFrame(tick);
  };
  syncRafId = requestAnimationFrame(tick);
}
function stopAudio(keepMode) {
  activeSpeechId++; if (syncRafId) { cancelAnimationFrame(syncRafId); syncRafId = null; }
  ttsEngine = 'none';
  try { ttsAudio.pause(); ttsAudio.currentTime = 0; ttsAudio.volume = 1; } catch {}
  if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch {} }
  ttsState = 'idle'; lastActiveWordIdx = -1;
  if (!keepMode) { ttsMode = 'none'; ttsSummaryIdx = -1; ttsDebateIdx = -1; ttsCouncilIdx = -1; updateMiniPlayer(false); releaseWakeLock(); }
  syncListenFocusMeta();
}
function findNextPlayableSummaryIdx(scope, fromIdx) {
  const items = getSumState(scope).items || [];
  for (let i = fromIdx; i < items.length; i++) if (items[i] && items[i].content && items[i].content.trim()) return i;
  return -1;
}
async function playItemWithTTS(cacheKey, verbatim, toneStyle, voiceOverride) {
  activeVerbatim = verbatim;
  const speechId = ++activeSpeechId, voiceName = voiceOverride || getSelectedVoiceId();
  ttsState = 'loading'; syncListenFocusMeta(); startVizLoop();
  let cached = audioCache.get(cacheKey);
  if (!cached) { const r = await idbGet('audio', cacheKey); if (r && r.blob) { cached = { url: URL.createObjectURL(r.blob), wavBlob: r.blob }; audioCache.set(cacheKey, cached); } }
  if (speechId !== activeSpeechId) return;
  const playUrl = async (url) => {
    ttsEngine = 'gemini'; ttsAudio.src = url; ttsAudio.playbackRate = currentSpeed;
    applyVoiceToneEq(ttsAudio, uiPrefs && uiPrefs.voiceToneEq, audioDecodeCtx);
    ttsAudio.onended = () => { if (speechId === activeSpeechId) stopAudio(false); };
    ttsState = 'playing'; requestWakeLock(); syncListenFocusMeta(); startGeminiSyncLoop(speechId);
    try { await ttsAudio.play(); } catch { if (speechId === activeSpeechId) stopAudio(false); }
  };
  if (cached) { await playUrl(cached.url); return; }
  const personalKey = safeGet('gemini_api_key') || '';
  if (!personalKey && (!hasProxyConfigured() || !isProxyOriginAllowed())) {
    if ('speechSynthesis' in window) {
      ttsEngine = 'browser'; ttsState = 'playing'; syncListenFocusMeta();
      const u = new SpeechSynthesisUtterance(verbatim.slice(0, 1800)); u.rate = currentSpeed;
      u.onend = () => { if (speechId === activeSpeechId) stopAudio(false); };
      window.speechSynthesis.speak(u);
    } else stopAudio(false);
    return;
  }
  try {
    const out = await fetchGeminiTtsAudio(personalKey, verbatim, voiceName, toneStyle || 'clear narration');
    audioCache.set(cacheKey, out); idbPut('audio', { id: cacheKey, blob: out.wavBlob, savedAt: Date.now() });
    if (speechId === activeSpeechId) await playUrl(out.url);
  } catch { if (speechId === activeSpeechId) stopAudio(false); }
}
function startDiscoverAudio() {
  if (!currentCards.length) return;
  const c = getActiveCardDisplay(); ttsMode = 'discover';
  lastAudioCtx = { mode: 'discover', scope: 'discover', idx: activeCardIndex };
  updateMiniPlayer(true, `${activeDiscoverDepth} • ${activeCardIndex + 1}/${currentCards.length}`, c.title);
  playItemWithTTS(discoverAudioCacheKey((currentBook && currentBook.title) || '', activeDiscoverDepth, insightRound, activeCardIndex, getSelectedVoiceId()), buildPlainVerbatim(c.title, c.content), c.voice_style);
}
function startSummaryAudio(scope, itemIdx) {
  const st = getSumState(scope), it = st.items[itemIdx]; if (!it || !it.content) return;
  stopAudio(true); ttsMode = 'summary'; ttsSumScope = scope; ttsSummaryIdx = itemIdx;
  lastAudioCtx = { mode: 'summary', scope, idx: itemIdx };
  updateMiniPlayer(true, `${it.label} • ${itemIdx + 1}/${st.items.length}`, `${st.book.title} — ${it.title}`);
  playItemWithTTS(summaryAudioCacheKey(st.book.title, itemIdx, getSelectedVoiceId()), buildPlainVerbatim(it.title, it.content), it.voice_style);
}
function startDebateAudio(idx) {
  if (!currentDebate || !currentDebate.rounds[idx]) return;
  stopAudio(true); const r = currentDebate.rounds[idx], v = idx % 2 === 0 ? (currentDebate.voiceA || 'Orus') : (currentDebate.voiceB || 'Kore');
  ttsMode = 'debate'; ttsDebateIdx = idx; lastAudioCtx = { mode: 'debate', scope: 'discover', idx };
  updateMiniPlayer(true, `Debate R${r.round} · ${v}`, r.book);
  playItemWithTTS(debateAudioCacheKey(currentDebate.id, idx, v), buildPlainVerbatim(r.book, r.argument), 'sharp debate', v);
}
function startCouncilAudio(idx) {
  if (!currentCouncil || !currentCouncil.seats[idx]) return;
  stopAudio(true); const s = currentCouncil.seats[idx], v = COUNCIL_VOICES[idx % COUNCIL_VOICES.length];
  ttsMode = 'council'; ttsCouncilIdx = idx; lastAudioCtx = { mode: 'council', scope: 'discover', idx };
  updateMiniPlayer(true, `Council ${idx + 1}/3 · ${v}`, s.author);
  playItemWithTTS(councilAudioCacheKey(currentCouncil.id, idx, v), buildPlainVerbatim(s.author, s.advice), 'wise advisor', v);
}
function playPlaylistItem(idx) {
  if (!activePlaylistQueue[idx]) { stopAudio(false); return; }
  stopAudio(true); const it = activePlaylistQueue[idx];
  ttsMode = 'playlist'; activePlaylistIdx = idx; lastAudioCtx = { mode: 'playlist', scope: 'discover', idx };
  updateMiniPlayer(true, `${activePlaylistName} • ${idx + 1}/${activePlaylistQueue.length}`, it.label);
  playItemWithTTS(it.cacheKey, it.verbatim, it.voice_style || 'clear narration', it.voiceName || getSelectedVoiceId());
}

// --- Full v8.12 Discover Card Engine (Swipe, Drag, Tilt, Lenses, Double-Tap, Edge-Tap, More Sheet) ---
function lensCacheKey(lensId) { return slugKey(`${currentBook ? currentBook.title : ''}_${activeDiscoverDepth}_w${insightRound}_c${activeCardIndex}_${lensId}`); }
function getActiveCardDisplay() {
  const base = currentCards[activeCardIndex]; if (!base) return { hook_tag: '', title: '', content: '', voice_style: '' };
  if (activeLens === 'original') return base;
  const ov = currentLensMap[lensCacheKey(activeLens)];
  return ov ? { hook_tag: base.hook_tag || '', title: ov.title, content: ov.content, voice_style: base.voice_style } : base;
}
async function switchCardLens(lensId) {
  if (!currentBook || !currentCards.length) return;
  haptic();
  if (lensId === 'original') { activeLens = 'original'; renderActiveCard(false); return; }
  const lk = lensCacheKey(lensId); if (currentLensMap[lk]) { activeLens = lensId; renderActiveCard(false); return; }
  const personalKey = safeGet('gemini_api_key') || ''; if (!personalKey && (!hasProxyConfigured() || !isProxyOriginAllowed())) { openSettings(); return; }
  const base = currentCards[activeCardIndex], map = { eli15: 'simple ELI15', stoic: 'Stoic philosophy', workplace: 'workplace case study', story: 'short story', hinglish: 'Hindi/Hinglish (Roman script)' };
  activeLens = lensId; showToast(`Rewriting via ${lensId.toUpperCase()}...`);
  try {
    const res = await callGeminiStructured(personalKey, `Rewrite this insight from "${currentBook.title}" using ${map[lensId] || lensId}. Title: ${base.title} Content: ${base.content} Return JSON {title,content}.`, LENS_SCHEMA, false, false);
    currentLensMap[lk] = { title: sanitizeCardTitle(res.data.title, base.title), content: String(res.data.content || base.content).trim() };
    renderActiveCard(false);
  } catch { activeLens = 'original'; renderActiveCard(false); }
}
async function toggleBilingualView() {
  if (!currentBook || !currentCards.length) return;
  if (activeBilingual) { activeBilingual = false; renderActiveCard(false); return; }
  const key = slugKey(`${currentBook.title}_w${insightRound}_c${activeCardIndex}`);
  if (bilingualMap[key]) { activeBilingual = true; renderActiveCard(false); return; }
  const personalKey = safeGet('gemini_api_key') || ''; if (!personalKey && (!hasProxyConfigured() || !isProxyOriginAllowed())) { openSettings(); return; }
  showToast('Building EN + Hinglish split view...');
  try {
    const res = await callGeminiStructured(personalKey, `Split this insight into 3-4 paired lines of English + Hinglish (Roman script).\nText: ${getActiveCardDisplay().content}\nReturn JSON array of {en, hi}.`, BILINGUAL_SCHEMA, true, false);
    bilingualMap[key] = res.data; activeBilingual = true; renderActiveCard(false);
  } catch { showToast('Split view unavailable'); }
}
function saveCardObject(bookTitle, tag, body, mood, anchorEl) {
  const p = getProfile();
  if (p.saved.some((s) => s.book.toLowerCase() === String(bookTitle || '').toLowerCase() && s.tag.toLowerCase() === String(tag || '').toLowerCase())) { showToast('Already saved'); return false; }
  p.saved.unshift({ book: bookTitle, tag, body, mood: mood || currentMood, date: new Date().toLocaleDateString() });
  saveProfile(p); scheduleSrsCard(bookTitle, tag, body, mood || currentMood); floatXpPop('✓ Saved', anchorEl); return true;
}
function saveCurrentCardOnly(anchorEl) {
  if (!currentBook || !currentCards.length) return;
  haptic(); const d = getActiveCardDisplay();
  if (saveCardObject(currentBook.title, d.title, d.content, currentMood, anchorEl)) showToast('Saved + scheduled for Memory Check');
}
function nextCard() {
  if (!currentCards.length) return;
  haptic(); stopAudio(false); activeLens = 'original'; activeBilingual = false;
  activeCardIndex = (activeCardIndex + 1) % currentCards.length;
  if (activeCardIndex === 0 && currentCards.length > 1) triggerCelebration($('cardStage'), 'Finished full deck! 🎉');
  renderActiveCard(false);
}
function prevCard() {
  if (!currentCards.length) return;
  haptic(); stopAudio(false); activeLens = 'original'; activeBilingual = false;
  activeCardIndex = (activeCardIndex - 1 + currentCards.length) % currentCards.length;
  renderActiveCard(false);
}
function swipeRightSave() { saveCurrentCardOnly(); nextCard(); }
function renderSegmentBar() {
  const bar = $('segmentBar'); if (!bar) return;
  if (!currentCards.length || (activeDiscoverDepth !== 'spark' && activeDiscoverDepth !== 'blueprint')) { bar.innerHTML = ''; return; }
  bar.innerHTML = currentCards.map((_, i) => `<button type="button" class="seg-dot${i < activeCardIndex ? ' done' : (i === activeCardIndex ? ' active' : '')}" data-segidx="${i}" aria-label="Card ${i + 1}"></button>`).join('');
}
function renderDeckWaveBar() {
  const bar = $('deckWaveBar'); if (!bar) return;
  if (!currentBook || !['spark', 'blueprint'].includes(activeDiscoverDepth)) { bar.style.display = 'none'; return; }
  const waves = getBookDepthWaves(getProfile(), currentBook, activeDiscoverDepth);
  if (waves.length <= 1) { bar.style.display = 'none'; return; }
  bar.innerHTML = waves.map((w, wi) => `<button type="button" class="deck-wave-pill${w.wave === insightRound ? ' active' : ''}" data-wpos="${wi}">W${w.wave} (${w.cards.length})</button>`).join('');
  bar.style.display = 'flex';
}
function updateDiscoverDepthUI() {
  document.querySelectorAll('#discoverDepthBar .depth-action-btn').forEach((b) => b.classList.toggle('active', b.getAttribute('data-depth') === activeDiscoverDepth));
  if ($('discoverDeckWrap')) $('discoverDeckWrap').style.display = (activeDiscoverDepth === 'spark' || activeDiscoverDepth === 'blueprint') ? 'block' : 'none';
  if ($('discoverExhaustiveWrap')) $('discoverExhaustiveWrap').style.display = activeDiscoverDepth === 'exhaustive' ? 'block' : 'none';
  if ($('discoverCheatWrap')) $('discoverCheatWrap').style.display = activeDiscoverDepth === 'cheatsheet' ? 'block' : 'none';
  if ($('discoverCasesWrap')) $('discoverCasesWrap').style.display = activeDiscoverDepth === 'cases' ? 'block' : 'none';
  if ($('discoverMindmapWrap')) $('discoverMindmapWrap').style.display = activeDiscoverDepth === 'mindmap' ? 'block' : 'none';
  if ($('deckDepthBadge')) $('deckDepthBadge').textContent = activeDiscoverDepth === 'exhaustive' ? 'Exhaustive · Chapters' : (activeDiscoverDepth === 'cheatsheet' ? 'Cheat Sheet · 1-Page' : (activeDiscoverDepth === 'cases' ? `Cases · ${currentCases.length}` : (activeDiscoverDepth === 'mindmap' ? 'Visual Mindmap' : `${activeDiscoverDepth === 'blueprint' ? 'Blueprint' : 'Spark'} · ${currentCards.length} Cards · W${insightRound}`)));
}

function renderActiveCard(keepContinuous) {
  if (!keepContinuous) stopAudio(false);
  const stage = $('cardStage'); if (!stage) return;
  stage.innerHTML = ''; if (!currentCards.length) return;
  const disp = getActiveCardDisplay(), base = currentCards[activeCardIndex], toneStyle = base.voice_style || 'clear narration';
  const tok = buildTokenizedBlock(sanitizeCardTitle(disp.title, `${(currentBook && currentBook.title) || 'Book'} — ${activeCardIndex + 1}`), disp.content, 'd');
  activeTokens = tok.tokens; activeVerbatim = tok.verbatim; lastActiveWordIdx = -1;
  updateDiscoverDepthUI(); renderSegmentBar(); setPinProgress(((activeCardIndex + 1) / Math.max(1, currentCards.length)) * 100);

  let g2 = null, g1 = null;
  if (currentCards.length > 2) { g2 = document.createElement('div'); g2.className = 'ghost-card ghost-2'; stage.appendChild(g2); }
  if (currentCards.length > 1) { g1 = document.createElement('div'); g1.className = 'ghost-card ghost-1'; stage.appendChild(g1); }

  const biKey = slugKey(`${currentBook ? currentBook.title : ''}_w${insightRound}_c${activeCardIndex}`);
  const bodyContentHtml = (activeBilingual && bilingualMap[biKey])
    ? bilingualMap[biKey].map((p) => `<div class="bilingual-pair"><div class="bilingual-en">${escapeHtml(p.en)}</div><div class="bilingual-hi">${escapeHtml(p.hi)}</div></div>`).join('')
    : tok.bodyHtml;
  const lensHtml = LENS_OPTIONS.map((ln) => `<button type="button" class="lens-chip${activeLens === ln.id ? ' active' : ''}" data-lens="${ln.id}">${escapeHtml(ln.label)}</button>`).join('')
    + `<button type="button" class="lens-chip${activeBilingual ? ' active' : ''}" data-lens="__bi__">EN+HI</button>`;

  const el = document.createElement('div');
  el.className = 'insight-card stagger-item';
  el.setAttribute('data-anim', getAnimStyle());
  el.setAttribute('data-eq', eqStyle);
  el.innerHTML = `<div class="tts-progress-line"></div>
    <div id="swipeBadgeSave" class="swipe-badge save">SAVE</div>
    <div id="swipeBadgeNext" class="swipe-badge next">NEXT →</div>
    <div class="card-top-row"><div class="tone-pill" title="${escapeAttr(toneStyle)}">Tone: ${escapeHtml(toneStyle)}</div><span class="read-time-chip">${estimateReadTime(disp.content)}</span><button type="button" id="cardPlayBtn" class="play-btn"><span>▶ Listen</span></button></div>
    <div class="lens-strip" id="cardLensStrip">${lensHtml}</div>
    <div id="cardScrollWrap" class="card-scroll-wrap"><div id="cardScroll" class="card-scroll">${disp.hook_tag ? `<span class="hook-tag-pill">${escapeHtml(disp.hook_tag)}</span>` : ''}<div class="card-tag">${tok.titleHtml}</div><div class="card-body">${bodyContentHtml}</div><div id="cardCounterpointSlot"></div></div></div>
    <div class="card-footer"><button type="button" id="prevCardBtn" class="nav-btn">←</button><button type="button" id="saveCardBtn" class="nav-btn accent">Save</button><button type="button" id="moreCardBtn" class="nav-btn">⋯ More</button><button type="button" id="nextCardBtn" class="nav-btn primary">Next →</button></div>`;
  stage.appendChild(el);
  el.querySelectorAll('.tts-word').forEach((sp) => { const i = parseInt(sp.getAttribute('data-widx'), 10); if (activeTokens[i]) activeTokens[i].el = sp; });
  applySmartLinksToContainer(el.querySelector('.card-body'));

  $('cardPlayBtn').onclick = () => { haptic(); if (ttsMode === 'discover' && (ttsState === 'playing' || ttsState === 'loading')) stopAudio(false); else startDiscoverAudio(); };
  $('prevCardBtn').onclick = prevCard;
  $('nextCardBtn').onclick = nextCard;
  $('saveCardBtn').onclick = () => saveCurrentCardOnly($('saveCardBtn'));
  $('moreCardBtn').onclick = () => { if ($('cardMoreSubtitle')) $('cardMoreSubtitle').textContent = `${currentBook ? currentBook.title : ''} — ${disp.title}`; if ($('cardMoreModal')) $('cardMoreModal').style.display = 'flex'; };
  $('cardLensStrip').addEventListener('click', (e) => {
    const ch = e.target.closest('.lens-chip'); if (!ch) return;
    const lv = ch.getAttribute('data-lens');
    if (lv === '__bi__') toggleBilingualView(); else { activeBilingual = false; switchCardLens(lv); }
  });

  // Desktop 3D mouse tilt
  let tracking = false;
  el.addEventListener('mousemove', (e) => {
    if (reducedFx || window.innerWidth < 960 || tracking) return;
    const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transition = 'transform 0.08s ease';
    el.style.transform = `rotateY(${(px * 4.5).toFixed(2)}deg) rotateX(${(-py * 3.5).toFixed(2)}deg)`;
    if (g1) g1.style.transform = `translateY(11px) translateX(${(-px * 8).toFixed(1)}px) scale(0.965)`;
    if (g2) g2.style.transform = `translateY(21px) translateX(${(-px * 14).toFixed(1)}px) scale(0.93)`;
  });
  el.addEventListener('mouseleave', () => {
    if (tracking) return;
    el.style.transition = 'transform 0.25s ease'; el.style.transform = '';
    if (g1) g1.style.transform = 'translateY(11px) scale(0.965)';
    if (g2) g2.style.transform = 'translateY(21px) scale(0.93)';
  });

  // Double-tap, Golden Line copy, + Try Today & word-seek
  const sc = $('cardScroll'), saveBadge = $('swipeBadgeSave'), nextBadge = $('swipeBadgeNext');
  let lastTap = 0;
  sc.addEventListener('click', (e) => {
    const gcopy = e.target.closest('.golden-copy-btn');
    if (gcopy) { e.stopPropagation(); navigator.clipboard?.writeText(gcopy.getAttribute('data-gcopy')).then(() => showToast('Golden line copied!')); return; }
    const tryBtn = e.target.closest('.try-today-btn');
    if (tryBtn) { e.stopPropagation(); addExperiment(tryBtn.getAttribute('data-try'), currentBook ? currentBook.title : 'Discover', '24h'); tryBtn.textContent = '✓ Pinned'; tryBtn.disabled = true; return; }
    if (e.target.closest('.smart-link')) return;
    const now = Date.now();
    if (now - lastTap < 310) {
      const act = (uiPrefs && uiPrefs.gestDoubleTap) || 'save';
      if (act === 'listen') { if (ttsMode === 'discover' && ttsState === 'playing') stopAudio(false); else startDiscoverAudio(); }
      else if (act === 'highlight') { const gm = /GOLDEN LINE:\s*([^\n]+)/i.exec(disp.content || ''); addHighlight(currentBook ? currentBook.title : 'MindLib', disp.title, gm ? gm[1] : disp.title); }
      else if (act === 'next') nextCard();
      else saveCurrentCardOnly(sc);
      lastTap = 0; return;
    }
    lastTap = now;
  });

  // Swipe-to-change-card & edge-tap gesture
  let sx = 0, sy = 0, cx = 0, axis = null;
  function applyDragVisual(dx) {
    const pr = Math.min(1, Math.abs(dx) / 100), shX = Math.max(-28, Math.min(28, Math.round(-dx * 0.22)));
    el.style.transform = `translateX(${dx}px) rotate(${dx * 0.028}deg)`;
    el.style.boxShadow = `${shX}px 24px 52px -12px rgba(0,0,0,0.66)`;
    if (g1) { g1.style.transition = 'none'; g1.style.transform = `translateY(${(11 * (1 - pr)).toFixed(1)}px) scale(${(0.965 + 0.035 * pr).toFixed(3)})`; }
    if (saveBadge && nextBadge) {
      if (dx > 28) { saveBadge.style.opacity = String(pr); nextBadge.style.opacity = '0'; }
      else if (dx < -28) { nextBadge.style.opacity = String(pr); saveBadge.style.opacity = '0'; }
      else { saveBadge.style.opacity = '0'; nextBadge.style.opacity = '0'; }
    }
  }
  function finishDrag() {
    if (saveBadge) saveBadge.style.opacity = '0';
    if (nextBadge) nextBadge.style.opacity = '0';
    el.classList.remove('is-dragging');
    el.style.transition = 'transform 0.22s ease, opacity 0.2s ease, box-shadow 0.22s ease';
    el.style.boxShadow = '';
    if (cx > 90) { el.style.transform = 'translateX(120%) rotate(10deg)'; el.style.opacity = '0'; setTimeout(swipeRightSave, 160); }
    else if (cx < -90) { el.style.transform = 'translateX(-120%) rotate(-10deg)'; el.style.opacity = '0'; setTimeout(nextCard, 160); }
    else { el.style.transform = 'translateX(0) rotate(0)'; if (g1) g1.style.transform = 'translateY(11px) scale(0.965)'; }
  }
  el.addEventListener('touchstart', (e) => {
    if (e.target.closest('button') || e.target.closest('.lens-strip')) return;
    sx = e.touches[0].clientX; sy = e.touches[0].clientY; cx = 0; axis = null; tracking = true;
    el.style.transition = 'none';
  }, { passive: true });
  el.addEventListener('touchmove', (e) => {
    if (!tracking) return;
    const dx = e.touches[0].clientX - sx, dy = e.touches[0].clientY - sy;
    if (!axis) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      if (Math.abs(dy) >= Math.abs(dx) * 0.9) { axis = 'vertical'; return; }
      if (Math.abs(dx) > Math.abs(dy) * 1.25) { axis = 'horizontal'; suppressWordClickUntil = Date.now() + 300; } else return;
    }
    if (axis === 'vertical') return;
    e.preventDefault(); cx = dx; applyDragVisual(dx);
  }, { passive: false });
  const endTouch = () => {
    if (!tracking) return; tracking = false;
    if (axis === 'horizontal') finishDrag();
    else if (Math.abs(cx) < 6 && (!uiPrefs || uiPrefs.gestEdgeTap !== 'off')) {
      const r = el.getBoundingClientRect();
      if (sx < r.left + r.width * 0.16) prevCard();
      else if (sx > r.right - r.width * 0.16) nextCard();
    }
    axis = null;
  };
  el.addEventListener('touchend', endTouch, { passive: true });
  el.addEventListener('touchcancel', endTouch, { passive: true });
}

// --- Summaries, Cheat Sheet, Cases, Mindmap ---
function renderSummaryView(scope) {
  const st = getSumState(scope), els = getSumEls(scope); if (!st.data) return;
  const items = [];
  if (st.data.overview) items.push({ label: 'Overview', title: st.data.overview_title || 'Overview', content: st.data.overview, voice_style: 'engaging intro' });
  (st.data.chapters || []).forEach((ch) => items.push({ label: `Chapter ${ch.num}`, title: ch.title, content: ch.content || '', voice_style: ch.voice_style || 'clear narration' }));
  if (st.data.synthesis) items.push({ label: 'Synthesis', title: st.data.synthesis_title || 'Synthesis', content: st.data.synthesis, voice_style: 'reflective closing' });
  st.items = items;
  if ($(els.toc)) $(els.toc).innerHTML = items.map((it, idx) => `<button type="button" class="toc-chip" data-scope="${scope}" data-sidx="${idx}">${escapeHtml(it.label)}</button>`).join('');
  if ($(els.list)) {
    $(els.list).innerHTML = items.map((it, idx) => `<article class="chapter-card" id="${scope}_sum_${idx}" data-chnum="${String(idx + 1).padStart(2, '0')}"><div class="chapter-meta-row"><span class="chapter-badge">${escapeHtml(it.label)}</span><button type="button" class="play-btn js-chap-play" data-scope="${scope}" data-sidx="${idx}"><span>▶ Listen</span></button></div><div class="chapter-heading">${escapeHtml(it.title)}</div><div class="chapter-body"><p class="tts-para">${escapeHtml(it.content || 'Generating...')}</p></div></article>`).join('');
    applySmartLinksToContainer($(els.list));
  }
}
async function openSummaryForScope(scope, book, forceRegen) {
  const st = getSumState(scope), els = getSumEls(scope); st.book = book;
  if (forceRegen) clearSummaryCache(book);
  const cached = forceRegen ? null : await getSummaryCacheAsync(book);
  if (cached && cached.overview) { st.data = cached; renderSummaryView(scope); if ($(els.status)) $(els.status).textContent = 'Loaded offline cache.'; return; }
  const personalKey = safeGet('gemini_api_key') || '';
  if (!personalKey && (!hasProxyConfigured() || !isProxyOriginAllowed())) { openSettings(); return; }
  if ($(els.status)) $(els.status).textContent = 'Generating exhaustive summary...';
  try {
    const tocRes = await callGeminiStructured(personalKey, `Exhaustive chapter-wise blueprint for "${book.title}" by ${book.author}.\n${buildWriterSystemDirective(false)}\nReturn JSON {overview_title, overview_voice, overview, chapters:[{num,title}], synthesis_title, synthesis_voice, synthesis}.`, TOC_SCHEMA, false, false);
    st.data = { ...tocRes.data, book, chapters: (tocRes.data.chapters || []).slice(0, 10).map((c, i) => ({ num: Number(c.num) || (i + 1), title: c.title, content: '' })) };
    renderSummaryView(scope);
    for (let i = 0; i < st.data.chapters.length; i += 2) {
      const batch = st.data.chapters.slice(i, i + 2);
      const chRes = await callGeminiStructured(personalKey, `Write exhaustive summaries for ${batch.map((c) => `${c.num}. "${c.title}"`).join(', ')} of "${book.title}".\n${buildWriterSystemDirective(false)}\nReturn JSON array {title, content, voice_style}.`, CHAPTER_BATCH_SCHEMA, true, false);
      batch.forEach((ch, bi) => { if (chRes.data[bi]) { ch.content = chRes.data[bi].content || ''; ch.voice_style = chRes.data[bi].voice_style || ''; } });
      saveSummaryCache(book, st.data); renderSummaryView(scope);
    }
    if ($(els.status)) $(els.status).textContent = 'Complete & saved offline.';
  } catch (e) { if ($(els.status)) $(els.status).textContent = `Paused: ${e.message}`; }
}
function openBookSummary(book, forceRegen) {
  haptic(); stopAudio(false); const genre = getGenreById(book.genreId || currentGenre.id); applyGenreTheme(genre);
  if ($('genreBrowserWrap')) $('genreBrowserWrap').style.display = 'none';
  if ($('summaryView')) $('summaryView').style.display = 'block';
  if ($('summaryBookTitle')) $('summaryBookTitle').textContent = book.title;
  if ($('summaryBookAuthor')) $('summaryBookAuthor').textContent = `By ${book.author || 'Unknown'}`;
  syncPinnedCoverUI(book, 'exhaustive', genre.accent);
  openSummaryForScope('genre', { ...book, genreId: genre.id }, forceRegen);
}
async function openCheatSheet(book) {
  const personalKey = safeGet('gemini_api_key') || '';
  if (!personalKey && (!hasProxyConfigured() || !isProxyOriginAllowed())) { openSettings(); return; }
  $('discCheatContent').innerHTML = '<div class="skel-card show"><div class="skel-line title"></div><div class="skel-line"></div></div>';
  try {
    const res = await callGeminiStructured(personalKey, `1-page Cheat Sheet for "${book.title}" by ${book.author}. Return JSON {thesis,core_formula,golden_rules[],myths_broken[],best_paired,skip_if}.`, CHEAT_SCHEMA, false, false);
    currentCheatData = res.data;
    $('discCheatContent').innerHTML = `<div class="cheat-grid"><div class="cheat-box full"><div class="cheat-kicker">Thesis</div><div class="cheat-val">${escapeHtml(res.data.thesis)}</div></div><div class="cheat-box full"><div class="cheat-kicker">Formula</div><div class="cheat-val" style="color:var(--accent);">${escapeHtml(res.data.core_formula)}</div></div><div class="cheat-box"><div class="cheat-kicker">Golden Rules</div><div class="cheat-val">${(res.data.golden_rules || []).map((r) => `• ${escapeHtml(r)}`).join('\n')}</div></div><div class="cheat-box"><div class="cheat-kicker">Myths Broken</div><div class="cheat-val">${(res.data.myths_broken || []).map((m) => `✕ ${escapeHtml(m)}`).join('\n')}</div></div></div>`;
    applySmartLinksToContainer($('discCheatContent'));
  } catch { $('discCheatContent').innerHTML = '<div class="empty-state"><div class="empty-state-title">Could not build Cheat Sheet</div></div>'; }
}
function getFilteredCasesRows() {
  let rows = currentCases.slice();
  if (casesFilterCat !== 'all') rows = rows.filter((c) => String(c.category || '').toLowerCase() === casesFilterCat);
  if (casesSort === 'surprise') rows.sort((a, b) => (Number(b.surprise_score) || 0) - (Number(a.surprise_score) || 0));
  return rows;
}
function renderSketchbookGrid() {
  const box = $('discSketchbookGrid'); if (!box) return;
  const rows = getFilteredCasesRows();
  box.setAttribute('data-skanim', uiPrefs.sketchAnim || 'ink');
  box.setAttribute('data-paper', uiPrefs.sketchPaper || 'default');
  if (!rows.length) { box.innerHTML = '<div class="empty-state" style="grid-column:1/-1;"><div class="empty-state-title">No panels yet</div></div>'; return; }
  box.innerHTML = rows.map((c, i) => {
    const col = getCaseColor(c.category), outTxt = casesSpoiler ? 'Outcome hidden (toggle Predict off)' : c.outcome;
    return `<article class="sketch-panel" style="border-top:3px solid ${col};"><div class="sketch-panel-body"><div class="sketch-panel-num"><span>Panel ${i + 1} · ${escapeHtml(c.category || 'case')}</span></div><div class="sketch-panel-title">${escapeHtml(c.title)}</div><div class="sketch-panel-cap"><strong>Setup:</strong> ${escapeHtml(c.setup)}</div><div class="sketch-panel-cap"><strong>Shift:</strong> ${escapeHtml(c.turning_point)}</div><div class="sketch-panel-cap" style="color:var(--muted);"><strong>Result:</strong> ${escapeHtml(outTxt)}</div><div class="sketch-panel-foot"><span class="sketch-moral">“${escapeHtml(c.moral)}”</span><div style="display:flex;gap:4px;"><button type="button" class="wave-chip js-sk-reshuf" data-sk-i="${i}">↻</button><button type="button" class="wave-chip js-sk-doodle" data-sk-i="${i}">✏</button><button type="button" class="wave-chip accent js-sk-save" data-sk-i="${i}">Save</button></div></div></div></article>`;
  }).join('');
  applySmartLinksToContainer(box);
}
function renderCasesList() {
  const box = $('discCasesList'); if (!box) return;
  const rows = getFilteredCasesRows();
  if (!rows.length) { box.innerHTML = '<div class="empty-state"><div class="empty-state-title">No cases extracted yet</div></div>'; return; }
  box.innerHTML = rows.map((c, i) => `<article class="case-card" style="--case-color:${getCaseColor(c.category)};"><span class="case-node-dot"></span><div class="case-meta-top"><span class="case-cat-badge">${escapeHtml(c.category || 'modern')}</span></div><div class="case-title">${escapeHtml(c.title)}</div><div class="case-part"><strong>Setup:</strong> ${escapeHtml(c.setup)}</div><div class="case-part"><strong>Turning Point:</strong> ${escapeHtml(c.turning_point)}</div><div class="case-spoiler-box">${casesSpoiler ? `<button type="button" class="wave-chip accent js-case-reveal" data-cr="${i}">👁 Reveal Outcome</button><div class="accordion-wrap" id="caseOut_${i}"><div><div class="case-part"><strong>Outcome:</strong> ${escapeHtml(c.outcome)}</div></div></div>` : `<div class="case-part"><strong>Outcome:</strong> ${escapeHtml(c.outcome)}</div>`}</div><div class="case-moral">“${escapeHtml(c.moral)}”</div></article>`).join('');
  applySmartLinksToContainer(box);
  if (casesViewMode === 'sketchbook') renderSketchbookGrid();
}
function syncCasesViewModeUI() {
  if ($('casesViewTimelineBtn')) $('casesViewTimelineBtn').classList.toggle('active', casesViewMode === 'timeline');
  if ($('casesViewSketchBtn')) $('casesViewSketchBtn').classList.toggle('active', casesViewMode === 'sketchbook');
  if ($('skAnimBar')) $('skAnimBar').classList.toggle('show', casesViewMode === 'sketchbook');
  if ($('skPaperBar')) $('skPaperBar').classList.toggle('show', casesViewMode === 'sketchbook');
  if ($('discCasesList')) $('discCasesList').style.display = casesViewMode === 'timeline' ? 'flex' : 'none';
  if ($('discSketchbookGrid')) $('discSketchbookGrid').style.display = casesViewMode === 'sketchbook' ? '' : 'none';
  if (casesViewMode === 'sketchbook') renderSketchbookGrid();
}
async function openCasesTab(book, forceRegen) {
  const key = `mindlib_cases_${slugKey(book.key || `${book.title}|${book.author || ''}`)}`;
  if (!forceRegen) {
    const rec = await idbGet('cases', key), local = (rec && Array.isArray(rec.data)) ? rec.data : safeParse(safeGet(key), null);
    if (local && local.length) { currentCases = local; $('discCasesStatus').textContent = `Loaded offline • ${local.length} cases.`; renderCasesList(); return; }
  }
  const personalKey = safeGet('gemini_api_key') || '';
  if (!personalKey && (!hasProxyConfigured() || !isProxyOriginAllowed())) { openSettings(); return; }
  if ($('casesComicSkeleton')) $('casesComicSkeleton').style.display = 'grid';
  $('discCasesStatus').textContent = 'Extracting cases & stories...';
  try {
    const res = await callGeminiStructured(personalKey, `Extract 8 real-world cases/experiments from "${book.title}" by ${book.author}. Return JSON array {title, category, chapter_ref, surprise_score, setup, turning_point, outcome, moral}.`, CASES_SCHEMA, true, false);
    currentCases = res.data.filter((c) => c && c.title && c.outcome);
    idbPut('cases', { id: key, data: currentCases, updatedAt: Date.now() }); safeSet(key, JSON.stringify(currentCases));
    $('discCasesStatus').textContent = `Saved offline • ${currentCases.length} cases.`; renderCasesList();
  } catch (e) { $('discCasesStatus').textContent = `Error: ${e.message}`; }
  finally { if ($('casesComicSkeleton')) $('casesComicSkeleton').style.display = 'none'; }
}
function renderMindmapView() {
  const svg = $('mindmapSvg'), wrap = $('mmSvgWrap'); if (!svg || !currentMindmap) return;
  const pal = getExportPalette(), branches = (currentMindmap.branches || []).slice(0, 6);
  const cx = 600, cy = 380, rx = 310, ry = 215, cols = [pal.accent, '#22c55e', '#f59e0b', '#fb7185', '#a78bfa', '#2dd4bf'];
  let lines = '', nodes = '';
  branches.forEach((br, i) => {
    const a = (Math.PI * 2 * i) / Math.max(1, branches.length) - Math.PI / 2;
    const bx = Math.round(cx + Math.cos(a) * rx), by = Math.round(cy + Math.sin(a) * ry), col = cols[i % cols.length];
    lines += `<line x1="${cx}" y1="${cy}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="3"/>`;
    nodes += `<rect x="${bx - 90}" y="${by - 24}" width="180" height="48" rx="12" fill="${pal.surface}" stroke="${col}" stroke-width="2"/><text x="${bx}" y="${by + 5}" fill="${pal.ink}" font-size="13" font-weight="800" text-anchor="middle">${escapeXml(cleanDisplayText(br.label).slice(0, 20))}</text>`;
  });
  svg.innerHTML = `<rect width="1200" height="760" fill="${pal.bg}"/>${lines}<rect x="${cx - 115}" y="${cy - 40}" width="230" height="80" rx="18" fill="${pal.accent}"/><text x="${cx}" y="${cy + 5}" fill="#071019" font-size="16" font-weight="800" text-anchor="middle">${escapeXml(cleanDisplayText(currentMindmap.center || 'Book').slice(0, 22))}</text>${nodes}`;
  if (wrap) wrap.style.width = `${Math.round(mmZoom * 100)}%`;
  if ($('mmZoomLevel')) $('mmZoomLevel').textContent = `${Math.round(mmZoom * 100)}%`;
}
async function openMindmapTab(book, forceRegen) {
  const key = `mindlib_mm_${slugKey(book.key || `${book.title}|${book.author || ''}`)}`;
  if (!forceRegen) {
    const rec = await idbGet('cheatsheets', key), local = (rec && rec.data) || safeParse(safeGet(key), null);
    if (local && local.branches) { currentMindmap = local; $('discMindmapStatus').textContent = 'Loaded offline.'; renderMindmapView(); return; }
  }
  const personalKey = safeGet('gemini_api_key') || ''; if (!personalKey && (!hasProxyConfigured() || !isProxyOriginAllowed())) { openSettings(); return; }
  $('discMindmapStatus').textContent = 'Building visual mindmap...';
  try {
    const res = await callGeminiStructured(personalKey, `Visual mindmap for "${book.title}" by ${book.author}. Return JSON {center, thesis, branches (5-6 items with label, summary, nodes)}.`, MINDMAP_SCHEMA, false, false);
    currentMindmap = res.data; idbPut('cheatsheets', { id: key, data: currentMindmap, updatedAt: Date.now() }); safeSet(key, JSON.stringify(currentMindmap));
    $('discMindmapStatus').textContent = 'Saved offline.'; renderMindmapView();
  } catch (e) { $('discMindmapStatus').textContent = `Error: ${e.message}`; }
}
function switchDiscoverDepth(depth, forceFresh) {
  if (!currentBook) return;
  haptic(); stopAudio(false); activeDiscoverDepth = depth; updateDiscoverDepthUI();
  if (depth === 'cases') { syncCasesViewModeUI(); openCasesTab(currentBook, forceFresh); }
  else if (depth === 'mindmap') openMindmapTab(currentBook, forceFresh);
  else if (depth === 'cheatsheet') openCheatSheet(currentBook);
  else if (depth === 'exhaustive') openSummaryForScope('discover', currentBook, forceFresh);
  else openDiscoverBook(currentBook, depth);
}
async function openDiscoverBook(book, depth = 'spark') {
  currentBook = book; activeDiscoverDepth = depth; syncPinnedCoverUI(book, depth);
  if ($('deckBookTitle')) $('deckBookTitle').textContent = book.title;
  if ($('deckSection')) $('deckSection').style.display = 'block';
  updateDiscoverDepthUI();
  const waves = getBookDepthWaves(getProfile(), book, depth);
  if (waves.length && !forceNewBookFlag) {
    const lw = waves[waves.length - 1]; currentCards = lw.cards.slice(); insightRound = lw.wave || 1;
    activeCardIndex = Math.min(lw.lastCardIdx || 0, currentCards.length - 1);
    renderDeckWaveBar(); renderActiveCard(false);
    $('deckSection').scrollIntoView({ behavior: 'smooth' });
    return;
  }
  const personalKey = safeGet('gemini_api_key') || '';
  if (!personalKey && (!hasProxyConfigured() || !isProxyOriginAllowed())) { openSettings(); return; }
  showLoader(`Distilling "${book.title}"...`);
  try {
    const count = depth === 'blueprint' ? 10 : 8;
    const res = await callGeminiStructured(personalKey, `Analyze "${book.title}" by ${book.author}.\n${buildWriterSystemDirective(true)}\nReturn EXACTLY ${count} items.`, CARD_SCHEMA, true, false, showLoader);
    currentCards = res.data.map((c, i) => ({ hook_tag: cleanDisplayText(c.hook_tag || 'Insight'), title: sanitizeCardTitle(c.title, `${book.title} — ${i + 1}`), content: String(c.content || '').trim(), voice_style: c.voice_style || '' })).filter((c) => c.content);
    activeCardIndex = 0; insightRound = waves.length + 1;
    saveWaveToHistory(book, depth, insightRound, currentCards);
    renderDeckWaveBar(); renderActiveCard(false);
    recordReadingActivity(`disc:${book.title}`, MOODS[currentMood].label);
  } catch (e) { showToast(`Error: ${e.message}`); } finally { hideLoader(); }
}
let forceNewBookFlag = false;

// --- Discover, Genres & Lab Renderers ---
async function loadMoodRandom10(moodKey) {
  applyMoodTheme(moodKey); discoverLoading = true;
  const subj = MOODS[moodKey].subjects[Math.floor(Math.random() * MOODS[moodKey].subjects.length)];
  showLoader(`Finding ${MOODS[moodKey].label} books...`);
  try {
    lastSearchResults = shuffleArray(await fetchOpenLibraryPopular(`subject:"${subj}" language:eng`, 15, 0, 'readinglog')).slice(0, 10);
    if ($('resultsSection')) $('resultsSection').style.display = 'block';
    if ($('bookList')) $('bookList').innerHTML = lastSearchResults.map((b, i) => `<div class="book-item" data-bidx="${i}"><div class="proc-cover">${buildProceduralCoverSvg(b.title, b.author, MOODS[moodKey].accent)}</div><div class="book-item-body"><div class="book-title">${escapeHtml(b.title)}</div><div class="book-author">${escapeHtml(b.author)}</div></div></div>`).join('');
  } catch { showToast('Search failed — try again'); } finally { discoverLoading = false; hideLoader(); }
}
async function searchAllLibraries() {
  const q = ($('topicInput') && $('topicInput').value.trim()) || '';
  if (!q) { loadMoodRandom10(currentMood); return; }
  showLoader(`Searching "${q}"...`);
  try {
    lastSearchResults = (await fetchOpenLibraryPopular(`${q} language:eng`, 15, 0, 'readinglog')).slice(0, 10);
    if ($('resultsSection')) $('resultsSection').style.display = 'block';
    if ($('bookList')) $('bookList').innerHTML = lastSearchResults.map((b, i) => `<div class="book-item" data-bidx="${i}"><div class="proc-cover">${buildProceduralCoverSvg(b.title, b.author)}</div><div class="book-item-body"><div class="book-title">${escapeHtml(b.title)}</div><div class="book-author">${escapeHtml(b.author)}</div></div></div>`).join('');
  } catch { showToast('Search failed'); } finally { hideLoader(); }
}
function renderGoalShelves() {
  const wrap = $('goalShelvesWrap'); if (!wrap) return;
  if (!uiPrefs || !uiPrefs.goalShelves) { wrap.innerHTML = ''; return; }
  const shelves = [
    { title: 'Focus & Habits', sub: 'High-leverage daily systems', items: CLASSIC_BOOKS.filter((b) => b.genre === 'productivity').slice(0, 6) },
    { title: 'Wealth & Strategy', sub: 'Compounding & asymmetric bets', items: CLASSIC_BOOKS.filter((b) => ['finance', 'investing', 'leadership', 'business'].includes(b.genre)).slice(0, 6) }
  ];
  wrap.innerHTML = shelves.map((sh) => `<div><div class="goal-shelf-head"><div class="goal-shelf-title">${escapeHtml(sh.title)}</div><div class="goal-shelf-sub">${escapeHtml(sh.sub)}</div></div><div class="goal-shelf-row">${sh.items.map((it) => `<button type="button" class="goal-book-card" data-gstitle="${escapeAttr(it.title)}" data-gsauth="${escapeAttr(it.author)}" data-gsgenre="${escapeAttr(it.genre)}"><div class="goal-book-cover">${buildProceduralCoverSvg(it.title, it.author, getGenreById(it.genre).accent, it.genre)}</div><div class="goal-book-author">${escapeHtml(it.author)}</div></button>`).join('')}</div></div>`).join('');
}
function renderSituationPacks() {
  const s = $('situationStrip'); if (!s) return;
  const doneIds = getCompletedSprints();
  s.innerHTML = SITUATION_PACKS.slice(0, 6).map((sp) => `<button type="button" class="sit-card${doneIds.includes(sp.id) ? ' is-done' : ''}" data-sit="${sp.id}" style="border-top-color:${sp.accent};"><span class="sit-tag" style="color:${sp.accent};">${escapeHtml(sp.tag)} • 5m</span><div class="sit-title">${escapeHtml(sp.title)}</div><div class="sit-sub">${escapeHtml(sp.sub)}</div></button>`).join('');
}
function renderTodayFeed() {
  const p = getProfile(), box = $('continueReadingList');
  if (box) box.innerHTML = !p.history.length ? '<div class="empty-state"><div class="empty-state-title">No books in progress</div></div>' : p.history.slice(0, 4).map((h, i) => `<div class="cont-row" data-cont-idx="${i}" data-cont-depth="${h.lastDepth || 'spark'}"><div class="proc-cover" style="width:36px;height:50px;">${buildProceduralCoverSvg(h.title, h.author, getThemeObj(currentThemeId).accent, h.genreId)}</div><div class="cont-info"><div class="cont-name">${escapeHtml(h.title)}</div><div class="cont-author">${escapeHtml(h.author || 'Unknown')}</div></div></div>`).join('');
  renderActiveExperimentsStrip(); updateDueCountsUI();
}
function renderGenreGrid(q) {
  const term = String(q || '').trim().toLowerCase(); if (!$('genreGrid')) return;
  $('genreGrid').innerHTML = GENRES.filter((g) => !term || g.name.toLowerCase().includes(term) || g.sub.toLowerCase().includes(term)).map((g) => `<button type="button" class="genre-tile${g.id === currentGenre.id ? ' active' : ''}" data-gid="${g.id}" style="--g-accent:${g.accent};"><div class="genre-tile-head"><span class="genre-dot"></span><span class="genre-tile-name">${escapeHtml(g.name)}</span></div><div class="genre-tile-sub">${escapeHtml(g.sub)}</div></button>`).join('');
}
function renderGenreBooks() {
  const list = $('genreBookList'), q = String(($('genreBookSearch') && $('genreBookSearch').value) || '').trim().toLowerCase();
  const rows = genreBooks.map((b, idx) => ({ b, rank: idx + 1 })).filter((x) => !q || x.b.title.toLowerCase().includes(q) || x.b.author.toLowerCase().includes(q));
  renderVirtualList(list, rows, (x) => `<div class="gbook-card" data-gbidx="${x.rank - 1}"><div class="proc-cover">${buildProceduralCoverSvg(x.b.title, x.b.author, currentGenre.accent, currentGenre.id)}</div><div class="gbook-info"><div class="gbook-title">#${x.rank} ${escapeHtml(x.b.title)}</div><div class="gbook-author">${escapeHtml(x.b.author)}</div></div></div>`, { rowHeight: 96, chunkSize: 24 });
}
async function loadGenreInitial(genre, sort, force) {
  const runId = ++genreLoadRunId; genreLoading = true; applyGenreTheme(genre);
  if (!force) { const c = getGenreCache(genre.id, sort); if (c && c.books && c.books.length) { genreBooks = c.books; genreLoading = false; renderGenreBooks(); return; } }
  try {
    const d = await fetchJsonWithRetry(`https://openlibrary.org/search.json?q=${encodeURIComponent(`subject:"${genre.subject}" language:eng`)}&sort=${sort}&fields=key,title,author_name,edition_count,readinglog_count&limit=40`, 12000, 2);
    if (runId !== genreLoadRunId) return;
    genreBooks = (d.docs || []).map((x) => ({ key: x.key || '', title: x.title || 'Untitled', author: (x.author_name && x.author_name[0]) || 'Unknown', editions: x.edition_count || 1, readinglog: x.readinglog_count || 0, sourceUrl: x.key ? `https://openlibrary.org${x.key}` : '' }));
    saveGenreCache(genre.id, sort, { books: genreBooks });
  } catch { if ($('genreProgText')) $('genreProgText').textContent = 'Open Library slow. Tap ↻ to retry.'; }
  finally { if (runId === genreLoadRunId) { genreLoading = false; renderGenreBooks(); } }
}
function renderSrsLab() {
  const box = $('srsReviewArea'); if (!box) return;
  const due = getDueSrsCards(), all = getSrsList();
  if (!all.length) { box.innerHTML = '<div class="empty-state"><div class="empty-state-title">No Memory Checks yet</div></div>'; return; }
  const t = due[0] || all[0];
  box.innerHTML = `<div style="background:var(--surface-inset);border:1px solid var(--border-strong);border-radius:14px;padding:15px;"><div class="book-meta"><span>${escapeHtml(t.book)}</span><span>Stage ${(t.stage || 0) + 1}/4</span></div><div class="book-title">${escapeHtml(t.tag)}</div><div id="srsAns" style="display:none;margin:10px 0;font-size:0.86rem;">${escapeHtml(t.body)}</div><button type="button" class="primary-btn full" id="srsRevBtn">Show Insight</button><div id="srsBtns" style="display:none;gap:8px;margin-top:8px;"><button type="button" class="pill-btn" id="srsNo" style="flex:1;justify-content:center;">Forgot</button><button type="button" class="primary-btn" id="srsYes" style="flex:1;">Remembered</button></div></div>`;
  $('srsRevBtn').onclick = () => { $('srsAns').style.display = 'block'; $('srsRevBtn').style.display = 'none'; $('srsBtns').style.display = 'flex'; };
  $('srsNo').onclick = () => { reviewSrsCard(t.id, false); renderSrsLab(); };
  $('srsYes').onclick = () => { reviewSrsCard(t.id, true); renderSrsLab(); };
}
function renderMentalModelWiki() {
  const box = $('kcWikiList'); if (!box) return;
  const entries = [
    ...getSavedGlossaryTerms().map((g) => ({ term: `${g.term} — ${g.definition}`, meta: `Glossary · ${g.book}` })),
    ...getPrinciples().map((p) => ({ term: p.text, meta: `Principle · ${p.book}` })),
    ...getHighlights().slice(0, 12).map((h) => ({ term: h.text, meta: `Quote · ${h.book}` }))
  ].sort((a, b) => a.term.localeCompare(b.term));
  box.innerHTML = entries.length ? entries.slice(0, 32).map((e) => `<div class="kc-result-card"><div class="kc-result-type">${escapeHtml(e.meta)}</div><div class="kc-result-text">${escapeHtml(e.term)}</div></div>`).join('') : '<div style="font-size:0.78rem;color:var(--muted);">Decode terms or save highlights to populate your Wiki.</div>';
}
function renderKcSearchResults() {
  const box = $('kcSearchResults'); if (!box) return;
  const q = String(($('kcSearchInput') && $('kcSearchInput').value) || '').trim().toLowerCase(), hits = [];
  getHighlights().forEach((h) => { if (!q || (`${h.book} ${h.text}`).toLowerCase().includes(q)) hits.push({ type: 'Quote', book: h.book, text: `"${h.text}"` }); });
  getProfile().saved.forEach((s) => { if (!q || (`${s.book} ${s.tag} ${s.body}`).toLowerCase().includes(q)) hits.push({ type: 'Saved', book: s.book, text: `${s.tag} — ${s.body.slice(0, 160)}` }); });
  box.innerHTML = hits.length ? hits.slice(0, 20).map((h) => `<div class="kc-result-card"><div class="kc-result-type">${escapeHtml(h.type)} • ${escapeHtml(h.book)}</div><div class="kc-result-text">${escapeHtml(h.text)}</div></div>`).join('') : '<div class="empty-state"><div class="empty-state-title">No matches found</div></div>';
}
function renderKnowledgeCentre() { renderMentalModelWiki(); renderKcSearchResults(); }
function renderLabExperiments() {
  const box = $('labExpList'); if (!box) return; const list = getExperiments();
  box.innerHTML = list.length ? list.map((it) => `<div style="background:var(--surface-inset);border:1px solid var(--border-strong);border-radius:13px;padding:11px;margin-bottom:8px;"><div class="exp-row" style="border:none;padding:0;"><button type="button" class="exp-check${it.done ? ' done' : ''}" data-exptoggle="${escapeAttr(it.id)}">${it.done ? '✓' : ''}</button><div class="exp-text${it.done ? ' done' : ''}"><div>${escapeHtml(it.text)}</div><div class="exp-meta">${escapeHtml(it.book)} • ${escapeHtml(it.window)}</div></div></div></div>`).join('') : '<div class="empty-state"><div class="empty-state-title">Action Lab is clear</div></div>';
}
function renderPlaylistsLab() {
  const box = $('playlistsList'); if (!box) return; const list = getPlaylists();
  box.innerHTML = list.length ? list.map((pl) => `<div style="background:var(--surface-inset);border:1px solid var(--border-strong);border-radius:14px;padding:12px;"><strong>${escapeHtml(pl.name)} (${pl.items.length})</strong></div>`).join('') : '<div class="empty-state"><div class="empty-state-title">No playlists yet</div></div>';
}
function renderCustomShelvesUI() {
  const box = $('customShelvesList'), names = getCustomShelves();
  if (box) box.innerHTML = names.length ? names.map((n, i) => `<span class="wave-chip accent">${escapeHtml(n)} <button type="button" data-csdel="${i}" style="background:none;border:none;color:var(--danger);font-weight:900;">×</button></span>`).join('') : '<span style="font-size:0.74rem;color:var(--muted);">No custom collections yet.</span>';
}
function refreshProfileView() {
  const p = getProfile(); if ($('profileNameInput')) $('profileNameInput').value = p.name || 'Reader';
  renderThemePicker(); renderExportPaletteGrids(); syncWriterPrefsUI(); renderCustomShelvesUI(); updateElevateStatsUI(); renderProfileList();
}
function renderProfileList() {
  const p = getProfile(), list = $('profileList'); if (!list) return;
  if (profileTab === 'saved') list.innerHTML = p.saved.length ? p.saved.map((v) => `<div class="book-item stack-item"><div class="book-meta"><span>${escapeHtml(v.book)}</span></div><div class="book-title">${escapeHtml(v.tag)}</div><div class="book-author">${escapeHtml(v.body)}</div></div>`).join('') : '<div class="empty-state"><div class="empty-state-title">No saved cards yet</div></div>';
  else if (profileTab === 'highlights') list.innerHTML = getHighlights().length ? getHighlights().map((h) => `<div class="book-item stack-item"><div class="book-meta"><span>${escapeHtml(h.book)}</span></div><div class="golden-callout">"${escapeHtml(h.text)}"</div></div>`).join('') : '<div class="empty-state"><div class="empty-state-title">No highlights yet</div></div>';
  else list.innerHTML = p.history.length ? p.history.map((h, i) => `<div class="book-item" data-hopen="${i}" data-hdepth="${h.lastDepth || 'spark'}"><div class="book-item-body"><div class="book-title">${escapeHtml(h.title)}</div><div class="book-author">${escapeHtml(h.author || 'Unknown')}</div></div></div>`).join('') : '<div class="empty-state"><div class="empty-state-title">No books yet</div></div>';
}
function openSettings() { if ($('settingsModal')) $('settingsModal').style.display = 'flex'; }
function closeModals() { document.querySelectorAll('.modal').forEach((m) => { m.style.display = 'none'; }); closeListenFocus(); }

// --- Finger-Tracking Horizontal Tab Swipe + Pull-to-Shuffle ---
function setupMainTabSwipe() {
  const root = $('mainSwipeRoot'), edgeL = $('tabEdgeLeft'), edgeR = $('tabEdgeRight'), ptrPill = $('ptrPill');
  if (!root) return;
  let sx = 0, sy = 0, tracking = false, lockedHoriz = false, ptrStartY = 0, ptrActive = false;
  const SKIP_SEL = 'input,textarea,select,.card-stage,.insight-card,.situation-strip,.toc-strip,.lens-strip,.spine-shelf,.constellation-box,.mm-canvas-box,.cmp-table-wrap,.case-filter-row,.sketchbook-grid,.srs-swipe-card,.exp-swipe-row,.read-next-dock,.lab-pinned-row,.kc-filter-row,.goal-shelf-row,.sk-anim-bar,.sk-paper-bar,.era-timeline';
  root.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1 || document.body.classList.contains('zen-mode')) { tracking = false; ptrActive = false; return; }
    if (window.scrollY <= 4 && activeMainTab === 'discover' && !e.target.closest('button,input,textarea,.card-stage')) { ptrStartY = e.touches[0].clientY; ptrActive = true; } else ptrActive = false;
    if (e.target.closest(SKIP_SEL)) { tracking = false; return; }
    sx = e.touches[0].clientX; sy = e.touches[0].clientY; tracking = true; lockedHoriz = false;
  }, { passive: true });
  root.addEventListener('touchmove', (e) => {
    const t = e.touches[0]; if (!t) return;
    if (ptrActive && ptrPill) {
      const dyPtr = t.clientY - ptrStartY;
      if (dyPtr > 38 && window.scrollY <= 4) { ptrPill.classList.add('show'); ptrPill.style.top = `${Math.min(28, Math.round(dyPtr * 0.25) - 6)}px`; if ($('ptrText')) $('ptrText').textContent = dyPtr > 95 ? 'Release to shuffle picks' : 'Pull to shuffle'; }
    }
    if (!tracking || reducedFx) return;
    const dx = t.clientX - sx, dy = t.clientY - sy;
    if (!lockedHoriz) { if (Math.abs(dy) > Math.abs(dx) * 1.1 && Math.abs(dx) < 16) { tracking = false; return; } if (Math.abs(dx) > 16 && Math.abs(dx) > Math.abs(dy) * 1.3) lockedHoriz = true; else return; }
    const panel = $(`${activeMainTab}View`); if (!panel) return;
    const idx = MAIN_TAB_ORDER.indexOf(activeMainTab), atStart = dx > 0 && idx === 0, atEnd = dx < 0 && idx === MAIN_TAB_ORDER.length - 1;
    panel.classList.add('tab-anim-drag'); panel.style.transform = `translateX(${(dx * (atStart || atEnd ? 0.14 : 0.32)).toFixed(1)}px)`;
    if (edgeL) edgeL.classList.toggle('show', dx > 42 && !atStart); if (edgeR) edgeR.classList.toggle('show', dx < -42 && !atEnd);
  }, { passive: true });
  root.addEventListener('touchend', (e) => {
    const t = e.changedTouches && e.changedTouches[0], panel = $(`${activeMainTab}View`);
    if (panel) { panel.classList.remove('tab-anim-drag'); panel.style.transform = ''; }
    if (edgeL) edgeL.classList.remove('show'); if (edgeR) edgeR.classList.remove('show');
    if (ptrActive && ptrPill) {
      const dyPtr = t ? (t.clientY - ptrStartY) : 0; ptrPill.classList.remove('show'); ptrPill.style.top = '-48px'; ptrActive = false;
      if (dyPtr > 95 && window.scrollY <= 4 && activeMainTab === 'discover' && !discoverLoading) { tracking = false; loadMoodRandom10(currentMood); return; }
    }
    if (!tracking || !t) return; tracking = false; lockedHoriz = false;
    const dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) < 64 || Math.abs(dx) < Math.abs(dy) * 1.45) return;
    const idx = MAIN_TAB_ORDER.indexOf(activeMainTab);
    if (dx < 0 && idx < MAIN_TAB_ORDER.length - 1) switchMainTab(MAIN_TAB_ORDER[idx + 1], 'right');
    else if (dx > 0 && idx > 0) switchMainTab(MAIN_TAB_ORDER[idx - 1], 'left');
  }, { passive: true });
}

// --- Event Wiring ---
function wireEvents() {
  document.querySelectorAll('.js-nav-btn').forEach((b) => b.addEventListener('click', () => switchMainTab(b.getAttribute('data-view'))));
  if ($('dashTabsBar')) $('dashTabsBar').addEventListener('click', (e) => { const b = e.target.closest('[data-dash]'); if (b) switchDashTab(b.getAttribute('data-dash')); });
  if ($('moodGrid')) $('moodGrid').addEventListener('click', (e) => { const c = e.target.closest('.mood-card'); if (c) loadMoodRandom10(c.getAttribute('data-mood')); });
  if ($('exploreBtn')) $('exploreBtn').onclick = searchAllLibraries;
  if ($('topicInput')) $('topicInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') searchAllLibraries(); });
  if ($('bookList')) $('bookList').addEventListener('click', (e) => { const it = e.target.closest('.book-item'); if (it) openDiscoverBook(lastSearchResults[parseInt(it.getAttribute('data-bidx'), 10)]); });
  if ($('continueReadingList')) $('continueReadingList').addEventListener('click', (e) => { const r = e.target.closest('[data-cont-idx]'); if (r) { const h = getProfile().history[parseInt(r.getAttribute('data-cont-idx'), 10)]; if (h) openDiscoverBook({ title: h.title, author: h.author, key: h.key, genreId: h.genreId }, r.getAttribute('data-cont-depth') || 'spark'); } });
  if ($('goalShelvesWrap')) $('goalShelvesWrap').addEventListener('click', (e) => { const bk = e.target.closest('[data-gstitle]'); if (bk) openDiscoverBook({ title: bk.getAttribute('data-gstitle'), author: bk.getAttribute('data-gsauth'), genreId: bk.getAttribute('data-gsgenre') }); });
  if ($('discoverDepthBar')) $('discoverDepthBar').addEventListener('click', (e) => { const b = e.target.closest('.depth-action-btn'); if (b) switchDiscoverDepth(b.getAttribute('data-depth'), b.getAttribute('data-depth') === activeDiscoverDepth); });
  if ($('segmentBar')) $('segmentBar').addEventListener('click', (e) => { const b = e.target.closest('[data-segidx]'); if (b) { stopAudio(false); activeLens = 'original'; activeBilingual = false; activeCardIndex = parseInt(b.getAttribute('data-segidx'), 10); renderActiveCard(false); } });
  if ($('deckWaveBar')) $('deckWaveBar').addEventListener('click', (e) => { const b = e.target.closest('.deck-wave-pill'); if (b && currentBook) { const waves = getBookDepthWaves(getProfile(), currentBook, activeDiscoverDepth); const w = waves[parseInt(b.getAttribute('data-wpos'), 10)]; if (w) { currentCards = w.cards.slice(); insightRound = w.wave; activeCardIndex = 0; renderDeckWaveBar(); renderActiveCard(false); } } });
  if ($('refreshWaveBtn')) $('refreshWaveBtn').onclick = () => { forceNewBookFlag = true; switchDiscoverDepth(activeDiscoverDepth, true); forceNewBookFlag = false; };
  if ($('discZenBtn')) $('discZenBtn').onclick = () => document.body.classList.toggle('zen-mode');
  if ($('zenExitFab')) $('zenExitFab').onclick = () => document.body.classList.remove('zen-mode');

  // Card More Sheet
  if ($('cardMoreModal')) $('cardMoreModal').addEventListener('click', (e) => {
    if (e.target === $('cardMoreModal')) { $('cardMoreModal').style.display = 'none'; return; }
    const b = e.target.closest('[data-more]'); if (!b || !currentBook || !currentCards.length) return;
    $('cardMoreModal').style.display = 'none';
    const act = b.getAttribute('data-more'), disp = getActiveCardDisplay();
    if (act === 'principle') { const gm = /GOLDEN LINE:\s*([^\n]+)/i.exec(disp.content || ''); addPrinciple(gm ? gm[1] : disp.title, currentBook.title); }
    else if (act === 'copy') navigator.clipboard?.writeText(`${currentBook.title} — ${disp.title}\n\n${disp.content || ''}`).then(() => showToast('Copied clean text!'));
    else if (act === 'bilingual') toggleBilingualView();
    else if (act === 'highlight') { const gm = /GOLDEN LINE:\s*([^\n]+)/i.exec(disp.content || ''); addHighlight(currentBook.title, disp.title, gm ? gm[1] : disp.title); }
    else if (act === 'carousel') { carouselCtx = { template: 'editorial', bookTitle: currentBook.title, allPool: currentCards, index: 0, slides: currentCards.slice(0, 3), deepUrl: buildBookDeepLink(currentBook, activeDiscoverDepth) }; renderExportPaletteGrids(); $('carouselModal').style.display = 'flex'; drawCarouselSlide($('carouselCanvas'), carouselCtx.slides[0], 1, carouselCtx.slides.length, 'editorial', carouselCtx.bookTitle, exportPrefsState.paletteId, true, carouselCtx.deepUrl); }
  });
  if ($('cardMoreCloseBtn')) $('cardMoreCloseBtn').onclick = () => { $('cardMoreModal').style.display = 'none'; };

  // Inline Selection Bar
  document.addEventListener('selectionchange', () => {
    const bar = $('selActionBar'); if (!bar || !uiPrefs || !uiPrefs.selBar) return;
    const sel = String(window.getSelection() || '').trim();
    if (sel.length >= 10 && sel.length <= 420 && (activeMainTab === 'discover' || activeMainTab === 'genres')) { activeSelText = sel; bar.classList.add('show'); }
    else if (sel.length < 4) bar.classList.remove('show');
  });
  if ($('selActionBar')) $('selActionBar').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-selact]'); if (!btn) return;
    const act = btn.getAttribute('data-selact'), txt = activeSelText;
    $('selActionBar').classList.remove('show');
    if (act === 'close' || !txt) return;
    const bTitle = (currentBook && currentBook.title) || 'MindLib';
    if (act === 'hl') addHighlight(bTitle, 'Selection', txt);
    else if (act === 'note' && currentBook) saveBookNote(currentBook, `${getBookNote(currentBook)}\n• ${txt}`.trim());
    else if (act === 'cloze') { scheduleSrsCard(bTitle, `Cloze: ${txt.slice(0, 32)}…`, txt, 'Cloze'); showToast('Added to Memory Checks!'); }
  });

  // Genres
  if ($('genreTriggerBtn')) $('genreTriggerBtn').onclick = () => $('genreDropdownShell').classList.toggle('open');
  if ($('genreFilterInput')) $('genreFilterInput').oninput = () => renderGenreGrid($('genreFilterInput').value);
  if ($('genreGrid')) $('genreGrid').addEventListener('click', (e) => { const t = e.target.closest('.genre-tile'); if (t) { $('genreDropdownShell').classList.remove('open'); loadGenreInitial(getGenreById(t.getAttribute('data-gid')), currentGenreSort, false); } });
  if ($('refreshGenreBtn')) $('refreshGenreBtn').onclick = () => loadGenreInitial(currentGenre, currentGenreSort, true);
  if ($('genreBookSearch')) $('genreBookSearch').oninput = renderGenreBooks;
  if ($('genreBookList')) $('genreBookList').addEventListener('click', (e) => { const c = e.target.closest('.gbook-card'); if (c) { const b = genreBooks[parseInt(c.getAttribute('data-gbidx'), 10)]; if (b) openBookSummary({ ...b, genreId: currentGenre.id }, false); } });
  if ($('backToGenreListBtn')) $('backToGenreListBtn').onclick = () => { stopAudio(false); $('summaryView').style.display = 'none'; $('genreBrowserWrap').style.display = 'block'; renderGenreBooks(); };
  if ($('summaryChaptersList')) $('summaryChaptersList').addEventListener('click', (e) => { const pb = e.target.closest('.js-chap-play'); if (pb) startSummaryAudio(pb.getAttribute('data-scope'), parseInt(pb.getAttribute('data-sidx'), 10)); });
  if ($('discSumChaptersList')) $('discSumChaptersList').addEventListener('click', (e) => { const pb = e.target.closest('.js-chap-play'); if (pb) startSummaryAudio(pb.getAttribute('data-scope'), parseInt(pb.getAttribute('data-sidx'), 10)); });

  // Guided Tracks (List + Roadmap)
  if ($('trackDomainFilter')) $('trackDomainFilter').innerHTML = '<option value="all">All 10 Domains</option>' + TRACK_DOMAINS.map((d) => `<option value="${d.id}">${escapeHtml(d.label)}</option>`).join('');
  if ($('tracksViewModeBtn')) $('tracksViewModeBtn').onclick = () => { const p = getUiPrefs(); p.roadmapTracks = !p.roadmapTracks; saveUiPrefs(p); if (!p.roadmapTracks) renderTracksLab(); };
  if ($('trackFilterToggleBtn')) $('trackFilterToggleBtn').onclick = () => $('trackFilterDrawer').classList.toggle('open');
  if ($('trackSearchInput')) $('trackSearchInput').oninput = () => { tracksFilterState.q = $('trackSearchInput').value; renderTracksLab(); };
  if ($('trackSortSelect')) $('trackSortSelect').onchange = () => { tracksFilterState.sort = $('trackSortSelect').value; renderTracksLab(); };
  if ($('trackDomainFilter')) $('trackDomainFilter').onchange = () => { tracksFilterState.domain = $('trackDomainFilter').value; renderTracksLab(); };
  if ($('trackMasteryFilter')) $('trackMasteryFilter').onchange = () => { tracksFilterState.mastery = $('trackMasteryFilter').value; renderTracksLab(); };
  if ($('trackDurationFilter')) $('trackDurationFilter').onchange = () => { tracksFilterState.duration = $('trackDurationFilter').value; renderTracksLab(); };
  if ($('trackStartedOnlyChk')) $('trackStartedOnlyChk').onchange = () => { tracksFilterState.startedOnly = $('trackStartedOnlyChk').checked; renderTracksLab(); };
  if ($('trackResetFiltersBtn')) $('trackResetFiltersBtn').onclick = () => { tracksFilterState = { q: '', domain: 'all', mastery: 'all', duration: 'all', startedOnly: false, sort: 'rec', limit: 20 }; if ($('trackSearchInput')) $('trackSearchInput').value = ''; ['trackDomainFilter', 'trackMasteryFilter', 'trackDurationFilter'].forEach((id) => { if ($(id)) $(id).value = 'all'; }); if ($('trackStartedOnlyChk')) $('trackStartedOnlyChk').checked = false; renderTracksLab(); };
  if ($('tracksList')) $('tracksList').addEventListener('click', (e) => {
    const exp = e.target.closest('[data-trexpand]'); if (exp) { const id = exp.getAttribute('data-trexpand'); activeExpandedTrackId = activeExpandedTrackId === id ? '' : id; renderTracksLab(); return; }
    const mp = e.target.closest('[data-trroadmap]'); if (mp) { activeRoadmapTrackId = mp.getAttribute('data-trroadmap'); const p = getUiPrefs(); p.roadmapTracks = true; saveUiPrefs(p); return; }
    const rd = e.target.closest('[data-trread]'); if (rd) { switchMainTab('discover'); openDiscoverBook({ key: '', title: rd.getAttribute('data-trread'), author: rd.getAttribute('data-trauth'), sourceUrl: '' }); return; }
    const dn = e.target.closest('[data-trdone]'); if (dn) { toggleTrackDayComplete(dn.getAttribute('data-trdone'), Number(dn.getAttribute('data-trday')), dn); renderTracksLab(); }
  });
  if ($('gpRoadmapWrap')) $('gpRoadmapWrap').addEventListener('click', (e) => {
    const rd = e.target.closest('[data-rmread]'); if (rd) { switchMainTab('discover'); openDiscoverBook({ key: '', title: rd.getAttribute('data-rmread'), author: rd.getAttribute('data-rmauth'), sourceUrl: '' }); return; }
    const dn = e.target.closest('[data-rmdone]'); if (dn) { toggleTrackDayComplete(dn.getAttribute('data-rmdone'), Number(dn.getAttribute('data-rmday')), dn); renderTrackRoadmap(dn.getAttribute('data-rmdone')); }
  });

  // Cases, Sketchbook 2.0 & Mindmap
  if ($('casesViewTimelineBtn')) $('casesViewTimelineBtn').onclick = () => { casesViewMode = 'timeline'; syncCasesViewModeUI(); };
  if ($('casesViewSketchBtn')) $('casesViewSketchBtn').onclick = () => { casesViewMode = 'sketchbook'; syncCasesViewModeUI(); };
  if ($('caseSpoilerToggle')) $('caseSpoilerToggle').onchange = () => { casesSpoiler = $('caseSpoilerToggle').checked; renderCasesList(); };
  if ($('caseSortSelect')) $('caseSortSelect').onchange = () => { casesSort = $('caseSortSelect').value; renderCasesList(); };
  if ($('caseFilterRow')) $('caseFilterRow').addEventListener('click', (e) => { const b = e.target.closest('[data-casecat]'); if (b) { casesFilterCat = b.getAttribute('data-casecat'); document.querySelectorAll('#caseFilterRow .case-filter-chip').forEach((c) => c.classList.toggle('active', c === b)); renderCasesList(); } });
  if ($('discCasesList')) $('discCasesList').addEventListener('click', (e) => { const b = e.target.closest('.js-case-reveal'); if (b) { const w = $(`caseOut_${b.getAttribute('data-cr')}`); if (w) { w.classList.add('open'); b.style.display = 'none'; } } });
  if ($('mmZoomInBtn')) $('mmZoomInBtn').onclick = () => { mmZoom = Math.min(1.8, +(mmZoom + 0.2).toFixed(1)); renderMindmapView(); };
  if ($('mmZoomOutBtn')) $('mmZoomOutBtn').onclick = () => { mmZoom = Math.max(0.8, +(mmZoom - 0.2).toFixed(1)); renderMindmapView(); };
  if ($('mmRegenBtn')) $('mmRegenBtn').onclick = () => { if (currentBook) openMindmapTab(currentBook, true); };

  // Audio Player & Expanded Player Controls
  if ($('mpOpenFocusBtn')) $('mpOpenFocusBtn').onclick = openListenFocus;
  if ($('mpStopBtn')) $('mpStopBtn').onclick = () => stopAudio(false);
  if ($('mpSpeedBtn')) $('mpSpeedBtn').onclick = () => { currentSpeed = SPEED_STEPS[(SPEED_STEPS.indexOf(currentSpeed) + 1) % SPEED_STEPS.length]; safeSet('mindlib_tts_speed', String(currentSpeed)); ttsAudio.playbackRate = currentSpeed; $('mpSpeedBtn').textContent = `${currentSpeed}×`; showToast(`Speed: ${currentSpeed}×`); };
  if ($('voiceToneEqRow')) $('voiceToneEqRow').addEventListener('click', (e) => { const b = e.target.closest('.js-eqtone-btn'); if (!b) return; const p = getUiPrefs(); p.voiceToneEq = b.getAttribute('data-eqtone'); saveUiPrefs(p); applyVoiceToneEq(ttsAudio, p.voiceToneEq, audioDecodeCtx); showToast(`Voice Tone EQ: ${b.textContent.trim()}`); });
  if ($('mpScrubBar')) { $('mpScrubBar').addEventListener('input', () => { isScrubbingAudio = true; }); $('mpScrubBar').addEventListener('change', () => { if (ttsEngine === 'gemini' && ttsAudio.duration) ttsAudio.currentTime = (Number($('mpScrubBar').value) / 100) * ttsAudio.duration; isScrubbingAudio = false; }); }
  if ($('lfScrubBar')) { $('lfScrubBar').addEventListener('input', () => { isScrubbingAudio = true; }); $('lfScrubBar').addEventListener('change', () => { if (ttsEngine === 'gemini' && ttsAudio.duration) ttsAudio.currentTime = (Number($('lfScrubBar').value) / 100) * ttsAudio.duration; isScrubbingAudio = false; }); }
  if ($('mpClipBtn')) $('mpClipBtn').onclick = () => { const txt = activeVerbatim.slice(0, 180); if (txt) addHighlight((currentBook && currentBook.title) || 'Audio Clip', 'Live Clip', txt); };

  bindExpandedPlayerControls({
    onClose: closeListenFocus,
    onFlipCover: () => { haptic(12); lfFlipped = !lfFlipped; syncListenFocusCover(currentBook); },
    onClip: () => { const txt = activeVerbatim.slice(0, 180); if (txt) addHighlight((currentBook && currentBook.title) || 'Audio Clip', 'Live Clip', txt); else showToast('Nothing playing to clip'); },
    onTogglePlay: () => {
      if (ttsState === 'playing' || ttsState === 'loading') {
        if (ttsMode !== 'none') lastAudioCtx = { mode: ttsMode, scope: ttsSumScope, idx: ttsMode === 'summary' ? ttsSummaryIdx : (ttsMode === 'debate' ? ttsDebateIdx : (ttsMode === 'council' ? ttsCouncilIdx : (ttsMode === 'playlist' ? activePlaylistIdx : activeCardIndex))) };
        stopAudio(true); syncListenFocusMeta(); return;
      }
      const m = ttsMode !== 'none' ? ttsMode : lastAudioCtx.mode;
      if (m === 'summary') startSummaryAudio(lastAudioCtx.scope || ttsSumScope, Math.max(0, lastAudioCtx.idx));
      else if (m === 'debate' && currentDebate) startDebateAudio(Math.max(0, lastAudioCtx.idx));
      else if (m === 'council' && currentCouncil) startCouncilAudio(Math.max(0, lastAudioCtx.idx));
      else if (m === 'playlist' && activePlaylistQueue.length) playPlaylistItem(Math.max(0, lastAudioCtx.idx));
      else if (currentCards.length) startDiscoverAudio();
      else showToast('Open a card or chapter first');
    },
    onPrev: () => {
      if (ttsMode === 'discover' && activeCardIndex > 0) { activeCardIndex--; renderActiveCard(); startDiscoverAudio(); }
      else if (ttsMode === 'summary') { const items = getSumState(ttsSumScope).items || []; for (let i = ttsSummaryIdx - 1; i >= 0; i--) if (items[i] && items[i].content) { startSummaryAudio(ttsSumScope, i); break; } }
      else if (ttsMode === 'debate' && ttsDebateIdx > 0) startDebateAudio(ttsDebateIdx - 1);
      else if (ttsMode === 'council' && ttsCouncilIdx > 0) startCouncilAudio(ttsCouncilIdx - 1);
      else if (ttsMode === 'playlist' && activePlaylistIdx > 0) playPlaylistItem(activePlaylistIdx - 1);
    },
    onNext: () => {
      if (ttsMode === 'discover' && activeCardIndex < currentCards.length - 1) { activeCardIndex++; renderActiveCard(); startDiscoverAudio(); }
      else if (ttsMode === 'summary') { const nxt = findNextPlayableSummaryIdx(ttsSumScope, ttsSummaryIdx + 1); if (nxt !== -1) startSummaryAudio(ttsSumScope, nxt); }
      else if (ttsMode === 'debate' && currentDebate && ttsDebateIdx < currentDebate.rounds.length - 1) startDebateAudio(ttsDebateIdx + 1);
      else if (ttsMode === 'council' && currentCouncil && ttsCouncilIdx < currentCouncil.seats.length - 1) startCouncilAudio(ttsCouncilIdx + 1);
      else if (ttsMode === 'playlist' && activePlaylistIdx < activePlaylistQueue.length - 1) playPlaylistItem(activePlaylistIdx + 1);
    },
    onSkipBack15: () => { if (ttsEngine === 'gemini' && isFinite(ttsAudio.duration) && ttsAudio.duration > 0) ttsAudio.currentTime = Math.max(0, ttsAudio.currentTime - 15); else showToast('15s skip works with HD audio'); },
    onSkipFwd15: () => { if (ttsEngine === 'gemini' && isFinite(ttsAudio.duration) && ttsAudio.duration > 0) ttsAudio.currentTime = Math.min(ttsAudio.duration, ttsAudio.currentTime + 15); else showToast('15s skip works with HD audio'); }
  });

  // Profile Quick Switches
  [['editorialCoversToggle', 'editorialCovers'], ['goalShelvesToggle', 'goalShelves'], ['compactTopPillToggle', 'compactTopPill'], ['roadmapTracksToggle', 'roadmapTracks'], ['ambientOrbsToggle', 'ambientOrbs'], ['genrePaperToggle', 'genrePaper'], ['audioReactiveToggle', 'audioReactive'], ['selBarToggle', 'selBar'], ['wmParallaxToggle', 'wmParallax'], ['bgPreGenToggle', 'bgPreGen']].forEach(([id, key]) => {
    if ($(id)) $(id).addEventListener('change', () => { const p = getUiPrefs(); p[key] = $(id).checked; saveUiPrefs(p); showToast(`${key}: ${p[key] ? 'ON' : 'OFF'}`); });
  });
  if ($('profileTabAnimSelect')) $('profileTabAnimSelect').onchange = () => { const p = getUiPrefs(); p.tabAnim = $('profileTabAnimSelect').value; saveUiPrefs(p); };
  if ($('profileLaunchAnimSelect')) $('profileLaunchAnimSelect').onchange = () => { const p = getUiPrefs(); p.launchAnim = $('profileLaunchAnimSelect').value; saveUiPrefs(p); };
  if ($('profileSkAnimSelect')) $('profileSkAnimSelect').onchange = () => { const p = getUiPrefs(); p.sketchAnim = $('profileSkAnimSelect').value; saveUiPrefs(p); };
  if ($('gestDoubleTapSel')) $('gestDoubleTapSel').onchange = () => { const p = getUiPrefs(); p.gestDoubleTap = $('gestDoubleTapSel').value; saveUiPrefs(p); };
  if ($('gestLongPressSel')) $('gestLongPressSel').onchange = () => { const p = getUiPrefs(); p.gestLongPress = $('gestLongPressSel').value; saveUiPrefs(p); };
  if ($('gestEdgeTapSel')) $('gestEdgeTapSel').onchange = () => { const p = getUiPrefs(); p.gestEdgeTap = $('gestEdgeTapSel').value; saveUiPrefs(p); };

  // Global Delegated Clicks & Shortcuts
  document.addEventListener('click', (e) => {
    const sl = e.target.closest('.smart-link');
    if (sl) { e.stopPropagation(); switchMainTab('lab'); openLabTool('knowledge'); if ($('kcSearchInput')) $('kcSearchInput').value = sl.getAttribute('data-slink') || ''; renderKcSearchResults(); return; }
    const labOpen = e.target.closest('[data-labopen]');
    if (labOpen) { if ($('labSwitchModal')) $('labSwitchModal').style.display = 'none'; openLabTool(labOpen.getAttribute('data-labopen')); return; }
    const pf = e.target.closest('[data-palf]');
    if (pf) { exportPrefsState.palFilter = pf.getAttribute('data-palf'); renderExportPaletteGrids(); return; }
    const pal = e.target.closest('[data-palid]');
    if (pal) { exportPrefsState.paletteId = pal.getAttribute('data-palid'); safeSet('mindlib_exp_palette', exportPrefsState.paletteId); renderExportPaletteGrids(); showToast(`Palette: ${getExportPalette().name}`); return; }
    const eq = e.target.closest('.eq-style-chip');
    if (eq) { eqStyle = eq.getAttribute('data-eq'); safeSet('mindlib_eq_style', eqStyle); syncVoiceUI(); showToast(`Equalizer: ${eqStyle}`); return; }
    const expt = e.target.closest('[data-exptoggle]');
    if (expt) { toggleExperimentDone(expt.getAttribute('data-exptoggle')); renderLabExperiments(); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { document.body.classList.remove('zen-mode'); closeModals(); return; }
    const tag = e.target?.tagName?.toUpperCase() || '';
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'z' || e.key === 'Z') { document.body.classList.toggle('zen-mode'); return; }
    const onDeck = $('deckSection')?.style.display === 'block' && ['spark', 'blueprint'].includes(activeDiscoverDepth) && currentCards.length > 0;
    if (onDeck && e.key === 'ArrowRight') nextCard();
    else if (onDeck && e.key === 'ArrowLeft') prevCard();
    else if (onDeck && e.code === 'Space' && tag !== 'BUTTON') { e.preventDefault(); if (ttsMode === 'discover' && ttsState === 'playing') stopAudio(false); else startDiscoverAudio(); }
    else if (onDeck && (e.key === 's' || e.key === 'S')) saveCurrentCardOnly();
  });

  if ($('labBackToHubBtn')) $('labBackToHubBtn').onclick = backToLabHub;
  if ($('themePickerGrid')) $('themePickerGrid').addEventListener('click', (e) => { const b = e.target.closest('.theme-swatch-card'); if (b) applyTheme(b.getAttribute('data-theme-id'), false); });
  if ($('saveKeyBtn')) $('saveKeyBtn').onclick = () => { const v = $('apiKeyInput').value.trim(); if (v) safeSet('gemini_api_key', v); else safeRemove('gemini_api_key'); renderOriginBanner(); $('settingsModal').style.display = 'none'; showToast('API Key Saved'); };
  if ($('closeSettingsBtn')) $('closeSettingsBtn').onclick = () => { $('settingsModal').style.display = 'none'; };
  if ($('sideKeyBtn')) $('sideKeyBtn').onclick = openSettings;
  if ($('profileKeyBtn')) $('profileKeyBtn').onclick = openSettings;
  if ($('profileTabRow')) $('profileTabRow').addEventListener('click', (e) => { const b = e.target.closest('.tab-btn'); if (b) { profileTab = b.getAttribute('data-tab'); document.querySelectorAll('#profileTabRow .tab-btn').forEach((x) => x.classList.toggle('active', x === b)); renderProfileList(); } });
  if ($('profileList')) $('profileList').addEventListener('click', (e) => { const ho = e.target.closest('[data-hopen]'); if (ho) { const h = getProfile().history[parseInt(ho.getAttribute('data-hopen'), 10)]; if (h) { switchMainTab('discover'); openDiscoverBook({ title: h.title, author: h.author, key: h.key, genreId: h.genreId }, ho.getAttribute('data-hdepth') || 'spark'); } } });
  if ($('exportAnkiBtn')) $('exportAnkiBtn').onclick = () => { if (downloadAnkiCsv(getProfile().saved, getHighlights())) showToast('Exported Anki CSV!'); else showToast('Nothing saved yet'); };
  if ($('exportMdBtn')) $('exportMdBtn').onclick = () => { downloadObsidianMarkdown({ principles: getPrinciples(), glossaryTerms: getSavedGlossaryTerms(), highlights: getHighlights(), savedCards: getProfile().saved }); showToast('Exported Obsidian MD!'); };
  if ($('calDownloadIcsBtn')) $('calDownloadIcsBtn').onclick = () => { downloadDailyReminderIcs($('calReminderTime') && $('calReminderTime').value); showToast('Calendar reminder (.ics) saved!'); };
  if ($('toastUndoBtn')) $('toastUndoBtn').onclick = () => { if (typeof activeUndoFn === 'function') { const fn = activeUndoFn; activeUndoFn = null; fn(); } $('toast').classList.remove('show'); };
}

// --- Boot Sequence ---
(async function boot() {
  try {
    await Promise.race([
      hydrateAndMigrateKV(),
      new Promise((resolve) => setTimeout(resolve, 2200))
    ]);
    currentThemeId = safeGet('mindlib_theme') || 'midnight';
    exportPrefsState.paletteId = safeGet('mindlib_exp_palette') || 'linen_navy';
    exportPrefsState.pdfStyle = safeGet('mindlib_pdf_style') || 'classic';
    reducedFx = safeGet('mindlib_reduced_fx') === '1';
    highContrast = safeGet('mindlib_high_contrast') === '1';
    eqStyle = safeGet('mindlib_eq_style') || 'halo';
    dwellMode = safeGet('mindlib_dwell_mode') || 'balanced';
    currentSpeed = Number(safeGet('mindlib_tts_speed') || 1) || 1;

    syncOnlineStatus(); applyTimeOfDayGlow();
    applyComfortSettings(getComfortPrefs());
    applyUiPrefs(getUiPrefs());
    renderThemePicker(); renderExportPaletteGrids(); applyTheme(currentThemeId, true);
    renderOriginBanner(); renderSituationPacks(); renderGenreGrid('');
    renderCustomShelvesUI(); syncVoiceUI(); applyMoodTheme(currentMood);
    updateElevateStatsUI(); renderTodayFeed(); syncLabHubUI();
    wireEvents();
    setupMainTabSwipe();

    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
      window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
    }
    window.__MINDLIB_OK = true;
  } catch (err) {
    if (window.__mlShowErr) window.__mlShowErr((err && err.message) ? err.message : String(err));
    else console.error('MindLib boot error:', err);
  } finally {
    const el = $('appSplashOverlay');
    if (el) setTimeout(() => el.classList.add('hide'), 650);
  }
})();
