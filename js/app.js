// js/app.js — MindLib v8.13 Main Controller (ES Module)
import {
  hydrateAndMigrateKV, safeGet, safeSet, safeRemove, safeParse,
  idbPut, idbGet, idbGetAll, idbDelete, idbClearStore, renderVirtualList
} from './store.js';
import {
  PROXY_URL, ALLOWED_PROXY_ORIGIN, sleep, isProxyOriginAllowed, hasProxyConfigured,
  callGeminiStructured, fetchOpenLibraryPopular, fetchJsonWithRetry
} from './ai.js';
import {
  EXPORT_SAMPLE_RATE, buildWavHeader, fetchGeminiTtsAudio,
  applyVoiceToneEq, bindExpandedPlayerControls
} from './audio.js';
import {
  MAX_HISTORY_BOOKS, MAX_VIEWED_CARDS, MAX_SUMMARY_CACHES, MAX_GENRE_CACHES,
  RING_CIRC, PIN_RING_PERIM, LF_PLAY_RING_CIRC, SPEED_STEPS, SLEEP_MODES,
  SRS_INTERVALS, COUNCIL_VOICES, DWELL_CONFIG, MAIN_TAB_ORDER, LAB_TOOL_LABELS,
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
const diffDaysLocal = (a, b) => { const ap = String(a || '').split('-'), bp = String(b || '').split('-'); if (ap.length !== 3 || bp.length !== 3) return 999; return Math.round((new Date(bp[0], bp[1] - 1, bp[2]) - new Date(ap[0], ap[1] - 1, ap[2])) / 86400000); };
const shuffleArray = (arr) => { const c = arr.slice(); for (let i = c.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [c[i], c[j]] = [c[j], c[i]]; } return c; };
const matchGenreIdByName = (s) => { const q = String(s || '').toLowerCase(); if (!q) return ''; const h = GENRES.find((g) => g.name.toLowerCase().includes(q) || q.includes(g.id)); return h ? h.id : ''; };

// --- Global App State ---
let uiPrefs = null, activeMainTab = 'discover', activeLabTab = 'reviews', labInHub = true, deckInTrack = false;
let currentThemeId = 'midnight', currentMood = 'locked', currentBook = null, activeDiscoverDepth = 'spark';
let currentCards = [], activeCardIndex = 0, insightRound = 1, seenTitles = [], profileTab = 'saved', historySpineMode = false;
let currentLensMap = {}, activeLens = 'original', bilingualMap = {}, activeBilingual = false, counterpointMap = {}, currentCheatData = null;
let currentCases = [], casesFilterCat = 'all', casesSpoiler = true, casesSort = 'order', casesViewMode = 'timeline';
let currentMindmap = null, mmLayout = 'radial', mmZoom = 1, sketchSeedMap = {};
let doodleCtxState = { idx: -1, color: '#38bdf8', drawing: false, history: [] };
let lastSearchResults = [], discoverSearchMode = 'mood', discoverMoodSubject = '', discoverOffset = 0, discoverSeenKeys = new Set(), discoverLoading = false, discoverSearchRunId = 0, discoverPool = [];
let quizStep = 0, quizAnswers = {}, quizNote = '', quizResults = [], quizIsFallback = false, quizRunId = 0;
let currentGenre = GENRES[0], currentGenreSort = 'readinglog', genreBooks = [], genreOffset = 0, genreNumFound = 0, genreActiveQuery = '', genreLoading = false, genreAutoLoading = false, genreLoadRunId = 0;
let sumStates = { discover: { book: null, data: null, items: [], runId: 0, generating: false }, genre: { book: null, data: null, items: [], runId: 0, generating: false } };
let currentDebate = null, debateRunning = false, currentCouncil = null, councilRunning = false, graphNodes = [], conZoom = 1;
let drillState = { running: false, items: [], idx: 0, score: 0, combo: 0, timeLeft: 60, timerId: null };
let sprintState = { mins: 5, secsLeft: 300, running: false, timerId: null };
let askCtx = { book: null, contextText: '', messages: [], busy: false };
let pendingPlaylistItem = null, activePlaylistQueue = [], activePlaylistIdx = 0, activePlaylistName = '', tourSlideIdx = 0, activeRec = null;
let tracksFilterState = { q: '', domain: 'all', mastery: 'all', duration: 'all', startedOnly: false, sort: 'rec', limit: 20 };
let activeRoadmapTrackId = '', activeExpandedTrackId = '';
let exportPrefsState = { paletteId: 'linen_navy', pdfStyle: 'classic', palFilter: 'all', qr: true, scope: 'discover' };
let reducedFx = false, highContrast = false, eqStyle = 'halo', dwellMode = 'balanced';
let lfFlipped = false, lastLfSentIdx = -1, returnScrollY = null, returnPillTimer = null, lastScbLabel = '';
let sprintRotateOffset = 0, kcFilter = 'all', wakeLockSentinel = null, activeUndoFn = null, vizRafId = null, vizPhase = 0;
let digestSlideIdx = 0, rsvpWords = [], rsvpIdx = 0, rsvpTimer = null, rsvpRunning = false, sbIdx = 0, sbTimer = null, sbPlaying = false, pendingRestoreData = null;

// --- Audio & Sync State ---
const ttsAudio = new Audio(), audioCache = new Map();
let audioDecodeCtx = null, ttsState = 'idle', ttsEngine = 'none', ttsMode = 'none', ttsSumScope = 'genre', ttsSummaryIdx = -1, ttsDebateIdx = -1, ttsCouncilIdx = -1;
let lastAudioCtx = { mode: 'none', scope: 'discover', idx: 0 };
let activeSpeechId = 0, syncRafId = null, activeHostEl = null, activeTokens = [], activeSentences = [], activeVerbatim = '', activeCacheKey = '', lastActiveWordIdx = -1, userScrollPausedUntil = 0, isScrubbingAudio = false;
let currentSpeed = 1, sleepMode = 'off', sleepEndTs = 0, sleepTimerId = null, sleepTickId = null;
const ambientState = { ctx: null, layers: { 1: { nodes: [], gain: null, mode: 'off', vol: 0.35 }, 2: { nodes: [], gain: null, mode: 'off', vol: 0.25 } } };
const exportCtx = { open: false, running: false, cancelled: false, runId: 0, title: '', fileBase: 'mindlib_audio', items: [], currentIndex: 0, collectedPcm: [], chapterCues: [] };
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
  if (anchorEl && anchorEl.getBoundingClientRect) {
    const r = anchorEl.getBoundingClientRect();
    if (r.width > 0) { x = r.left + r.width / 2; y = Math.max(40, r.top); }
  }
  const pop = document.createElement('div');
  pop.className = 'xp-float-pop'; pop.textContent = text;
  pop.style.left = `${Math.round(x)}px`; pop.style.top = `${Math.round(y)}px`;
  document.body.appendChild(pop);
  setTimeout(() => pop.remove(), 820);
}
function triggerCelebration(targetEl, toastMsg) {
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

// --- Storage Helpers (IndexedDB-backed via store.js) ---
const getProfile = () => {
  const s = safeParse(safeGet('mindlib_profile'), null);
  if (s && typeof s === 'object') { s.saved = Array.isArray(s.saved) ? s.saved : []; s.viewed = Array.isArray(s.viewed) ? s.viewed : []; s.history = Array.isArray(s.history) ? s.history : []; return s; }
  return { name: 'Reader', saved: [], viewed: [], history: [] };
};
const saveProfile = (p) => { safeSet('mindlib_profile', JSON.stringify(p)); updateElevateStatsUI(); };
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
const getCustomConstellationNodes = () => { const a = safeParse(safeGet('mindlib_con_custom'), []); return Array.isArray(a) ? a : []; };
const saveCustomConstellationNodes = (a) => safeSet('mindlib_con_custom', JSON.stringify(a.slice(0, 12)));
const getReadMarksMap = () => { const o = safeParse(safeGet('mindlib_read_marks'), {}); return (o && typeof o === 'object') ? o : {}; };
const getBookReadMarks = (b) => (b && b.title && Array.isArray(getReadMarksMap()[bookNoteKey(b)])) ? getReadMarksMap()[bookNoteKey(b)] : [];
const markSectionRead = (b, idx) => { if (!b || !b.title || isNaN(idx)) return; const m = getReadMarksMap(), k = bookNoteKey(b), a = Array.isArray(m[k]) ? m[k] : []; if (!a.includes(idx)) { a.push(idx); m[k] = a; safeSet('mindlib_read_marks', JSON.stringify(m)); } };
const getConfidenceMap = () => { const o = safeParse(safeGet('mindlib_conf_map'), {}); return (o && typeof o === 'object') ? o : {}; };
const getChapterConfidence = (b, idx) => (b && b.title && getConfidenceMap()[bookNoteKey(b)] && getConfidenceMap()[bookNoteKey(b)][idx]) || '';
const summaryStorageKey = (b) => `mindlib_sum_${slugKey((b && (b.key || (`${b.title}|${b.author || ''}`))) || 'unknown')}`;
const hasCachedSummary = (b) => { const s = safeParse(safeGet(summaryStorageKey(b)), null); return Boolean(s && s.overview); };
const getSummaryCache = (b) => safeParse(safeGet(summaryStorageKey(b)), null);
const getSummaryCacheAsync = async (b) => { const k = summaryStorageKey(b), r = await idbGet('summaries', k); return (r && r.data && r.data.overview) ? r.data : getSummaryCache(b); };
const saveSummaryCache = (b, d) => { const k = summaryStorageKey(b); d.updatedAt = Date.now(); idbPut('summaries', { id: k, data: d, updatedAt: d.updatedAt }); safeSet(k, JSON.stringify(d)); };
const clearSummaryCache = (b) => { const k = summaryStorageKey(b); safeRemove(k); idbDelete('summaries', k); };
const cheatStorageKey = (b) => `mindlib_cheat_${slugKey((b && (b.key || (`${b.title}|${b.author || ''}`))) || 'unknown')}`;
const hasCachedCheat = (b) => Boolean(safeParse(safeGet(cheatStorageKey(b)), null));
const getCheatCacheAsync = async (b) => { const k = cheatStorageKey(b), r = await idbGet('cheatsheets', k); return (r && r.data && r.data.thesis) ? r.data : safeParse(safeGet(k), null); };
const saveCheatCache = (b, d) => { const k = cheatStorageKey(b); idbPut('cheatsheets', { id: k, data: d, updatedAt: Date.now() }); safeSet(k, JSON.stringify(d)); };
const casesStorageKey = (b) => `mindlib_cases_${slugKey((b && (b.key || (`${b.title}|${b.author || ''}`))) || 'unknown')}`;
const hasCachedCases = (b) => { const c = safeParse(safeGet(casesStorageKey(b)), null); return Boolean(Array.isArray(c) && c.length); };
const getCasesCacheAsync = async (b) => { const k = casesStorageKey(b), r = await idbGet('cases', k); return (r && Array.isArray(r.data) && r.data.length) ? r.data : safeParse(safeGet(k), null); };
const saveCasesCache = (b, a) => { const k = casesStorageKey(b); idbPut('cases', { id: k, data: a, updatedAt: Date.now() }); safeSet(k, JSON.stringify(a)); };
const mindmapStorageKey = (b) => `mindlib_mm_${slugKey((b && (b.key || (`${b.title}|${b.author || ''}`))) || 'unknown')}`;
const hasCachedMindmap = (b) => { const c = safeParse(safeGet(mindmapStorageKey(b)), null); return Boolean(c && Array.isArray(c.branches) && c.branches.length); };
const getMindmapCacheAsync = async (b) => { const k = mindmapStorageKey(b), r = await idbGet('cheatsheets', k); return (r && r.data && Array.isArray(r.data.branches)) ? r.data : safeParse(safeGet(k), null); };
const saveMindmapCache = (b, d) => { const k = mindmapStorageKey(b); idbPut('cheatsheets', { id: k, data: d, updatedAt: Date.now() }); safeSet(k, JSON.stringify(d)); };
const genreCacheKey = (gid, sort) => `mindlib_gc_${gid}_${sort}`;
const getGenreCache = (gid, sort) => safeParse(safeGet(genreCacheKey(gid, sort)), null);
const saveGenreCache = (gid, sort, o) => safeSet(genreCacheKey(gid, sort), JSON.stringify(o));
const clearGenreCache = (gid, sort) => safeRemove(genreCacheKey(gid, sort));

function getReadingStats() {
  let r = safeParse(safeGet('mindlib_stats'), null);
  if (!r || typeof r !== 'object') r = { goal: 5, xp: 0, freezes: 0, lastFreezeAwardStreak: 0, lastActiveDate: '', frozenDays: [], days: {}, categories: {}, seenToday: { date: localDateKey(), keys: [] }, ritual: { date: localDateKey(), recall: false, learn: false, commit: false, bonus: false }, reviewsDone: 0, debatesDone: 0, expsDone: 0, drillBest: 0, sprintsDone: 0, pdfBorder: 'classic' };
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
  saveSrsList(list); const s = getReadingStats(); s.reviewsDone++; saveReadingStats(s);
  markRitualStep('recall'); awardXp(ok ? 15 : 8, `Next in ${days}d`);
}
function addHighlight(bt, sec, sn) {
  const c = cleanDisplayText(sn || ''); if (!c || c.length < 4) { showToast('Select text first'); return false; }
  const norm = c.toLowerCase().replace(/[^a-z0-9]/g, ''), list = getHighlights();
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
function addPrinciple(text, sourceBook) {
  const c = cleanDisplayText(text || ''); if (!c || c.length < 4) return false;
  const list = getPrinciples(); if (list.some((p) => p.text.toLowerCase() === c.toLowerCase())) { showToast('Already in Principles'); return false; }
  list.unshift({ id: `pr_${Date.now()}`, text: c.slice(0, 260), book: sourceBook || 'Personal', date: new Date().toLocaleDateString() });
  savePrinciples(list); awardXp(10, 'Added to Principles (+10 XP)'); return true;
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

// --- UI Prefs & Switches ---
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
  if ($('discSketchbookGrid')) {
    $('discSketchbookGrid').setAttribute('data-skanim', uiPrefs.sketchAnim);
    $('discSketchbookGrid').setAttribute('data-paper', uiPrefs.sketchPaper);
  }
  document.querySelectorAll('#skAnimBar .sk-anim-chip').forEach((ch) => ch.classList.toggle('active', ch.getAttribute('data-skanim') === uiPrefs.sketchAnim));
  document.querySelectorAll('#skPaperBar .sk-paper-chip').forEach((ch) => ch.classList.toggle('active', ch.getAttribute('data-paper') === uiPrefs.sketchPaper));
  document.querySelectorAll('.js-eqtone-btn').forEach((ch) => ch.classList.toggle('active', ch.getAttribute('data-eqtone') === uiPrefs.voiceToneEq));
  renderGoalShelves();
  syncTrackViewModeUI();
}

// --- Smart Links Scanner ---
function applySmartLinksToContainer(rootEl) {
  if (!rootEl || !SMART_LINK_TERMS.length) return;
  const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, null, false);
  const textNodes = [];
  let node;
  while ((node = walker.nextNode())) {
    if (!node.nodeValue || node.nodeValue.trim().length < 4) continue;
    const p = node.parentNode;
    if (!p || p.closest('button, a, .smart-link, script, style')) continue;
    textNodes.push(node);
  }
  const used = new Set();
  const pattern = new RegExp(`\\b(${SMART_LINK_TERMS.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`, 'gi');
  textNodes.forEach((tn) => {
    const val = tn.nodeValue; pattern.lastIndex = 0;
    const m = pattern.exec(val); if (!m) return;
    const matched = m[0], key = matched.toLowerCase(); if (used.has(key)) return;
    used.add(key);
    const span = document.createElement('span');
    span.className = 'smart-link'; span.setAttribute('data-slink', key);
    span.setAttribute('title', `Search across books for "${matched}"`);
    span.textContent = matched;
    const frag = document.createDocumentFragment();
    if (m.index > 0) frag.appendChild(document.createTextNode(val.slice(0, m.index)));
    frag.appendChild(span);
    const after = val.slice(m.index + matched.length);
    if (after) frag.appendChild(document.createTextNode(after));
    if (tn.parentNode) tn.parentNode.replaceChild(frag, tn);
  });
}

// --- Covers & Themes ---
function wrapSvgTitleLines(title, maxChars) {
  const words = cleanDisplayText(title || 'MindLib').split(/\s+/).filter(Boolean), lines = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > maxChars && cur) { lines.push(cur.trim()); cur = w; if (lines.length >= 3) break; }
    else cur = (cur + ' ' + w).trim();
  }
  if (cur && lines.length < 3) lines.push(cur.trim());
  return lines.length ? lines : ['MindLib'];
}
function buildProceduralCoverSvg(title, author, accentHex, genreId, badgeLabel) {
  const h = hashStr(`${title || ''}|${author || ''}`);
  if (!uiPrefs || uiPrefs.editorialCovers) {
    const pal = EDITORIAL_COVER_PALETTES[h % EDITORIAL_COVER_PALETTES.length];
    const lines = wrapSvgTitleLines(title, 12);
    const titleSvg = lines.map((ln, li) => `<text x="12" y="${(badgeLabel ? 35 : 26) + li * 13}" fill="${pal.ink}" font-size="${lines.length > 2 ? 10.5 : 11.8}" font-weight="800" font-family="Outfit,sans-serif">${escapeXml(ln.slice(0, 16))}</text>`).join('');
    const kicker = badgeLabel ? `<text x="12" y="18" fill="${pal.accent}" font-size="6.2" font-weight="800" letter-spacing="0.9">◆ ${escapeXml(badgeLabel.toUpperCase())}</text>` : '';
    return `<svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="140" fill="${pal.bg}"/>${kicker}${titleSvg}<circle cx="50" cy="104" r="22" fill="${pal.accent}" opacity="0.9"/><rect x="0" y="0" width="5" height="140" fill="rgba(255,255,255,0.2)"/></svg>`;
  }
  const acc = accentHex || getThemeObj(currentThemeId).accent || '#38bdf8';
  return `<svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg"><rect width="100" height="140" fill="#101827"/><circle cx="50" cy="70" r="28" fill="${acc}" fill-opacity="0.28" stroke="${acc}" stroke-width="2"/><rect x="6" y="6" width="88" height="128" rx="5" fill="none" stroke="rgba(255,255,255,0.16)"/></svg>`;
}
function applyBookBleed(accentHex) {
  const rgb = hexToRgb(accentHex || getThemeObj(currentThemeId).accent || '#38bdf8');
  const isLight = ['daylight', 'parchment', 'matcha', 'eink'].includes(currentThemeId);
  document.documentElement.style.setProperty('--book-bleed', `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${isLight ? '0.10' : '0.22'})`);
}
function setPinProgress(pct) {
  const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
  const offset = (PIN_RING_PERIM * (1 - clamped / 100)).toFixed(1);
  ['discPinRing', 'sumPinRing', 'folioRingRect'].forEach((id) => { if ($(id)) $(id).setAttribute('stroke-dashoffset', offset); });
  ['discPinBackPct', 'sumPinBackPct', 'folioBackPct'].forEach((id) => { if ($(id)) $(id).textContent = `${Math.round(clamped)}%`; });
  document.documentElement.style.setProperty('--read-pct', (clamped / 100).toFixed(3));
}
function syncListenFocusCover(book, accentHex) {
  const lfEl = $('lfCoverSvg'), bgEl = $('lfBgBackdrop');
  const b = book || currentBook || { title: ($('miniPlayerTitle') && $('miniPlayerTitle').textContent) || 'MindLib', author: '' };
  const acc = accentHex || (b.genreId ? getGenreById(b.genreId).accent : getThemeObj(currentThemeId).accent);
  const svg = buildProceduralCoverSvg(b.title, b.author, acc, b.genreId);
  if (bgEl) bgEl.innerHTML = svg;
  if (!lfEl) return;
  if (lfFlipped) {
    const sh = getBookShelfEntry(b);
    lfEl.innerHTML = `<div style="width:100%;height:100%;background:var(--surface-hi);color:var(--text);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:10px;text-align:center;"><div style="font-size:0.6rem;color:var(--muted);text-transform:uppercase;">Book Stats</div><div style="font-size:1.25rem;font-weight:800;color:var(--accent);">${Math.round((parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--read-pct')) || 0) * 100)}%</div><div style="font-size:0.75rem;color:#fbbf24;">${sh.rating ? '★'.repeat(sh.rating) : 'No Stars'}</div><div style="font-size:0.6rem;color:var(--muted);">Tap to flip</div></div>`;
  } else lfEl.innerHTML = svg;
}
function syncPinnedCoverUI(book, depthMode, accentHex) {
  if (!book || !book.title) return;
  const acc = accentHex || (book.genreId ? getGenreById(book.genreId).accent : getThemeObj(currentThemeId).accent);
  const svg = buildProceduralCoverSvg(book.title, book.author, acc, book.genreId);
  applyBookBleed(acc);
  const gid = book.genreId || '';
  document.body.setAttribute('data-papertex', ['finance', 'investing', 'mathematics', 'economics', 'technology'].includes(gid) ? 'grid' : (['productivity', 'career', 'education'].includes(gid) ? 'ruled' : 'dot'));
  const shelf = getBookShelfEntry(book), rateText = shelf.rating ? '★'.repeat(shelf.rating) : 'Unrated';
  if ($('discPinCoverSvg')) $('discPinCoverSvg').innerHTML = svg;
  if ($('discPinBackRate')) $('discPinBackRate').textContent = rateText;
  if ($('summaryHeroCover')) $('summaryHeroCover').innerHTML = svg;
  if ($('scbCoverSvgSlot')) $('scbCoverSvgSlot').innerHTML = svg;
  if ($('folioCoverSvg')) $('folioCoverSvg').innerHTML = svg;
  if ($('folioBookTitle')) $('folioBookTitle').textContent = book.title;
  syncListenFocusCover(book, acc);
}
function applyTheme(themeId, silent) {
  let obj = getThemeObj(themeId);
  const st = getReadingStats();
  if (obj.unlockXp > 0 && st.xp < obj.unlockXp && !silent) { showToast(`Earn ${obj.unlockXp} XP to unlock ${obj.name}`); return; }
  if (obj.unlockXp > 0 && st.xp < obj.unlockXp && silent) obj = THEMES[0];
  currentThemeId = obj.id; document.documentElement.setAttribute('data-theme', obj.id); safeSet('mindlib_theme', obj.id);
  const metaEl = document.querySelector('meta[name="theme-color"]'); if (metaEl) metaEl.setAttribute('content', obj.meta);
  if ($('activeThemeLabel')) $('activeThemeLabel').textContent = obj.name;
  document.querySelectorAll('#themePickerGrid .theme-swatch-card').forEach((b) => b.classList.toggle('active', b.getAttribute('data-theme-id') === obj.id));
  if (activeMainTab === 'genres') applyGenreTheme(currentGenre);
  else { const r = document.documentElement.style; r.removeProperty('--accent'); r.removeProperty('--accent-dark'); r.removeProperty('--glow'); }
  if (!silent) showToast(`Theme: ${obj.name}`);
}
function renderThemePicker() {
  const grid = $('themePickerGrid'); if (!grid) return;
  const xp = getReadingStats().xp;
  grid.innerHTML = THEMES.map((t) => {
    const locked = t.unlockXp > 0 && xp < t.unlockXp;
    return `<button type="button" class="theme-swatch-card${t.id === currentThemeId ? ' active' : ''}${locked ? ' locked' : ''}" data-theme-id="${t.id}"><div class="theme-mini-card" style="background:${t.surface};border-color:${t.accent};"><div class="tmc-bar" style="background:${t.accent};"></div><div class="tmc-lines"><div class="tmc-line" style="background:${t.text};width:82%;"></div><div class="tmc-line" style="background:${t.text};width:56%;"></div></div><div class="tmc-btn" style="background:${t.accent};"></div></div><div><div class="theme-name">${locked ? '🔒 ' : ''}${escapeHtml(t.name)}</div><div class="theme-sub">${escapeHtml(locked ? `${t.unlockXp} XP` : t.sub)}</div></div></button>`;
  }).join('');
}
function renderExportPaletteGrids() {
  const cur = exportPrefsState.paletteId, flt = exportPrefsState.palFilter || 'all';
  const rows = EXPORT_PALETTES.filter((p) => flt === 'all' || (flt === 'dark' ? p.isDark : !p.isDark));
  const html = rows.map((p) => `<button type="button" class="pal-swatch${p.id === cur ? ' active' : ''}" data-palid="${p.id}"><div class="pal-bars"><span style="background:${p.bg};"></span><span style="background:${p.accent};"></span><span style="background:${p.ink};"></span></div><div class="pal-meta"><span class="pal-name">${escapeHtml(p.name)}</span><span class="pal-mode">${p.isDark ? 'DARK' : 'LIGHT'}</span></div></button>`).join('');
  ['profilePaletteGrid', 'hubPaletteGrid'].forEach((id) => { if ($(id)) $(id).innerHTML = html; });
  if ($('carPaletteSelect')) {
    $('carPaletteSelect').innerHTML = EXPORT_PALETTES.map((p) => `<option value="${p.id}">${escapeHtml(p.name)} (${p.isDark ? 'Dark' : 'Light'})</option>`).join('');
    $('carPaletteSelect').value = cur;
  }
}
function setExportPalette(palId) {
  if (!EXPORT_PALETTES.some((p) => p.id === palId)) return;
  exportPrefsState.paletteId = palId; safeSet('mindlib_exp_palette', palId);
  renderExportPaletteGrids();
  showToast(`Palette: ${getExportPalette().name}`);
}
function applyMoodTheme(mood) { if (!MOODS[mood]) return; currentMood = mood; document.querySelectorAll('#moodGrid .mood-card').forEach((c) => c.classList.toggle('active', c.getAttribute('data-mood') === mood)); }
function applyGenreTheme(genre) {
  if (!genre) return; currentGenre = genre;
  if ($('genreActiveSwatch')) $('genreActiveSwatch').style.background = genre.accent;
  if ($('genreActiveName')) { $('genreActiveName').textContent = genre.name; $('genreActiveName').style.color = genre.accent; }
  if (activeMainTab === 'genres') { const r = document.documentElement.style; r.setProperty('--accent', genre.accent); r.setProperty('--accent-dark', genre.dark); r.setProperty('--glow', genre.glow); }
}
function renderOriginBanner() {
  const banner = $('originAlert'); if (!banner) return;
  const blocked = hasProxyConfigured() && !safeGet('gemini_api_key') && !isProxyOriginAllowed();
  banner.style.display = blocked ? 'flex' : 'none';
  if (blocked) {
    banner.innerHTML = `<span><strong>Origin Notice:</strong> Proxy accepts <code>${escapeHtml(ALLOWED_PROXY_ORIGIN)}</code>. Add a personal Gemini key to run locally.</span><button type="button" id="originFixBtn">Add Key</button>`;
    if ($('originFixBtn')) $('originFixBtn').onclick = openSettings;
  }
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
function saveWriterPrefs(p) { safeSet('mindlib_writer_prefs', JSON.stringify(p)); syncWriterPrefsUI(); }
function syncWriterPrefsUI() {
  const wp = getWriterPrefs(), vOpts = WRITING_VOICES.map((v) => `<option value="${v.id}">${escapeHtml(v.label)}</option>`).join('');
  ['discWriteVoiceSelect', 'profileWriteVoiceSelect'].forEach((id) => { if ($(id)) { $(id).innerHTML = vOpts; $(id).value = wp.voice; } });
  if ($('snapRoleSelect')) { $('snapRoleSelect').innerHTML = LIFE_ROLES.map((r) => `<option value="${r.id}">${escapeHtml(r.label)}</option>`).join(''); $('snapRoleSelect').value = wp.role; }
}
function buildWriterSystemDirective(includeBridge) {
  const wp = getWriterPrefs(), vObj = WRITING_VOICES.find((v) => v.id === wp.voice) || WRITING_VOICES[0];
  return `VOICE: ${vObj.directive}\n4-BEAT MIRROR-FIRST (plain text, NO markdown ** or #):\n1) Line 1 starts with "MIRROR: ".\n2) Hidden mechanism + 1 concrete anchor.\n3) Line starting with "GOLDEN LINE: " (<15 words).\n4) Bullet "• MOVE: " (10-second shift).${includeBridge ? '\nEnd with 1 short curiosity bridge.' : ''}`;
}
function getVoicePrefs() { const s = safeParse(safeGet('mindlib_voice_prefs'), null); return (s && s.gender) ? s : { gender: 'male', maleVoice: 'Orus', femaleVoice: 'Kore' }; }
const getSelectedVoiceId = () => { const p = getVoicePrefs(); return p.gender === 'female' ? p.femaleVoice : p.maleVoice; };
const getAnimStyle = () => safeGet('mindlib_anim_style') || 'glow';
const getAutoPlay = () => { const v = safeGet('mindlib_autoplay'); return v === null ? true : v === '1'; };
function syncVoiceUI() {
  const p = getVoicePrefs(), list = VOICE_OPTIONS[p.gender] || VOICE_OPTIONS.male;
  document.querySelectorAll('.js-gender-male').forEach((b) => b.classList.toggle('active', p.gender === 'male'));
  document.querySelectorAll('.js-gender-female').forEach((b) => b.classList.toggle('active', p.gender === 'female'));
  document.querySelectorAll('.js-voice-select').forEach((sel) => { sel.innerHTML = list.map((v) => `<option value="${v.id}">${escapeHtml(v.label)}</option>`).join(''); sel.value = getSelectedVoiceId(); });
  document.querySelectorAll('.js-anim-btn').forEach((b) => b.classList.toggle('active', b.getAttribute('data-anim') === getAnimStyle()));
  document.querySelectorAll('.eq-style-chip').forEach((b) => b.classList.toggle('active', b.getAttribute('data-eq') === eqStyle));
  document.querySelectorAll('.js-autoplay-btn').forEach((b) => { const on = getAutoPlay(); b.classList.toggle('active', on); b.textContent = on ? 'Auto: ON' : 'Auto: OFF'; });
}
function showLoader(msg) { $('loaderText').textContent = msg; $('loader').style.display = 'block'; $('skelLabel').textContent = msg; $('deckSkeleton').classList.add('show'); }
function hideLoader() { $('loader').style.display = 'none'; $('deckSkeleton').classList.remove('show'); }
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

// --- Navigation & Views ---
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
const openLabTool = (sub) => { haptic(10); activeLabTab = sub || 'reviews'; labInHub = false; syncLabHubUI(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
const backToLabHub = () => { haptic(10); labInHub = true; syncLabHubUI(); window.scrollTo({ top: 0, behavior: 'smooth' }); };

// --- Audio Playback, Visualizer & Expanded Player Controls ---
function buildPlainVerbatim(title, content) {
  const tClean = cleanDisplayText(title || '');
  const lines = String(content || '').replace(/([^\n])\s*([•▪▸])\s+/g, '$1\n$2 ').split(/\n+/).map((s) => cleanDisplayText(s.replace(/^(?:[•▪▸]|[-–—])\s+/, ''))).filter(Boolean);
  return `${tClean ? `${tClean}.\n\n` : ''}${lines.join('.\n')}`.trim();
}
function buildTokenizedBlock(titleText, contentText, keyPrefix) {
  const tokens = []; let verbatim = '', titleHtml = '', bodyHtml = '';
  cleanDisplayText(titleText || '').split(/\s+/).filter(Boolean).forEach((w, i, a) => {
    const idx = tokens.length; tokens.push({ idx, word: w, el: null, isSentEnd: i === a.length - 1 });
    verbatim += w + (i < a.length - 1 ? ' ' : '.\n\n');
    titleHtml += `<span class="tts-word" data-widx="${idx}" data-tok="${keyPrefix}">${escapeHtml(w)}</span> `;
  });
  String(contentText || '').replace(/([^\n])\s*([•▪▸])\s+/g, '$1\n$2 ').split(/\n+/).map((s) => s.trim()).filter(Boolean).forEach((ln) => {
    const stripped = cleanDisplayText(ln.replace(/^(?:[•▪▸]|[-–—])\s+/, '')); if (!stripped) return;
    const isGolden = /^(?:golden line|rule)\s*:/i.test(stripped);
    let lineHtml = '';
    stripped.split(/\s+/).filter(Boolean).forEach((w, wi, wa) => {
      const idx = tokens.length; tokens.push({ idx, word: w, el: null, isSentEnd: /[.!?]+$/.test(w) || wi === wa.length - 1 });
      verbatim += w + (wi < wa.length - 1 ? ' ' : '.\n');
      lineHtml += `<span class="tts-word" data-widx="${idx}" data-tok="${keyPrefix}">${escapeHtml(w)}</span> `;
    });
    bodyHtml += isGolden
      ? `<div class="tts-para golden-callout"><span>${lineHtml}</span><button type="button" class="golden-copy-btn" data-gcopy="${escapeAttr(stripped.replace(/^(?:golden line|rule)\s*:\s*/i, ''))}">Copy</button></div>`
      : `<p class="tts-para">${lineHtml}</p>`;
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
    vizPhase += 0.065;
    const acc = getThemeObj(currentThemeId).accent || '#38bdf8';
    const mpC = $('mpVizCanvas');
    if (mpC) {
      const ctx = mpC.getContext('2d'); ctx.clearRect(0, 0, mpC.width, mpC.height); ctx.fillStyle = acc;
      for (let i = 0; i < 32; i++) {
        const w = Math.abs(Math.sin(vizPhase * 2 + i * 0.45));
        const bh = Math.max(3, w * (ttsState === 'playing' ? mpC.height - 6 : 6));
        ctx.fillRect(i * (mpC.width / 32) + 2, (mpC.height - bh) / 2, (mpC.width / 32) - 5, bh);
      }
    }
    const lfC = $('lfVizCanvas');
    if (lfC && $('listenFocusOverlay').classList.contains('show')) {
      const ctx = lfC.getContext('2d'), cx = lfC.width / 2, cy = lfC.height / 2;
      ctx.clearRect(0, 0, lfC.width, lfC.height); ctx.strokeStyle = acc; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (let i = 0; i < 36; i++) {
        const ang = (Math.PI * 2 * i) / 36 + vizPhase * 0.14;
        const mag = ttsState === 'playing' ? (12 + Math.abs(Math.sin(vizPhase * 2.4 + i * 0.5)) * 34) : 6;
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(ang) * 144, cy + Math.sin(ang) * 144);
        ctx.lineTo(cx + Math.cos(ang) * (144 + mag), cy + Math.sin(ang) * (144 + mag)); ctx.stroke();
      }
    }
    vizRafId = requestAnimationFrame(frame);
  };
  vizRafId = requestAnimationFrame(frame);
}
function stopAudio(keepMode) {
  activeSpeechId++; if (syncRafId) { cancelAnimationFrame(syncRafId); syncRafId = null; }
  ttsEngine = 'none';
  try { ttsAudio.pause(); ttsAudio.currentTime = 0; ttsAudio.volume = 1; } catch {}
  if ('speechSynthesis' in window) { try { window.speechSynthesis.cancel(); } catch {} }
  ttsState = 'idle';
  if (!keepMode) { ttsMode = 'none'; ttsSummaryIdx = -1; ttsDebateIdx = -1; ttsCouncilIdx = -1; updateMiniPlayer(false); releaseWakeLock(); }
  syncListenFocusMeta();
}
function findNextPlayableSummaryIdx(scope, fromIdx) {
  const items = getSumState(scope).items || [];
  for (let i = fromIdx; i < items.length; i++) if (items[i] && items[i].content && items[i].content.trim()) return i;
  return -1;
}
async function playItemWithTTS(cacheKey, verbatim, toneStyle, voiceOverride) {
  activeCacheKey = cacheKey; activeVerbatim = verbatim;
  const speechId = ++activeSpeechId, voiceName = voiceOverride || getSelectedVoiceId();
  ttsState = 'loading'; syncListenFocusMeta(); startVizLoop();
  let cached = audioCache.get(cacheKey);
  if (!cached) { const r = await idbGet('audio', cacheKey); if (r && r.blob) { cached = { url: URL.createObjectURL(r.blob), wavBlob: r.blob }; audioCache.set(cacheKey, cached); } }
  if (speechId !== activeSpeechId) return;
  const playUrl = async (url) => {
    ttsEngine = 'gemini'; ttsAudio.src = url; ttsAudio.playbackRate = currentSpeed;
    applyVoiceToneEq(ttsAudio, uiPrefs && uiPrefs.voiceToneEq, audioDecodeCtx);
    ttsAudio.onended = () => { if (speechId === activeSpeechId) stopAudio(false); };
    ttsState = 'playing'; requestWakeLock(); syncListenFocusMeta();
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
  const c = currentCards[activeCardIndex]; ttsMode = 'discover';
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

// --- Discover, Genres & Virtual Lists ---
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
  if (box) {
    box.innerHTML = !p.history.length ? '<div class="empty-state"><div class="empty-state-title">No books in progress</div></div>'
      : p.history.slice(0, 4).map((h, i) => `<div class="cont-row" data-cont-idx="${i}" data-cont-depth="${h.lastDepth || 'spark'}"><div class="proc-cover" style="width:36px;height:50px;">${buildProceduralCoverSvg(h.title, h.author, getThemeObj(currentThemeId).accent, h.genreId)}</div><div class="cont-info"><div class="cont-name">${escapeHtml(h.title)}</div><div class="cont-author">${escapeHtml(h.author || 'Unknown')}</div></div></div>`).join('');
  }
  renderActiveExperimentsStrip(); updateDueCountsUI();
}
function renderGenreGrid(q) {
  const term = String(q || '').trim().toLowerCase();
  if (!$('genreGrid')) return;
  $('genreGrid').innerHTML = GENRES.filter((g) => !term || g.name.toLowerCase().includes(term) || g.sub.toLowerCase().includes(term))
    .map((g) => `<button type="button" class="genre-tile${g.id === currentGenre.id ? ' active' : ''}" data-gid="${g.id}" style="--g-accent:${g.accent};"><div class="genre-tile-head"><span class="genre-dot"></span><span class="genre-tile-name">${escapeHtml(g.name)}</span></div><div class="genre-tile-sub">${escapeHtml(g.sub)}</div></button>`).join('');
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
function renderTracksLab() {
  const box = $('tracksList'), prog = getTrackProgress(), q = String(($('trackSearchInput') && $('trackSearchInput').value) || '').trim().toLowerCase();
  const filtered = GUIDED_TRACKS.filter((tr) => !q || tr.title.toLowerCase().includes(q) || tr.domainLabel.toLowerCase().includes(q));
  if ($('tracksCountLabel')) $('tracksCountLabel').textContent = `Showing ${filtered.length} tracks`;
  renderVirtualList(box, filtered, (tr) => {
    const done = Array.isArray(prog[tr.id]) ? prog[tr.id].length : 0;
    return `<div class="track-card" style="border-top:3px solid ${tr.accent};"><strong>${escapeHtml(tr.title)}</strong><div class="track-badges"><span class="track-badge mastery">${escapeHtml(tr.mastery)}</span><span class="track-badge">${tr.daysCount} days</span><span class="cached-pill">${done}/${tr.daysCount}</span></div></div>`;
  }, { rowHeight: 112, chunkSize: 16 });
}
function syncTrackViewModeUI() {
  const rm = Boolean(uiPrefs && uiPrefs.roadmapTracks);
  if ($('tracksListControls')) $('tracksListControls').style.display = rm ? 'none' : 'block';
  if ($('tracksList')) $('tracksList').style.display = rm ? 'none' : 'block';
  if ($('gpRoadmapWrap')) $('gpRoadmapWrap').style.display = rm ? 'block' : 'none';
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
async function renderKcSearchResults() {
  const box = $('kcSearchResults'); if (!box) return;
  const q = String(($('kcSearchInput') && $('kcSearchInput').value) || '').trim().toLowerCase();
  const hits = [];
  getHighlights().forEach((h) => { if (!q || (`${h.book} ${h.text}`).toLowerCase().includes(q)) hits.push({ type: 'Quote', book: h.book, text: `"${h.text}"` }); });
  getProfile().saved.forEach((s) => { if (!q || (`${s.book} ${s.tag} ${s.body}`).toLowerCase().includes(q)) hits.push({ type: 'Saved', book: s.book, text: `${s.tag} — ${s.body.slice(0, 160)}` }); });
  box.innerHTML = hits.length ? hits.slice(0, 20).map((h) => `<div class="kc-result-card"><div class="kc-result-type">${escapeHtml(h.type)} • ${escapeHtml(h.book)}</div><div class="kc-result-text">${escapeHtml(h.text)}</div></div>`).join('') : '<div class="empty-state"><div class="empty-state-title">No matches found</div></div>';
}
function renderKnowledgeCentre() { renderMentalModelWiki(); renderKcSearchResults(); }
function renderLabExperiments() {
  const box = $('labExpList'); if (!box) return;
  const list = getExperiments();
  box.innerHTML = list.length ? list.map((it) => `<div style="background:var(--surface-inset);border:1px solid var(--border-strong);border-radius:13px;padding:11px;margin-bottom:8px;"><div class="exp-row" style="border:none;padding:0;"><button type="button" class="exp-check${it.done ? ' done' : ''}" data-exptoggle="${escapeAttr(it.id)}">${it.done ? '✓' : ''}</button><div class="exp-text${it.done ? ' done' : ''}"><div>${escapeHtml(it.text)}</div><div class="exp-meta">${escapeHtml(it.book)} • ${escapeHtml(it.window)}</div></div></div></div>`).join('') : '<div class="empty-state"><div class="empty-state-title">Action Lab is clear</div></div>';
}
function renderPlaylistsLab() {
  const box = $('playlistsList'); if (!box) return;
  const list = getPlaylists();
  box.innerHTML = list.length ? list.map((pl) => `<div style="background:var(--surface-inset);border:1px solid var(--border-strong);border-radius:14px;padding:12px;"><strong>${escapeHtml(pl.name)} (${pl.items.length})</strong></div>`).join('') : '<div class="empty-state"><div class="empty-state-title">No playlists yet</div></div>';
}
function renderCustomShelvesUI() {
  const box = $('customShelvesList'), names = getCustomShelves();
  if (box) box.innerHTML = names.length ? names.map((n, i) => `<span class="wave-chip accent">${escapeHtml(n)} <button type="button" data-csdel="${i}" style="background:none;border:none;color:var(--danger);font-weight:900;">×</button></span>`).join('') : '<span style="font-size:0.74rem;color:var(--muted);">No custom collections yet.</span>';
}
function refreshProfileView() {
  const p = getProfile();
  if ($('profileNameInput')) $('profileNameInput').value = p.name || 'Reader';
  renderThemePicker(); renderExportPaletteGrids(); syncWriterPrefsUI(); renderCustomShelvesUI(); updateElevateStatsUI(); renderProfileList();
}
function renderProfileList() {
  const p = getProfile(), list = $('profileList'); if (!list) return;
  if (profileTab === 'saved') list.innerHTML = p.saved.length ? p.saved.map((v) => `<div class="book-item stack-item"><div class="book-meta"><span>${escapeHtml(v.book)}</span></div><div class="book-title">${escapeHtml(v.tag)}</div><div class="book-author">${escapeHtml(v.body)}</div></div>`).join('') : '<div class="empty-state"><div class="empty-state-title">No saved cards yet</div></div>';
  else if (profileTab === 'highlights') list.innerHTML = getHighlights().length ? getHighlights().map((h) => `<div class="book-item stack-item"><div class="book-meta"><span>${escapeHtml(h.book)}</span></div><div class="golden-callout">"${escapeHtml(h.text)}"</div></div>`).join('') : '<div class="empty-state"><div class="empty-state-title">No highlights yet</div></div>';
  else list.innerHTML = p.history.length ? p.history.map((h) => `<div class="book-item"><div class="book-item-body"><div class="book-title">${escapeHtml(h.title)}</div><div class="book-author">${escapeHtml(h.author || 'Unknown')}</div></div></div>`).join('') : '<div class="empty-state"><div class="empty-state-title">No books yet</div></div>';
}
function openSettings() { if ($('settingsModal')) $('settingsModal').style.display = 'flex'; }
function closeModals() { document.querySelectorAll('.modal').forEach((m) => { m.style.display = 'none'; }); closeListenFocus(); }

// --- Discover Cards ---
function renderActiveCard() {
  const stage = $('cardStage'); if (!stage || !currentCards.length) return;
  const c = currentCards[activeCardIndex];
  const tok = buildTokenizedBlock(sanitizeCardTitle(c.title, (currentBook && currentBook.title) || 'Card'), c.content, 'd');
  activeTokens = tok.tokens; activeVerbatim = tok.verbatim;
  stage.innerHTML = `<div class="insight-card" data-anim="${getAnimStyle()}" data-eq="${eqStyle}"><div class="card-top-row"><span class="tone-pill">${escapeHtml(c.voice_style || 'clear narration')}</span><button type="button" id="cardPlayBtn" class="play-btn"><span>▶ Listen</span></button></div><div class="card-scroll-wrap"><div class="card-scroll"><div class="card-tag">${tok.titleHtml}</div><div class="card-body">${tok.bodyHtml}</div></div></div><div class="card-footer"><button type="button" id="prevCardBtn" class="nav-btn">←</button><button type="button" id="saveCardBtn" class="nav-btn accent">Save</button><button type="button" id="nextCardBtn" class="nav-btn primary">Next →</button></div></div>`;
  applySmartLinksToContainer(stage.querySelector('.card-body'));
  $('cardPlayBtn').onclick = () => { if (ttsMode === 'discover' && ttsState === 'playing') stopAudio(false); else startDiscoverAudio(); };
  $('prevCardBtn').onclick = () => { activeCardIndex = (activeCardIndex - 1 + currentCards.length) % currentCards.length; renderActiveCard(); };
  $('nextCardBtn').onclick = () => { activeCardIndex = (activeCardIndex + 1) % currentCards.length; renderActiveCard(); };
  $('saveCardBtn').onclick = () => {
    const p = getProfile(); p.saved.unshift({ book: (currentBook && currentBook.title) || 'MindLib', tag: c.title, body: c.content, mood: currentMood, date: new Date().toLocaleDateString() });
    saveProfile(p); scheduleSrsCard((currentBook && currentBook.title) || 'MindLib', c.title, c.content, currentMood); showToast('Saved + scheduled for Memory Check');
  };
}
async function openDiscoverBook(book) {
  currentBook = book; syncPinnedCoverUI(book, 'spark');
  if ($('deckBookTitle')) $('deckBookTitle').textContent = book.title;
  if ($('deckSection')) $('deckSection').style.display = 'block';
  const personalKey = safeGet('gemini_api_key') || '';
  if (!personalKey && (!hasProxyConfigured() || !isProxyOriginAllowed())) { openSettings(); return; }
  showLoader(`Distilling "${book.title}"...`);
  try {
    const res = await callGeminiStructured(personalKey, `Analyze "${book.title}" by ${book.author}.\n${buildWriterSystemDirective(true)}\nReturn EXACTLY 8 items.`, CARD_SCHEMA, true, false, showLoader);
    currentCards = res.data.map((c, i) => ({ hook_tag: cleanDisplayText(c.hook_tag || 'Insight'), title: sanitizeCardTitle(c.title, `${book.title} — ${i + 1}`), content: String(c.content || '').trim(), voice_style: c.voice_style || '' })).filter((c) => c.content);
    activeCardIndex = 0; renderActiveCard();
    const p = getProfile(); p.history = p.history.filter((h) => h.title.toLowerCase() !== book.title.toLowerCase());
    p.history.unshift({ title: book.title, author: book.author || 'Unknown', key: book.key || '', lastDepth: 'spark', date: new Date().toLocaleDateString() });
    saveProfile(p);
  } catch (e) { showToast(`Error: ${e.message}`); } finally { hideLoader(); }
}
async function loadMoodRandom10(moodKey) {
  applyMoodTheme(moodKey); discoverSearchMode = 'mood';
  const subj = MOODS[moodKey].subjects[Math.floor(Math.random() * MOODS[moodKey].subjects.length)];
  showLoader(`Finding ${MOODS[moodKey].label} books...`);
  try {
    const rows = await fetchOpenLibraryPopular(`subject:"${subj}" language:eng`, 15, 0, 'readinglog');
    lastSearchResults = shuffleArray(rows).slice(0, 10);
    if ($('resultsSection')) $('resultsSection').style.display = 'block';
    if ($('bookList')) $('bookList').innerHTML = lastSearchResults.map((b, i) => `<div class="book-item" data-bidx="${i}"><div class="proc-cover">${buildProceduralCoverSvg(b.title, b.author, MOODS[moodKey].accent)}</div><div class="book-item-body"><div class="book-title">${escapeHtml(b.title)}</div><div class="book-author">${escapeHtml(b.author)}</div></div></div>`).join('');
  } catch { showToast('Search failed — try again'); } finally { hideLoader(); }
}
async function searchAllLibraries() {
  const q = ($('topicInput') && $('topicInput').value.trim()) || '';
  if (!q) { loadMoodRandom10(currentMood); return; }
  showLoader(`Searching "${q}"...`);
  try {
    const rows = await fetchOpenLibraryPopular(`${q} language:eng`, 15, 0, 'readinglog');
    lastSearchResults = rows.slice(0, 10);
    if ($('resultsSection')) $('resultsSection').style.display = 'block';
    if ($('bookList')) $('bookList').innerHTML = lastSearchResults.map((b, i) => `<div class="book-item" data-bidx="${i}"><div class="proc-cover">${buildProceduralCoverSvg(b.title, b.author)}</div><div class="book-item-body"><div class="book-title">${escapeHtml(b.title)}</div><div class="book-author">${escapeHtml(b.author)}</div></div></div>`).join('');
  } catch { showToast('Search failed'); } finally { hideLoader(); }
}

// --- Event Wiring ---
function wireEvents() {
  document.querySelectorAll('.js-nav-btn').forEach((b) => b.addEventListener('click', () => switchMainTab(b.getAttribute('data-view'))));
  if ($('dashTabsBar')) $('dashTabsBar').addEventListener('click', (e) => { const b = e.target.closest('[data-dash]'); if (b) switchDashTab(b.getAttribute('data-dash')); });
  if ($('moodGrid')) $('moodGrid').addEventListener('click', (e) => { const c = e.target.closest('.mood-card'); if (c) loadMoodRandom10(c.getAttribute('data-mood')); });
  if ($('exploreBtn')) $('exploreBtn').onclick = searchAllLibraries;
  if ($('topicInput')) $('topicInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') searchAllLibraries(); });
  if ($('bookList')) $('bookList').addEventListener('click', (e) => { const it = e.target.closest('.book-item'); if (it) openDiscoverBook(lastSearchResults[parseInt(it.getAttribute('data-bidx'), 10)]); });
  if ($('goalShelvesWrap')) $('goalShelvesWrap').addEventListener('click', (e) => { const bk = e.target.closest('[data-gstitle]'); if (bk) openDiscoverBook({ title: bk.getAttribute('data-gstitle'), author: bk.getAttribute('data-gsauth'), genreId: bk.getAttribute('data-gsgenre') }); });
  if ($('genreTriggerBtn')) $('genreTriggerBtn').onclick = () => $('genreDropdownShell').classList.toggle('open');
  if ($('genreFilterInput')) $('genreFilterInput').oninput = () => renderGenreGrid($('genreFilterInput').value);
  if ($('genreGrid')) $('genreGrid').addEventListener('click', (e) => { const t = e.target.closest('.genre-tile'); if (t) { $('genreDropdownShell').classList.remove('open'); loadGenreInitial(getGenreById(t.getAttribute('data-gid')), currentGenreSort, false); } });
  if ($('refreshGenreBtn')) $('refreshGenreBtn').onclick = () => loadGenreInitial(currentGenre, currentGenreSort, true);
  if ($('genreBookSearch')) $('genreBookSearch').oninput = renderGenreBooks;
  if ($('trackSearchInput')) $('trackSearchInput').oninput = renderTracksLab;
  if ($('labBackToHubBtn')) $('labBackToHubBtn').onclick = backToLabHub;
  if ($('mpOpenFocusBtn')) $('mpOpenFocusBtn').onclick = openListenFocus;
  if ($('mpStopBtn')) $('mpStopBtn').onclick = () => stopAudio(false);
  if ($('voiceToneEqRow')) $('voiceToneEqRow').addEventListener('click', (e) => {
    const b = e.target.closest('.js-eqtone-btn'); if (!b) return;
    const p = getUiPrefs(); p.voiceToneEq = b.getAttribute('data-eqtone'); saveUiPrefs(p);
    applyVoiceToneEq(ttsAudio, p.voiceToneEq, audioDecodeCtx); showToast(`Voice Tone EQ: ${b.textContent.trim()}`);
  });
  document.addEventListener('click', (e) => {
    const sl = e.target.closest('.smart-link');
    if (sl) { e.stopPropagation(); switchMainTab('lab'); openLabTool('knowledge'); if ($('kcSearchInput')) $('kcSearchInput').value = sl.getAttribute('data-slink') || ''; renderKcSearchResults(); return; }
    const labOpen = e.target.closest('[data-labopen]');
    if (labOpen) { if ($('labSwitchModal')) $('labSwitchModal').style.display = 'none'; openLabTool(labOpen.getAttribute('data-labopen')); }
  });
  if ($('themePickerGrid')) $('themePickerGrid').addEventListener('click', (e) => { const b = e.target.closest('.theme-swatch-card'); if (b) applyTheme(b.getAttribute('data-theme-id'), false); });
  if ($('saveKeyBtn')) $('saveKeyBtn').onclick = () => { const v = $('apiKeyInput').value.trim(); if (v) safeSet('gemini_api_key', v); else safeRemove('gemini_api_key'); renderOriginBanner(); $('settingsModal').style.display = 'none'; showToast('API Key Saved'); };
  if ($('closeSettingsBtn')) $('closeSettingsBtn').onclick = () => { $('settingsModal').style.display = 'none'; };
  if ($('sideKeyBtn')) $('sideKeyBtn').onclick = openSettings;
  if ($('profileKeyBtn')) $('profileKeyBtn').onclick = openSettings;
  if ($('profileTabRow')) $('profileTabRow').addEventListener('click', (e) => { const b = e.target.closest('.tab-btn'); if (b) { profileTab = b.getAttribute('data-tab'); document.querySelectorAll('#profileTabRow .tab-btn').forEach((x) => x.classList.toggle('active', x === b)); renderProfileList(); } });
  if ($('exportAnkiBtn')) $('exportAnkiBtn').onclick = () => { if (downloadAnkiCsv(getProfile().saved, getHighlights())) showToast('Exported Anki CSV!'); else showToast('Nothing saved yet'); };
  if ($('exportMdBtn')) $('exportMdBtn').onclick = () => { downloadObsidianMarkdown({ principles: getPrinciples(), glossaryTerms: getSavedGlossaryTerms(), highlights: getHighlights(), savedCards: getProfile().saved }); showToast('Exported Obsidian MD!'); };
  if ($('calDownloadIcsBtn')) $('calDownloadIcsBtn').onclick = () => { downloadDailyReminderIcs($('calReminderTime') && $('calReminderTime').value); showToast('Calendar reminder (.ics) saved!'); };
  if ($('toastUndoBtn')) $('toastUndoBtn').onclick = () => { if (typeof activeUndoFn === 'function') { const fn = activeUndoFn; activeUndoFn = null; fn(); } $('toast').classList.remove('show'); };

  // Expanded Audio Player Controls (Fixed in v8.13)
  bindExpandedPlayerControls({
    onClose: closeListenFocus,
    onFlipCover: () => { haptic(12); lfFlipped = !lfFlipped; syncListenFocusCover(currentBook); },
    onClip: () => {
      const txt = activeVerbatim.slice(0, 180);
      if (txt) addHighlight((currentBook && currentBook.title) || 'Audio Clip', 'Live Clip', txt);
      else showToast('Nothing playing to clip');
    },
    onTogglePlay: () => {
      if (ttsState === 'playing' || ttsState === 'loading') {
        if (ttsMode !== 'none') {
          lastAudioCtx = { mode: ttsMode, scope: ttsSumScope, idx: ttsMode === 'summary' ? ttsSummaryIdx : (ttsMode === 'debate' ? ttsDebateIdx : (ttsMode === 'council' ? ttsCouncilIdx : (ttsMode === 'playlist' ? activePlaylistIdx : activeCardIndex))) };
        }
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
      else if (ttsMode === 'summary') { const items = getSumState(ttsSumScope).items || []; for (let i = ttsSummaryIdx - 1; i >= 0; i--) { if (items[i] && items[i].content) { startSummaryAudio(ttsSumScope, i); break; } } }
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
}

// --- Boot Sequence ---
(async function boot() {
  await hydrateAndMigrateKV();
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
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }
  const el = $('appSplashOverlay');
  if (el) setTimeout(() => el.classList.add('hide'), 650);
  window.__MINDLIB_OK = true;
})();
