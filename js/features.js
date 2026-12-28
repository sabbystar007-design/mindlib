// js/features.js — MindLib v8.13 Full Feature Parity Module
import {
  safeGet, safeSet, safeParse, idbPut, idbGet, idbGetAll, renderVirtualList
} from './store.js';
import {
  callGeminiStructured, hasProxyConfigured, isProxyOriginAllowed, sleep
} from './ai.js';
import {
  GUIDED_TRACKS, TRACK_DOMAINS, BOOK_ERAS, CLASSIC_BOOKS, GENRES,
  GENRE_COMBOS, GENRE_CONCEPTS, COUNCIL_VOICES,
  CONTRA_SCHEMA, MINDMAP_SCHEMA, CASES_SCHEMA, DRILL_SCHEMA,
  DEBATE_SCHEMA, COUNCIL_SCHEMA, PRACTICE_SCHEMA, LENS_SCHEMA,
  TEACH_SCHEMA, GLOSSARY_SCHEMA, LINEAGE_SCHEMA, COMPARE_SCHEMA,
  REALITY_SCHEMA, MASHUP_SCHEMA
} from './data.js';
import {
  cleanDisplayText, escapeXml, slugKey, triggerBlobDownload,
  getPaletteById, wrapCanvasLines, stampQrOnCanvas
} from './export.js';

export function createFeatures(ctx) {
  const {
    $, escapeHtml, escapeAttr, showToast, awardXp, markRitualStep,
    getProfile, getReadingStats, saveReadingStats, getHighlights, addHighlight,
    getPrinciples, getSavedGlossaryTerms, addGlossaryTerms, getExperiments,
    getTrackProgress, saveTrackProgress, getCustomConstellationNodes,
    saveCustomConstellationNodes, getUiPrefs, getExportPalette,
    buildProceduralCoverSvg, applySmartLinksToContainer,
    getCaseColor, openSettings, switchMainTab, openLabTool, openDiscoverBook,
    getCurrentBook, getCurrentCases, setCurrentCases,
    getCurrentMindmap, setCurrentMindmap, getMmLayout, getMmZoom,
    getCurrentDebate, setCurrentDebate, getCurrentCouncil, setCurrentCouncil,
    getActiveDiscoverDepth, getCasesFilterCat, getCasesSpoiler, getCasesSort,
    getCasesViewMode, getSketchSeedMap, getDoodleState, setDoodleColor,
    buildBookDeepLink, startDebateAudio, startCouncilAudio,
    getTracksFilterState, getActiveExpandedTrackId, setActiveExpandedTrackId,
    getActiveRoadmapTrackId, setActiveRoadmapTrackId,
    getCombinedBookCatalog, getArchetypeData, getDigestSlideIdx, setDigestSlideIdx,
    getRsvpState, setRsvpState, getSbState, setSbState, getCurrentCards
  } = ctx;

  // --- 1. Guided Tracks (Full List + 3-Stage Roadmap) ---
  function toggleTrackDayComplete(trackId, dayNum, anchorEl) {
    const p = getTrackProgress();
    if (!Array.isArray(p[trackId])) p[trackId] = [];
    const idx = p[trackId].indexOf(dayNum);
    if (idx !== -1) {
      p[trackId].splice(idx, 1);
      saveTrackProgress(p);
      showToast(`Day ${dayNum} unmarked`);
      return false;
    }
    p[trackId].push(dayNum);
    saveTrackProgress(p);
    awardXp(25, `Track Day ${dayNum} done (+25 XP)`, anchorEl);
    return true;
  }

  function buildTrackCardHtml(tr, prog) {
    const doneDays = Array.isArray(prog[tr.id]) ? prog[tr.id] : [];
    const isExpanded = getActiveExpandedTrackId() === tr.id;
    const daysToShow = isExpanded ? tr.days : tr.days.slice(0, 4);
    const rows = daysToShow.map((d, i) => {
      const isDone = doneDays.includes(d.day);
      const unlocked = i === 0 || doneDays.includes(tr.days[i - 1].day) || isDone;
      return `<div class="track-day-row${isDone ? ' done' : (!unlocked ? ' locked' : '')}">
        <div style="min-width:0;flex:1;">
          <div style="font-size:0.78rem;font-weight:800;">Day ${d.day}: ${escapeHtml(d.book)}</div>
          <div style="font-size:0.65rem;color:var(--muted);">${escapeHtml(d.author)} · ${escapeHtml(d.focus)}</div>
        </div>
        <div style="display:flex;gap:5px;">
          ${unlocked
            ? `<button type="button" class="wave-chip accent" data-trread="${escapeAttr(d.book)}" data-trauth="${escapeAttr(d.author)}">Read</button>
               <button type="button" class="wave-chip${isDone ? ' active' : ''}" data-trdone="${escapeAttr(tr.id)}" data-trday="${d.day}">${isDone ? '✓' : 'Done'}</button>`
            : '<span style="font-size:0.65rem;color:var(--muted);">🔒</span>'}
        </div>
      </div>`;
    }).join('');
    const expandBtn = tr.days.length > 4
      ? `<button type="button" class="wave-chip" style="width:100%;justify-content:center;margin-top:7px;" data-trexpand="${escapeAttr(tr.id)}">${isExpanded ? '▴ Collapse Days' : `▾ Show all ${tr.days.length} days`}</button>`
      : '';
    return `<div class="track-card" style="border-top:3px solid ${tr.accent};">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;">
        <strong style="font-size:0.92rem;line-height:1.25;">${escapeHtml(tr.title)}</strong>
        <button type="button" class="wave-chip accent" data-trroadmap="${escapeAttr(tr.id)}">🗺 Map</button>
      </div>
      <div class="track-badges">
        <span class="track-badge mastery">${escapeHtml(tr.mastery)}</span>
        <span class="track-badge">${tr.daysCount} days</span>
        <span class="track-badge unique">${tr.uniqueCount || tr.daysCount} unique books</span>
        <span class="cached-pill">${doneDays.length}/${tr.daysCount}</span>
      </div>
      ${rows}${expandBtn}
    </div>`;
  }

  function renderTracksLab() {
    const box = $('tracksList');
    if (!box) return;
    const prog = getTrackProgress();
    const f = getTracksFilterState();
    const q = String(f.q || '').trim().toLowerCase();
    const filtered = GUIDED_TRACKS.filter((tr) => {
      if (f.domain !== 'all' && tr.domainId !== f.domain) return false;
      if (f.mastery !== 'all' && tr.mastery !== f.mastery) return false;
      if (f.duration !== 'all' && tr.daysCount !== Number(f.duration)) return false;
      const doneCount = Array.isArray(prog[tr.id]) ? prog[tr.id].length : 0;
      if (f.startedOnly && doneCount === 0) return false;
      if (q && !`${tr.title} ${tr.domainLabel} ${tr.mastery} ${tr.daysCount} day`.toLowerCase().includes(q)) return false;
      return true;
    });
    filtered.sort((a, b) => {
      const da = Array.isArray(prog[a.id]) ? prog[a.id].length : 0;
      const db = Array.isArray(prog[b.id]) ? prog[b.id].length : 0;
      if (f.sort === 'short') return a.daysCount - b.daysCount || a.rank - b.rank;
      if (f.sort === 'long') return b.daysCount - a.daysCount || a.rank - b.rank;
      if (f.sort === 'prog') return (db / b.daysCount) - (da / a.daysCount) || a.rank - b.rank;
      if (f.sort === 'az') return a.title.localeCompare(b.title);
      return a.rank - b.rank;
    });
    if ($('tracksCountLabel')) $('tracksCountLabel').textContent = `Showing ${filtered.length} of ${GUIDED_TRACKS.length} tracks`;
    const tags = [];
    if (f.domain !== 'all') tags.push(f.domain);
    if (f.mastery !== 'all') tags.push(f.mastery);
    if (f.duration !== 'all') tags.push(`${f.duration}d`);
    if (f.startedOnly) tags.push('started');
    if ($('tracksActiveFilters')) $('tracksActiveFilters').textContent = tags.length ? `Filters: ${tags.join(' · ')}` : '';
    renderVirtualList(box, filtered, (tr) => buildTrackCardHtml(tr, prog), { rowHeight: 220, chunkSize: 12 });
  }

  function renderTrackRoadmap(trackId) {
    const box = $('gpRoadmapWrap');
    if (!box) return;
    const tr = GUIDED_TRACKS.find((x) => x.id === trackId) || GUIDED_TRACKS[0];
    if (!tr) return;
    setActiveRoadmapTrackId(tr.id);
    const prog = getTrackProgress();
    const doneDays = Array.isArray(prog[tr.id]) ? prog[tr.id] : [];
    const totalSteps = tr.days.length;
    const pct = totalSteps ? Math.round((doneDays.length / totalSteps) * 100) : 0;
    const pickerHtml = `<select id="gpTrackPicker" class="clean-select" style="margin-bottom:10px;padding:8px 10px;font-size:0.8rem;">${GUIDED_TRACKS.map((t) => `<option value="${escapeAttr(t.id)}"${t.id === tr.id ? ' selected' : ''}>${escapeHtml(t.title)}</option>`).join('')}</select>`;
    const stageNames = ['Build your base', 'Expand your knowledge', 'Become an expert'];
    const s1 = Math.ceil(totalSteps / 3), s2 = Math.ceil((totalSteps * 2) / 3);
    const slices = [tr.days.slice(0, s1), tr.days.slice(s1, s2), tr.days.slice(s2, totalSteps)];
    let stagesHtml = '';
    slices.forEach((slice, sIdx) => {
      if (!slice.length) return;
      stagesHtml += `<div class="gp-stage-head">${stageNames[sIdx]}</div>`;
      slice.forEach((d) => {
        const idx = tr.days.indexOf(d);
        const isDone = doneDays.includes(d.day);
        const unlocked = idx === 0 || doneDays.includes(tr.days[idx - 1].day) || isDone;
        stagesHtml += `<div class="gp-dot${unlocked ? '' : ' locked'}"></div>
          <div class="gp-node${isDone ? ' done' : ''}">
            <div class="gp-node-meta">Day ${d.day} of ${totalSteps}${isDone ? ' ✓' : ''}</div>
            <div class="gp-node-cover">${buildProceduralCoverSvg(d.book, d.author, tr.accent, tr.domainId === 'stoicism' ? 'philosophy' : tr.domainId)}</div>
            <div style="font-family:var(--display-font);font-size:0.95rem;font-weight:800;">${escapeHtml(d.book)}</div>
            <div style="font-size:0.72rem;color:var(--muted);">${escapeHtml(d.author)}</div>
            <div class="gp-node-btns">
              <button type="button" class="pill-btn" style="justify-content:center;" data-rmread="${escapeAttr(d.book)}" data-rmauth="${escapeAttr(d.author)}">Read</button>
              <button type="button" class="wave-chip${isDone ? ' active' : ' accent'}" data-rmdone="${escapeAttr(tr.id)}" data-rmday="${d.day}">${isDone ? 'Completed ✓' : 'Mark Done'}</button>
            </div>
          </div>`;
      });
    });
    box.innerHTML = `${pickerHtml}<div class="gp-plan-card"><div class="gp-kicker">Growth Plan · ${totalSteps} Steps · ${pct}% Complete</div><div class="gp-title">${escapeHtml(tr.title)}</div><div class="gp-badges"><span class="gp-badge">${escapeHtml(tr.mastery)}</span><span class="gp-badge">${doneDays.length}/${tr.daysCount} done</span><span class="gp-badge">${escapeHtml(tr.domainLabel)}</span></div></div><div class="gp-roadmap" style="--gp-prog:${pct}%;">${stagesHtml}</div>`;
    if ($('gpTrackPicker')) $('gpTrackPicker').addEventListener('change', (e) => renderTrackRoadmap(e.target.value));
  }

  function syncTrackViewModeUI() {
    const isRoadmap = Boolean(getUiPrefs().roadmapTracks);
    if ($('tracksViewModeBtn')) $('tracksViewModeBtn').textContent = isRoadmap ? '☰ List View' : '🗺 Roadmap View';
    if ($('tracksListControls')) $('tracksListControls').style.display = isRoadmap ? 'none' : 'block';
    if ($('tracksList')) $('tracksList').style.display = isRoadmap ? 'none' : 'block';
    if ($('gpRoadmapWrap')) $('gpRoadmapWrap').style.display = isRoadmap ? 'block' : 'none';
    if ($('tracksLoadMoreBtn')) $('tracksLoadMoreBtn').style.display = 'none';
    if (isRoadmap) renderTrackRoadmap(getActiveRoadmapTrackId() || (GUIDED_TRACKS[0] && GUIDED_TRACKS[0].id));
  }

  // --- 2. Cases & Dynamic Sketchbook 2.0 ---
  function getFilteredCasesRows() {
    let rows = getCurrentCases().slice();
    const cat = getCasesFilterCat();
    if (cat !== 'all') rows = rows.filter((c) => String(c.category || '').toLowerCase() === cat);
    if (getCasesSort() === 'surprise') rows.sort((a, b) => (Number(b.surprise_score) || 0) - (Number(a.surprise_score) || 0));
    return rows;
  }

  function detectSketchMetaphor(item, seedOffset) {
    if (seedOffset && seedOffset > 0) {
      const pool = ['money', 'brain', 'strategy', 'time', 'social', 'trap', 'modern'];
      return pool[seedOffset % pool.length];
    }
    const txt = `${item.title || ''} ${item.setup || ''} ${item.turning_point || ''} ${item.moral || ''}`.toLowerCase();
    if (/money|dollar|market|compound|invest|debt|wealth|price|bank|profit|risk/.test(txt)) return 'money';
    if (/brain|habit|dopamine|memory|bias|mind|psych|reward|loop|neural|sleep/.test(txt)) return 'brain';
    if (/war|battle|army|strategy|chess|power|king|empire|rival|negotiate|game/.test(txt)) return 'strategy';
    if (/time|hour|day|deadline|focus|wait|delay|clock|schedule|minute|year/.test(txt)) return 'time';
    if (/team|crowd|group|social|friend|people|leader|company|culture|trust|talk/.test(txt)) return 'social';
    if (/trap|mistake|crash|fail|wrong|collapse|error|illusion|bias|loss/.test(txt)) return 'trap';
    return item.category || 'modern';
  }

  function buildDynamicSketchSvg(item, accentHex, seedOffset) {
    const col = accentHex || getCaseColor(item.category);
    const meta = detectSketchMetaphor(item, seedOffset);
    const h = Math.abs(Array.from(String(item.title || '') + (seedOffset || 0)).reduce((a, ch) => ((a << 5) - a) + ch.charCodeAt(0), 0));
    const w = 480, ht = 112;
    const grid = `<defs><pattern id="skg_${h % 9999}" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(148,163,184,0.09)" stroke-width="1"/></pattern></defs><rect width="${w}" height="${ht}" fill="url(#skg_${h % 9999})"/>`;
    const frames = `<line x1="160" y1="12" x2="160" y2="100" stroke="${col}" stroke-opacity="0.28" stroke-dasharray="4 4"/><line x1="320" y1="12" x2="320" y2="100" stroke="${col}" stroke-opacity="0.28" stroke-dasharray="4 4"/><text x="80" y="102" fill="var(--muted)" font-size="7.5" font-weight="800" text-anchor="middle" letter-spacing="1">BEFORE</text><text x="240" y="102" fill="${col}" font-size="7.5" font-weight="800" text-anchor="middle" letter-spacing="1">SHIFT</text><text x="400" y="102" fill="var(--muted)" font-size="7.5" font-weight="800" text-anchor="middle" letter-spacing="1">OUTCOME</text>`;
    let centerArt = '';
    if (meta === 'money') centerArt = `<g class="sk-float"><rect x="44" y="64" width="20" height="22" rx="3" fill="${col}" opacity="0.4"/><rect x="70" y="54" width="20" height="32" rx="3" fill="${col}" opacity="0.6"/><rect x="96" y="42" width="20" height="44" rx="3" fill="${col}" opacity="0.85"/></g><path class="sk-draw sk-dash" d="M180 78 Q225 28 296 28" fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round"/><circle class="sk-pulse" cx="400" cy="54" r="22" fill="${col}" fill-opacity="0.18" stroke="${col}" stroke-width="2"/><text x="400" y="59" fill="${col}" font-size="14" font-weight="900" text-anchor="middle">↗</text>`;
    else if (meta === 'brain') centerArt = `<g class="sk-float"><circle cx="80" cy="52" r="22" fill="none" stroke="${col}" stroke-width="2"/><circle cx="80" cy="52" r="8" fill="${col}" opacity="0.7"/></g><path class="sk-draw sk-dash" d="M196 54 C196 24, 284 24, 284 54 C284 84, 196 84, 196 54" fill="none" stroke="${col}" stroke-width="2.4"/><circle class="sk-pulse" cx="240" cy="30" r="5" fill="${col}"/><path class="sk-draw" d="M366 56 L388 56 L396 34 L408 74 L416 56 L434 56" fill="none" stroke="${col}" stroke-width="2.5" stroke-linecap="round"/>`;
    else if (meta === 'trap') centerArt = `<path class="sk-draw" d="M40 70 L78 44 L120 70" fill="none" stroke="#fb7185" stroke-width="2.5"/><path class="sk-draw sk-dash" d="M190 54 L235 54 L268 30 M235 54 L270 76" fill="none" stroke="#fb7185" stroke-width="2.6"/><circle class="sk-pulse" cx="270" cy="76" r="7" fill="#fb7185"/><polygon class="sk-float" points="400,32 426,76 374,76" fill="none" stroke="#fb7185" stroke-width="2.2"/><text x="400" y="68" fill="#fb7185" font-size="18" font-weight="900" text-anchor="middle">!</text>`;
    else centerArt = `<rect class="sk-float" x="48" y="34" width="64" height="40" rx="8" fill="none" stroke="${col}" stroke-width="2"/><circle class="sk-pulse" cx="240" cy="54" r="20" fill="${col}" fill-opacity="0.18" stroke="${col}" stroke-width="2.4"/><line class="sk-draw sk-dash" x1="184" y1="54" x2="296" y2="54" stroke="${col}" stroke-width="2"/><rect x="372" y="34" width="56" height="40" rx="8" fill="${col}" fill-opacity="0.22" stroke="${col}" stroke-width="2"/><text x="400" y="59" fill="${col}" font-size="16" font-weight="900" text-anchor="middle">✓</text>`;
    return `<svg class="sketch-art-svg" viewBox="0 0 ${w} ${ht}" xmlns="http://www.w3.org/2000/svg">${grid}${frames}${centerArt}</svg>`;
  }

  function renderSketchbookGrid() {
    const box = $('discSketchbookGrid');
    if (!box) return;
    const rows = getFilteredCasesRows();
    const prefs = getUiPrefs();
    box.setAttribute('data-skanim', prefs.sketchAnim || 'ink');
    box.setAttribute('data-paper', prefs.sketchPaper || 'default');
    if (!rows.length) { box.innerHTML = '<div class="empty-state" style="grid-column:1/-1;"><div class="empty-state-title">No panels in this filter</div></div>'; return; }
    const seedMap = getSketchSeedMap();
    const spoiler = getCasesSpoiler();
    box.innerHTML = rows.map((c, i) => {
      const cat = String(c.category || 'modern').toLowerCase(), col = getCaseColor(cat);
      const outTxt = spoiler ? 'Outcome hidden (toggle Predict off to reveal)' : c.outcome;
      return `<article class="sketch-panel stagger-item" style="border-top:3px solid ${col};">
        <div class="sketch-art-wrap">${buildDynamicSketchSvg(c, col, seedMap[i] || 0)}</div>
        <div class="sketch-panel-body">
          <div class="sketch-panel-num"><span>Panel ${i + 1} · ${escapeHtml(cat)}</span><span>${c.surprise_score ? `⚡ ${c.surprise_score}/10` : ''}</span></div>
          <div class="sketch-panel-title">${escapeHtml(c.title)}</div>
          <div class="sketch-panel-cap sk-beat-1"><strong>Setup:</strong> ${escapeHtml(c.setup)}</div>
          <div class="sketch-panel-cap sk-beat-2"><strong>Shift:</strong> ${escapeHtml(c.turning_point)}</div>
          <div class="sketch-panel-cap" style="color:var(--muted);"><strong>Result:</strong> ${escapeHtml(outTxt)}</div>
          <div class="sketch-panel-foot">
            <span class="sketch-moral">“${escapeHtml(c.moral)}”</span>
            <div style="display:flex;gap:4px;">
              <button type="button" class="wave-chip js-sk-reshuf" data-sk-i="${i}" title="Shuffle metaphor">↻</button>
              <button type="button" class="wave-chip js-sk-doodle" data-sk-i="${i}" title="Draw notes">✏</button>
              <button type="button" class="wave-chip accent js-sk-save" data-sk-i="${i}">Save</button>
            </div>
          </div>
        </div>
      </article>`;
    }).join('');
    applySmartLinksToContainer(box);
  }

  function renderCasesList() {
    const box = $('discCasesList');
    if (!box) return;
    const rows = getFilteredCasesRows();
    if (!rows.length) { box.innerHTML = '<div class="empty-state"><div class="empty-state-title">No cases extracted yet</div></div>'; return; }
    const spoilerOn = getCasesSpoiler();
    box.innerHTML = rows.map((c, i) => {
      const cat = String(c.category || 'modern').toLowerCase(), col = getCaseColor(cat);
      return `<article class="case-card" style="--case-color:${col};">
        <span class="case-node-dot"></span>
        <div class="case-meta-top"><span class="case-cat-badge">${escapeHtml(cat)}</span><span>${escapeHtml(c.chapter_ref || '')} ${c.evidence_tag ? `<span class="ev-tag">${escapeHtml(c.evidence_tag)}</span>` : ''}</span></div>
        <div class="case-title">${escapeHtml(c.title)}</div>
        <div class="case-part"><strong>Setup:</strong> ${escapeHtml(c.setup)}</div>
        <div class="case-part"><strong>Turning Point:</strong> ${escapeHtml(c.turning_point)}</div>
        <div class="case-spoiler-box">${spoilerOn ? `<button type="button" class="wave-chip accent js-case-reveal" data-cr="${i}">👁 Predict &amp; Reveal Outcome</button><div class="accordion-wrap" id="caseOut_${i}"><div><div class="case-part" style="margin-top:7px;"><strong>Outcome:</strong> ${escapeHtml(c.outcome)}</div></div></div>` : `<div class="case-part"><strong>Outcome:</strong> ${escapeHtml(c.outcome)}</div>`}</div>
        <div class="case-moral">“${escapeHtml(c.moral)}”</div>
      </article>`;
    }).join('');
    applySmartLinksToContainer(box);
    if (getCasesViewMode() === 'sketchbook') renderSketchbookGrid();
  }

  function syncCasesViewModeUI() {
    const mode = getCasesViewMode();
    if ($('casesViewTimelineBtn')) $('casesViewTimelineBtn').classList.toggle('active', mode === 'timeline');
    if ($('casesViewSketchBtn')) $('casesViewSketchBtn').classList.toggle('active', mode === 'sketchbook');
    if ($('skAnimBar')) $('skAnimBar').classList.toggle('show', mode === 'sketchbook');
    if ($('skPaperBar')) $('skPaperBar').classList.toggle('show', mode === 'sketchbook');
    if ($('discCasesList')) $('discCasesList').style.display = mode === 'timeline' ? 'flex' : 'none';
    if ($('discSketchbookGrid')) $('discSketchbookGrid').style.display = mode === 'sketchbook' ? '' : 'none';
    if (mode === 'sketchbook') renderSketchbookGrid();
  }

  async function extractCasesForBook(book, forceRegen) {
    if (!book) return;
    const skel = $('casesComicSkeleton');
    const key = `mindlib_cases_${slugKey(book.key || `${book.title}|${book.author || ''}`)}`;
    if (!forceRegen) {
      const rec = await idbGet('cases', key);
      const local = (rec && Array.isArray(rec.data) && rec.data.length) ? rec.data : safeParse(safeGet(key), null);
      if (local && local.length) {
        if (skel) skel.style.display = 'none';
        setCurrentCases(local);
        if ($('discCasesStatus')) $('discCasesStatus').textContent = `Loaded offline • ${local.length} cases & stories.`;
        renderCasesList();
        return;
      }
    }
    const personalKey = safeGet('gemini_api_key') || '';
    if (!personalKey && (!hasProxyConfigured() || !isProxyOriginAllowed())) { openSettings(); return; }
    if (skel) skel.style.display = 'grid';
    if ($('discCasesStatus')) $('discCasesStatus').textContent = 'Extracting real-world cases & experiments...';
    try {
      const res = await callGeminiStructured(personalKey, `Extract 8 concrete real-world stories, experiments, failures, or historical cases DIRECTLY from "${book.title}" by ${book.author}. Return JSON array of {title, category (experiment/failure/historical/modern), chapter_ref, evidence_tag, surprise_score (1-10), setup, turning_point, outcome, moral, mirror_case}.`, CASES_SCHEMA, true, false);
      const clean = res.data.filter((c) => c && c.title && c.outcome);
      setCurrentCases(clean);
      idbPut('cases', { id: key, data: clean, updatedAt: Date.now() });
      safeSet(key, JSON.stringify(clean));
      if ($('discCasesStatus')) $('discCasesStatus').textContent = `Saved offline • ${clean.length} cases extracted.`;
      renderCasesList();
      awardXp(20, 'Cases & Stories ready (+20 XP)');
    } catch (e) {
      if ($('discCasesStatus')) $('discCasesStatus').textContent = `Could not extract cases: ${e.message}`;
    } finally {
      if (skel) skel.style.display = 'none';
    }
  }

  // --- 3. Visual Mindmap ---
  function buildMindmapSvgMarkup(data, layout, pal) {
    const bg = pal.bg || '#0d1320', surf = pal.surface || '#141c2c', ink = pal.ink || '#f8fafc', acc = pal.accent || '#38bdf8', muted = pal.muted || '#94a3b8';
    const branches = (data && Array.isArray(data.branches)) ? data.branches.slice(0, 6) : [];
    const bCols = [acc, '#22c55e', '#f59e0b', '#fb7185', '#a78bfa', '#2dd4bf'];
    const cx = 600, cy = 380, rx = 310, ry = 215, bn = Math.max(1, branches.length);
    if (layout === 'tree') {
      const colW = (1200 - 80) / bn;
      let lines = '', nodes = '';
      branches.forEach((br, i) => {
        const bx = 40 + colW * i + colW / 2, by = 220, col = bCols[i % bCols.length];
        lines += `<path d="M600,115 C600,165 ${bx},165 ${bx},${by - 28}" fill="none" stroke="${col}" stroke-width="3" stroke-opacity="0.8"/>`;
        nodes += `<g class="mm-branch-node" data-mmidx="${i}"><rect x="${bx - 84}" y="${by - 28}" width="168" height="54" rx="12" fill="${surf}" stroke="${col}" stroke-width="2.2"/><text x="${bx}" y="${by + 4}" fill="${ink}" font-size="13" font-weight="800" text-anchor="middle">${escapeXml(cleanDisplayText(br.label).slice(0, 20))}</text></g>`;
        (br.nodes || []).slice(0, 4).forEach((nd, ni) => {
          const ny = 320 + ni * 94;
          lines += `<line x1="${bx}" y1="${by + 26}" x2="${bx}" y2="${ny - 20}" stroke="${col}" stroke-width="1.8" stroke-opacity="0.5"/>`;
          nodes += `<rect x="${bx - 76}" y="${ny - 20}" width="152" height="44" rx="9" fill="${bg}" stroke="${col}" stroke-opacity="0.55" stroke-width="1.4"/><text x="${bx}" y="${ny + 6}" fill="${muted}" font-size="11.5" font-weight="600" text-anchor="middle">${escapeXml(cleanDisplayText(nd).slice(0, 22))}</text>`;
        });
      });
      return `<rect width="1200" height="760" fill="${bg}"/>${lines}<rect x="440" y="34" width="320" height="80" rx="20" fill="${acc}"/><text x="600" y="72" fill="${pal.isDark ? '#071019' : '#ffffff'}" font-size="18" font-weight="800" text-anchor="middle">${escapeXml(cleanDisplayText(data.center || 'Book').slice(0, 26))}</text><text x="600" y="96" fill="${pal.isDark ? '#071019' : '#ffffff'}" font-size="11" opacity="0.85" text-anchor="middle">${escapeXml(cleanDisplayText(data.thesis || '').slice(0, 44))}</text>${nodes}`;
    }
    let rLines = '', rNodes = '';
    branches.forEach((br, i) => {
      const a = (Math.PI * 2 * i) / bn - Math.PI / 2, bx = Math.round(cx + Math.cos(a) * rx), by = Math.round(cy + Math.sin(a) * ry), col = bCols[i % bCols.length];
      rLines += `<line x1="${cx}" y1="${cy}" x2="${bx}" y2="${by}" stroke="${col}" stroke-width="3.5" stroke-opacity="0.78"/>`;
      (br.nodes || []).slice(0, 3).forEach((nd, ni, arr) => {
        const sa = a + (ni - (arr.length - 1) / 2) * 0.34;
        const nx = Math.max(92, Math.min(1108, Math.round(bx + Math.cos(sa) * 145)));
        const ny = Math.max(36, Math.min(724, Math.round(by + Math.sin(sa) * 84)));
        rLines += `<line x1="${bx}" y1="${by}" x2="${nx}" y2="${ny}" stroke="${col}" stroke-width="1.8" stroke-opacity="0.5"/>`;
        rNodes += `<rect x="${nx - 78}" y="${ny - 19}" width="156" height="38" rx="9" fill="${bg}" stroke="${col}" stroke-opacity="0.55" stroke-width="1.4"/><text x="${nx}" y="${ny + 5}" fill="${muted}" font-size="11.5" font-weight="600" text-anchor="middle">${escapeXml(cleanDisplayText(nd).slice(0, 22))}</text>`;
      });
      rNodes += `<g class="mm-branch-node" data-mmidx="${i}"><rect x="${bx - 92}" y="${by - 26}" width="184" height="52" rx="13" fill="${surf}" stroke="${col}" stroke-width="2.4"/><text x="${bx}" y="${by + 5}" fill="${ink}" font-size="13.5" font-weight="800" text-anchor="middle">${escapeXml(cleanDisplayText(br.label).slice(0, 21))}</text></g>`;
    });
    return `<rect width="1200" height="760" fill="${bg}"/>${rLines}<circle cx="${cx}" cy="${cy}" r="88" fill="${acc}" fill-opacity="0.16"/><rect x="${cx - 118}" y="${cy - 44}" width="236" height="88" rx="22" fill="${acc}"/><text x="${cx}" y="${cy - 4}" fill="${pal.isDark ? '#071019' : '#ffffff'}" font-size="17" font-weight="800" text-anchor="middle">${escapeXml(cleanDisplayText(data.center || 'Book').slice(0, 22))}</text><text x="${cx}" y="${cy + 20}" fill="${pal.isDark ? '#071019' : '#ffffff'}" font-size="11" opacity="0.88" text-anchor="middle">${escapeXml(cleanDisplayText(data.thesis || '').slice(0, 32))}</text>${rNodes}`;
  }

  function renderMindmapView() {
    const svg = $('mindmapSvg'), wrap = $('mmSvgWrap'), data = getCurrentMindmap();
    if (!svg || !data) return;
    svg.innerHTML = buildMindmapSvgMarkup(data, getMmLayout(), getExportPalette());
    if (wrap) wrap.style.width = `${Math.round(getMmZoom() * 100)}%`;
    if ($('mmZoomLevel')) $('mmZoomLevel').textContent = `${Math.round(getMmZoom() * 100)}%`;
    if ($('mmLayoutRadialBtn')) $('mmLayoutRadialBtn').classList.toggle('active', getMmLayout() === 'radial');
    if ($('mmLayoutTreeBtn')) $('mmLayoutTreeBtn').classList.toggle('active', getMmLayout() === 'tree');
  }

  async function buildMindmapForBook(book, forceRegen) {
    if (!book) return;
    const key = `mindlib_mm_${slugKey(book.key || `${book.title}|${book.author || ''}`)}`;
    if (!forceRegen) {
      const rec = await idbGet('cheatsheets', key);
      const local = (rec && rec.data && Array.isArray(rec.data.branches)) ? rec.data : safeParse(safeGet(key), null);
      if (local && Array.isArray(local.branches) && local.branches.length) {
        setCurrentMindmap(local);
        if ($('discMindmapStatus')) $('discMindmapStatus').textContent = 'Loaded offline • Tap any branch to inspect.';
        renderMindmapView();
        return;
      }
    }
    const personalKey = safeGet('gemini_api_key') || '';
    if (!personalKey && (!hasProxyConfigured() || !isProxyOriginAllowed())) { openSettings(); return; }
    if ($('discMindmapStatus')) $('discMindmapStatus').textContent = 'Building visual mindmap...';
    try {
      const res = await callGeminiStructured(personalKey, `Create a clean visual mindmap for "${book.title}" by ${book.author || 'Unknown'}. Return JSON {center, thesis, branches (5-6 items with label, summary, chapter_ref, nodes)}.`, MINDMAP_SCHEMA, false, false);
      setCurrentMindmap(res.data);
      idbPut('cheatsheets', { id: key, data: res.data, updatedAt: Date.now() });
      safeSet(key, JSON.stringify(res.data));
      if ($('discMindmapStatus')) $('discMindmapStatus').textContent = 'Saved offline • Export PNG anytime.';
      renderMindmapView();
      awardXp(15, 'Mindmap built (+15 XP)');
    } catch (e) {
      if ($('discMindmapStatus')) $('discMindmapStatus').textContent = `Could not generate mindmap: ${e.message}`;
    }
  }

  // --- 4. Storyboard Player & Doodle Undo ---
  function renderStoryboardSlide() {
    const rows = getFilteredCasesRows();
    if (!rows.length) return;
    const sb = getSbState();
    let idx = sb.idx;
    if (idx >= rows.length) idx = 0;
    if (idx < 0) idx = rows.length - 1;
    setSbState({ ...sb, idx });
    const c = rows[idx], col = getCaseColor(c.category);
    if ($('sbCounter')) $('sbCounter').textContent = `Panel ${idx + 1} / ${rows.length}`;
    if ($('sbArtSlot')) $('sbArtSlot').innerHTML = buildDynamicSketchSvg(c, col, getSketchSeedMap()[idx] || 0);
    if ($('sbTitle')) $('sbTitle').textContent = c.title;
    if ($('sbSetup')) $('sbSetup').innerHTML = `<strong>Setup:</strong> ${escapeHtml(c.setup)}`;
    if ($('sbShift')) $('sbShift').innerHTML = `<strong>Shift:</strong> ${escapeHtml(c.turning_point)}`;
    if ($('sbOutcome')) $('sbOutcome').innerHTML = `<strong>Outcome:</strong> ${escapeHtml(c.outcome)}`;
    if ($('sbMoral')) $('sbMoral').textContent = `“${c.moral}”`;
  }

  function pushDoodleUndo() {
    const c = $('doodleCanvas');
    if (!c) return;
    try {
      const ds = getDoodleState();
      ds.history.push(c.toDataURL('image/png'));
      if (ds.history.length > 20) ds.history.shift();
    } catch {}
  }

  function undoDoodleStroke() {
    const c = $('doodleCanvas'), ds = getDoodleState();
    if (!c || ds.history.length <= 1) { showToast('Nothing to undo'); return; }
    ds.history.pop();
    const img = new Image();
    img.onload = () => { const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0); };
    img.src = ds.history[ds.history.length - 1];
  }

  function openDoodleModal(panelIdx) {
    const rows = getFilteredCasesRows(), item = rows[panelIdx];
    if (!item) return;
    const ds = getDoodleState(); ds.idx = panelIdx; ds.history = [];
    if ($('doodlePanelTitle')) $('doodlePanelTitle').textContent = `Panel ${panelIdx + 1}: ${item.title}`;
    const c = $('doodleCanvas'); if (!c) return;
    const g = c.getContext('2d'), pal = getExportPalette();
    g.fillStyle = pal.surface; g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = pal.accent; g.lineWidth = 2; g.strokeRect(8, 8, c.width - 16, c.height - 16);
    g.fillStyle = pal.ink; g.font = 'bold 20px sans-serif'; g.fillText(item.title.slice(0, 44), 24, 42);
    g.fillStyle = pal.muted; g.font = '14px sans-serif';
    wrapCanvasLines(g, `${item.setup} — ${item.moral}`, c.width - 48, 4).forEach((ln, li) => g.fillText(ln, 24, 76 + li * 22));
    pushDoodleUndo();
    $('doodleModal').style.display = 'flex';
  }

  // --- 5. Modern Reality Check, Lineage Ladder & Jargon Decoder ---
  async function runModernRealityCheck(book) {
    const slot = $('discModernCheckSlot');
    if (!slot || !book) return;
    if (slot.getAttribute('data-loaded') === slugKey(book.title)) {
      slot.style.display = slot.style.display === 'none' ? 'block' : 'none';
      return;
    }
    const personalKey = safeGet('gemini_api_key') || '';
    if (!personalKey && (!hasProxyConfigured() || !isProxyOriginAllowed())) { openSettings(); return; }
    slot.style.display = 'block';
    slot.innerHTML = `<div class="modern-check-card">Checking how "${escapeHtml(book.title)}" holds up today...</div>`;
    try {
      const res = await callGeminiStructured(personalKey, `Evaluate "${book.title}" by ${book.author || 'Unknown'} from a modern perspective. Return JSON {aged_well, outdated_or_debated, modern_rule}.`, REALITY_SCHEMA, false, false);
      const d = res.data;
      slot.setAttribute('data-loaded', slugKey(book.title));
      slot.innerHTML = `<div class="modern-check-card"><div style="font-size:0.62rem;font-weight:800;text-transform:uppercase;color:var(--accent);margin-bottom:4px;">🕰 Modern Reality Check</div><div><strong>✓ Aged Well:</strong> ${escapeHtml(d.aged_well)}</div><div style="margin-top:4px;"><strong>△ Debated / Shifted:</strong> ${escapeHtml(d.outdated_or_debated)}</div><div style="margin-top:5px;color:var(--success);font-weight:700;">Modern Rule: ${escapeHtml(d.modern_rule)}</div></div>`;
      awardXp(10, 'Reality Check loaded (+10 XP)');
    } catch {
      slot.innerHTML = '<div class="modern-check-card" style="color:var(--danger);">Could not run Reality Check.</div>';
    }
  }

  async function toggleLineageDrawer(scope, book) {
    if (!book || !book.title) return;
    const drawer = $(scope === 'genre' ? 'summaryLineageDrawer' : 'discLineageDrawer');
    const grid = $(scope === 'genre' ? 'summaryLineageGrid' : 'discLineageGrid');
    if (!drawer || !grid) return;
    if (drawer.classList.contains('open')) { drawer.classList.remove('open'); return; }
    drawer.classList.add('open');
    grid.innerHTML = '<div style="font-size:0.78rem;color:var(--muted);">Mapping Before → Now → Next...</div>';
    const personalKey = safeGet('gemini_api_key') || '';
    if (!personalKey && (!hasProxyConfigured() || !isProxyOriginAllowed())) { openSettings(); return; }
    try {
      const res = await callGeminiStructured(personalKey, `For "${book.title}" by ${book.author || 'Unknown'}, recommend 1 easier prerequisite book ("before") and 1 deeper follow-up book ("next"). Return JSON with before:{title,author,why} and next:{title,author,why}.`, LINEAGE_SCHEMA, false, false);
      const d = res.data;
      grid.innerHTML = `<button type="button" class="lineage-node" data-ltitle="${escapeAttr(d.before.title)}" data-lauth="${escapeAttr(d.before.author)}"><div class="lineage-step">← Foundation</div><div class="book-title">${escapeHtml(d.before.title)}</div><div class="book-author">${escapeHtml(d.before.author)}</div></button><div class="lineage-node current"><div class="lineage-step">● Current</div><div class="book-title">${escapeHtml(book.title)}</div></div><button type="button" class="lineage-node" data-ltitle="${escapeAttr(d.next.title)}" data-lauth="${escapeAttr(d.next.author)}"><div class="lineage-step">Next Level →</div><div class="book-title">${escapeHtml(d.next.title)}</div><div class="book-author">${escapeHtml(d.next.author)}</div></button>`;
      grid.querySelectorAll('[data-ltitle]').forEach((btn) => btn.addEventListener('click', () => {
        drawer.classList.remove('open');
        switchMainTab('discover');
        openDiscoverBook({ key: '', title: btn.getAttribute('data-ltitle'), author: btn.getAttribute('data-lauth'), sourceUrl: '' });
      }));
    } catch { grid.innerHTML = '<div style="font-size:0.78rem;color:var(--danger);">Could not load lineage.</div>'; }
  }

  async function openGlossaryModal(book) {
    if (!book || !book.title) return;
    $('glossaryTitleLabel').textContent = `${book.title}${book.author ? ` · ${book.author}` : ''}`;
    $('glossaryBody').innerHTML = '<div class="loader" style="display:block;padding:14px;"><div class="pulse-ring"></div></div>';
    $('glossaryModal').style.display = 'flex';
    const personalKey = safeGet('gemini_api_key') || '';
    if (!personalKey && (!hasProxyConfigured() || !isProxyOriginAllowed())) { $('glossaryModal').style.display = 'none'; openSettings(); return; }
    try {
      const res = await callGeminiStructured(personalKey, `Extract 6 important technical terms, mental models, or frameworks from "${book.title}" by ${book.author || 'Unknown'}. Return JSON array of {term, definition}.`, GLOSSARY_SCHEMA, true, false);
      const list = res.data.slice(0, 8);
      addGlossaryTerms(book.title, list);
      $('glossaryBody').innerHTML = list.map((it) => `<div class="manual-sec"><h5>${escapeHtml(it.term)}</h5><p>${escapeHtml(it.definition)}</p></div>`).join('') + '<div style="font-size:0.68rem;color:var(--success);font-weight:700;">✓ Saved to your A–Z Mental Model Wiki</div>';
    } catch { $('glossaryBody').innerHTML = '<div style="color:var(--danger);">Could not decode terms.</div>'; }
  }

  // --- 6. Wrapped Digest (4 Slides · 9:16) ---
  function drawWrappedSlide(idx) {
    const c = $('digestCanvas');
    if (!c) return;
    const g = c.getContext('2d'), pal = getExportPalette(), st = getReadingStats(), today = new Date();
    let weekCnt = 0, act = 0;
    for (let i = 0; i < 7; i++) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const cnt = Number((st.days || {})[k]) || 0;
      weekCnt += cnt; if (cnt > 0) act++;
    }
    const topArch = getArchetypeData(st).sort((a, b) => b.pts - a.pts)[0] || { arch: 'Explorer', lv: 1, pts: 0 };
    const topHl = (getHighlights()[0] && getHighlights()[0].text) || 'Consistency quietly compounds.';
    const topCase = getCurrentCases()[0] || { title: 'The Power of Small Loops', moral: 'Systems beat willpower every time.' };
    g.fillStyle = pal.bg; g.fillRect(0, 0, 1080, 1920);
    g.fillStyle = pal.accent; g.fillRect(0, 0, 1080, 20);
    g.fillStyle = pal.ink; g.globalAlpha = 0.6; g.font = '800 30px Outfit,sans-serif';
    g.fillText(`MINDLIB WRAPPED  •  ${idx + 1}/4`, 80, 148); g.globalAlpha = 1;
    if (idx === 0) {
      g.font = '800 72px Outfit,sans-serif'; g.fillText(`${act} / 7 Active Days`, 80, 320);
      g.fillStyle = pal.accent; g.font = '700 44px sans-serif'; g.fillText(`${st.xp} XP Total`, 80, 410);
      g.fillStyle = pal.ink; g.font = '800 56px Outfit,sans-serif'; g.fillText(`${weekCnt} Cards & Chapters`, 80, 620);
    } else if (idx === 1) {
      g.fillStyle = pal.accent; g.font = '800 34px Outfit,sans-serif'; g.fillText('TOP ARCHETYPE', 80, 340);
      g.fillStyle = pal.ink; g.font = '800 88px Outfit,sans-serif'; g.fillText(topArch.arch, 80, 460);
      g.fillStyle = pal.accent; g.font = '700 46px sans-serif'; g.fillText(`Level ${topArch.lv} • ${topArch.pts} pts`, 80, 540);
    } else if (idx === 2) {
      g.fillStyle = pal.accent; g.font = '800 34px Outfit,sans-serif'; g.fillText('STANDOUT STORY', 80, 340);
      g.fillStyle = pal.ink; g.font = '800 56px Outfit,sans-serif';
      let cy = 440; wrapCanvasLines(g, topCase.title, 900, 4).forEach((ln) => { g.fillText(ln, 80, cy); cy += 70; });
      g.fillStyle = pal.accent; g.font = 'italic 600 42px Georgia,serif';
      wrapCanvasLines(g, `“${topCase.moral}”`, 900, 5).forEach((ln, li) => g.fillText(ln, 80, cy + 80 + li * 56));
    } else {
      g.fillStyle = pal.accent; g.font = '800 220px Georgia,serif'; g.fillText('“', 66, 420);
      g.fillStyle = pal.ink; g.font = 'italic 700 54px Georgia,serif';
      let hy = 540; wrapCanvasLines(g, topHl, 900, 8).forEach((ln) => { g.fillText(ln, 80, hy); hy += 74; });
    }
    const labels = ['Slide 1 / 4 · Stats', 'Slide 2 / 4 · Archetype', 'Slide 3 / 4 · Top Case', 'Slide 4 / 4 · Golden Line'];
    if ($('digSlideLabel')) $('digSlideLabel').textContent = labels[idx] || `Slide ${idx + 1}`;
  }

  // --- 7. Lab AI Tools (Compare, Debate, Council, Mashup, Contradictions, Challenges) ---
  async function runBookComparison() {
    const books = [$('cmpBookA').value.trim(), $('cmpBookB').value.trim(), $('cmpBookC').value.trim()].filter(Boolean);
    if (books.length < 2) { showToast('Enter at least 2 books'); return; }
    const personalKey = safeGet('gemini_api_key') || '';
    if (!personalKey && (!hasProxyConfigured() || !isProxyOriginAllowed())) { openSettings(); return; }
    $('cmpRunBtn').disabled = true; $('cmpStatus').textContent = 'Building comparison matrix...';
    try {
      const res = await callGeminiStructured(personalKey, `Compare: ${books.map((b) => `"${b}"`).join(', ')}. Use 6 dimensions: Core Thesis, Best For, Biggest Blind Spot, Reading Difficulty, Time to Apply, Read First If. Return JSON array {dimension, values}.`, COMPARE_SCHEMA, true, false);
      $('cmpStatus').textContent = 'Comparison ready.';
      $('cmpResultsArea').innerHTML = `<div class="cmp-table-wrap"><table class="cmp-table"><thead><tr><th>Dimension</th>${books.map((b) => `<th>${escapeHtml(b)}</th>`).join('')}</tr></thead><tbody>${res.data.map((row) => `<tr><td>${escapeHtml(row.dimension)}</td>${books.map((_, i) => `<td>${escapeHtml((row.values && row.values[i]) || '—')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      awardXp(15, 'Comparison matrix ready (+15 XP)');
    } catch { $('cmpStatus').textContent = 'Failed to compare.'; }
    finally { $('cmpRunBtn').disabled = false; }
  }

  async function runBookMashup() {
    const a = $('mashupBookA').value.trim(), b = $('mashupBookB').value.trim();
    if (!a || !b) { showToast('Enter both books'); return; }
    const personalKey = safeGet('gemini_api_key') || '';
    if (!personalKey && (!hasProxyConfigured() || !isProxyOriginAllowed())) { openSettings(); return; }
    $('mashupRunBtn').disabled = true; $('mashupResults').innerHTML = '<div style="font-size:0.78rem;color:var(--accent);">Finding intersection books...</div>';
    try {
      const res = await callGeminiStructured(personalKey, `Recommend 3 real non-fiction books at the intersection of "${a}" and "${b}". Return JSON array {title, author, bridge}.`, MASHUP_SCHEMA, true, true);
      $('mashupResults').innerHTML = res.data.slice(0, 3).map((it) => `<button type="button" class="cont-row" data-mash-t="${escapeAttr(it.title)}" data-mash-a="${escapeAttr(it.author)}"><div class="cont-info"><div class="cont-name">${escapeHtml(it.title)}</div><div class="cont-author">By ${escapeHtml(it.author)}</div><div style="font-size:0.72rem;margin-top:3px;">${escapeHtml(it.bridge)}</div></div><span class="wave-chip accent">Open</span></button>`).join('');
      awardXp(10, 'Mashup picks ready (+10 XP)');
    } catch { $('mashupResults').innerHTML = '<div style="color:var(--danger);">Could not fetch mashup picks.</div>'; }
    finally { $('mashupRunBtn').disabled = false; }
  }

  async function runContradictionFinder() {
    const bA = $('kcContraBookA').value.trim(), bB = $('kcContraBookB').value.trim();
    if (!bA || !bB) { showToast('Enter both books'); return; }
    const personalKey = safeGet('gemini_api_key') || '';
    if (!personalKey && (!hasProxyConfigured() || !isProxyOriginAllowed())) { openSettings(); return; }
    $('kcContraRunBtn').disabled = true; $('kcContraResult').innerHTML = '<div style="font-size:0.78rem;color:var(--accent);">Comparing...</div>';
    try {
      const res = await callGeminiStructured(personalKey, `Compare "${bA}" and "${bB}". Return 4 genuine contradictions. Return JSON array {topic, book_a_view, book_b_view, when_to_pick}.`, CONTRA_SCHEMA, true, false);
      $('kcContraResult').innerHTML = res.data.map((c) => `<div class="kc-result-card"><div class="kc-result-type">Tension: ${escapeHtml(c.topic)}</div><div class="kc-result-text"><strong>${escapeHtml(bA)}:</strong> ${escapeHtml(c.book_a_view)}<br/><strong>${escapeHtml(bB)}:</strong> ${escapeHtml(c.book_b_view)}<br/><span style="color:var(--success);font-weight:700;">Rule:</span> ${escapeHtml(c.when_to_pick)}</div></div>`).join('');
      awardXp(15, 'Contradictions mapped (+15 XP)');
    } catch { $('kcContraResult').innerHTML = '<div style="color:var(--danger);">Could not analyze contradictions.</div>'; }
    finally { $('kcContraRunBtn').disabled = false; }
  }

  function renderDebateRounds() {
    const list = $('debateRoundsList'), d = getCurrentDebate();
    if (!list || !d) return;
    if ($('playDebateBtn')) $('playDebateBtn').style.display = 'inline-block';
    list.innerHTML = d.rounds.map((r, idx) => `<div class="debate-round${idx % 2 === 1 ? ' speaker-b' : ''}" id="debRound_${idx}"><div class="debate-head"><span>Round ${r.round} · ${escapeHtml(r.book)}</span><button type="button" class="wave-chip js-deb-play" data-didx="${idx}">▶ Play</button></div><div style="font-size:0.82rem;font-weight:800;">${escapeHtml(r.tag || '')}</div><div class="debate-text">${escapeHtml(r.argument)}</div></div>`).join('');
  }

  async function generateDebate(bookAOverride, bookBOverride, topicOverride) {
    const bookA = bookAOverride || $('debateBookA').value.trim();
    const bookB = bookBOverride || $('debateBookB').value.trim();
    const topic = topicOverride || ($('debateTopic') && $('debateTopic').value.trim()) || 'Core clash';
    if (!bookA || !bookB) { showToast('Enter both books'); return; }
    const personalKey = safeGet('gemini_api_key') || '';
    if (!personalKey && (!hasProxyConfigured() || !isProxyOriginAllowed())) { openSettings(); return; }
    const rc = parseInt(($('debateLengthSelect') && $('debateLengthSelect').value) || '6', 10) || 6;
    const vp = (($('debateVoicePairSelect') && $('debateVoicePairSelect').value) || 'Orus|Kore').split('|');
    if ($('startDebateBtn')) $('startDebateBtn').disabled = true;
    if ($('debateStatus')) $('debateStatus').textContent = 'Generating debate...';
    try {
      const res = await callGeminiStructured(personalKey, `Create ${rc}-round debate between "${bookA}" (odd) and "${bookB}" (even). Topic: "${topic}". Return JSON array {round,speaker,book,tag,argument}.`, DEBATE_SCHEMA, true, true);
      const deb = { id: `${slugKey(bookA)}_vs_${slugKey(bookB)}_${Date.now().toString(36)}`, bookA, bookB, topic, voiceA: vp[0] || 'Orus', voiceB: vp[1] || 'Kore', rounds: res.data.slice(0, rc), createdAt: Date.now() };
      setCurrentDebate(deb);
      await idbPut('debates', deb);
      renderDebateRounds();
      awardXp(25, 'Debate ready (+25 XP)');
    } catch { if ($('debateStatus')) $('debateStatus').textContent = 'Failed to generate debate.'; }
    finally { if ($('startDebateBtn')) $('startDebateBtn').disabled = false; }
  }

  async function conveneCouncil() {
    const dilemma = $('councilDilemmaInput').value.trim();
    if (!dilemma) { showToast('Enter your dilemma'); return; }
    const personalKey = safeGet('gemini_api_key') || '';
    if (!personalKey && (!hasProxyConfigured() || !isProxyOriginAllowed())) { openSettings(); return; }
    $('askCouncilBtn').disabled = true; $('councilStatus').textContent = 'Convening council...';
    try {
      const res = await callGeminiStructured(personalKey, `Convene 3-Author Council for: "${dilemma}". Seats: ${$('councilSeatIn1').value} | ${$('councilSeatIn2').value} | ${$('councilSeatIn3').value}. Tone: ${$('councilToneSelect').value}. Return JSON {seats:[{author,book,stance,advice,risk_to_watch}],consensus,first_step}.`, COUNCIL_SCHEMA, false, true);
      const c = { id: `coun_${Date.now().toString(36)}`, seats: (res.data.seats || []).slice(0, 3), consensus: res.data.consensus || '', first_step: res.data.first_step || '' };
      setCurrentCouncil(c);
      $('playCouncilBtn').style.display = 'inline-block';
      $('councilStatus').textContent = 'Ready.';
      $('councilResultsList').innerHTML = c.seats.map((it, idx) => `<div class="quiz-rec-card" id="councilSeatCard_${idx}"><div class="book-meta"><span>Seat ${idx + 1} · ${COUNCIL_VOICES[idx]}</span><button type="button" class="wave-chip js-coun-play" data-cidx="${idx}">▶</button></div><div class="book-title">${escapeHtml(it.author)}</div><div class="quiz-rec-why">${escapeHtml(it.advice)}</div><div class="quiz-rec-tip"><strong>Watch out:</strong> ${escapeHtml(it.risk_to_watch)}</div></div>`).join('');
      $('councilConsensusBox').innerHTML = `<div class="verdict-box show"><strong style="color:var(--success);">Consensus</strong><div style="font-size:0.85rem;margin:4px 0 7px;">${escapeHtml(c.consensus)}</div><div class="quiz-rec-tip"><strong>24h Step:</strong> ${escapeHtml(c.first_step)}</div></div>`;
      awardXp(15, 'Council ready (+15 XP)');
    } catch { $('councilStatus').textContent = 'Failed to convene council.'; }
    finally { $('askCouncilBtn').disabled = false; }
  }

  function renderChallengesAndInsights() {
    const st = getReadingStats(), p = getProfile(), exps = getExperiments();
    if ($('challengesList')) {
      const ch = [
        { name: '3 Books Explored', cur: p.history.length, goal: 3 },
        { name: '5 Action Lab Wins', cur: st.expsDone || 0, goal: 5 },
        { name: '10 Memory Checks', cur: st.reviewsDone || 0, goal: 10 },
        { name: '3 Focus Sprints', cur: st.sprintsDone || 0, goal: 3 }
      ];
      $('challengesList').innerHTML = ch.map((c) => {
        const done = c.cur >= c.goal, pct = Math.min(100, Math.round((c.cur / c.goal) * 100));
        return `<div style="background:var(--surface-inset);border:1px solid ${done ? 'var(--success)' : 'var(--border-strong)'};border-radius:12px;padding:9px 10px;"><div style="font-size:0.74rem;font-weight:800;">${done ? '✓ ' : ''}${escapeHtml(c.name)}</div><div style="height:5px;background:var(--surface);border-radius:99px;overflow:hidden;margin:6px 0 3px;"><div style="height:100%;width:${pct}%;background:${done ? 'var(--success)' : 'var(--accent)'};"></div></div><div style="font-size:0.6rem;color:var(--muted);">${Math.min(c.cur, c.goal)} / ${c.goal}</div></div>`;
      }).join('');
    }
    if ($('eraTimelineWrap')) {
      const books = p.history.length ? p.history.slice(0, 12) : CLASSIC_BOOKS.slice(0, 6);
      $('eraTimelineWrap').innerHTML = books.map((b) => `<div class="era-card"><div class="era-lbl">${escapeHtml(BOOK_ERAS[String(b.title || '').toLowerCase().trim()] || 'Modern Non-Fiction')}</div><div style="font-family:var(--display-font);font-size:0.84rem;font-weight:800;margin-top:3px;">${escapeHtml(b.title)}</div><div style="font-size:0.66rem;color:var(--muted);">${escapeHtml(b.author || 'Unknown')}</div></div>`).join('');
    }
    if ($('bookRoiList')) {
      const map = {};
      exps.forEach((x) => { if (x.done && x.roi > 0) { const k = x.book || 'Personal'; if (!map[k]) map[k] = { sum: 0, n: 0 }; map[k].sum += x.roi; map[k].n++; } });
      const ranked = Object.keys(map).map((k) => ({ book: k, avg: (map[k].sum / map[k].n).toFixed(1), n: map[k].n })).sort((a, b) => b.avg - a.avg);
      $('bookRoiList').innerHTML = ranked.length ? ranked.slice(0, 5).map((r, i) => `<div style="display:flex;justify-content:space-between;padding:7px 10px;background:var(--surface-inset);border:1px solid var(--border);border-radius:10px;"><span style="color:var(--text);font-weight:700;">#${i + 1} ${escapeHtml(r.book)}</span><span style="color:#f59e0b;font-weight:800;">★ ${r.avg}/5 (${r.n})</span></div>`).join('') : '<span>Rate completed Action Lab wins (1–5) to build your highest-ROI leaderboard.</span>';
    }
  }

  return {
    toggleTrackDayComplete, renderTracksLab, renderTrackRoadmap, syncTrackViewModeUI,
    getFilteredCasesRows, renderSketchbookGrid, renderCasesList, syncCasesViewModeUI,
    extractCasesForBook, renderMindmapView, buildMindmapForBook,
    renderStoryboardSlide, pushDoodleUndo, undoDoodleStroke, openDoodleModal,
    runModernRealityCheck, toggleLineageDrawer, openGlossaryModal,
    drawWrappedSlide, runBookComparison, runBookMashup, runContradictionFinder,
    renderDebateRounds, generateDebate, conveneCouncil, renderChallengesAndInsights
  };
}
