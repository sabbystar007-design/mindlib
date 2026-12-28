// js/export.js — PDF, EPUB, 9:16 Carousel, Wrapped Digest, Anki CSV, Obsidian MD, .ics & Sketchbook Exporters
import { EXPORT_PALETTES } from './data.js';

export function cleanDisplayText(s) {
  return String(s || '').replace(/[*_#`]+/g, '').replace(/[ \t]+/g, ' ').trim();
}

export function escapeXml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

export function slugKey(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 60);
}

export function hexToRgb(hex) {
  const n = parseInt(String(hex || '#38bdf8').replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function blendRgb(rgb, base, w) {
  return [
    Math.round(base[0] * (1 - w) + rgb[0] * w),
    Math.round(base[1] * (1 - w) + rgb[1] * w),
    Math.round(base[2] * (1 - w) + rgb[2] * w)
  ];
}

export function pdfSafeText(s) {
  return String(s || '')
    .replace(/[“”]/g, '"').replace(/[‘’]/g, "'")
    .replace(/[—–]/g, '-').replace(/…/g, '...')
    .replace(/[▪▸]/g, '\u2022').replace(/[*_#`]/g, '')
    .replace(/[^\x09\x0A\x0D\x20-\x7E\u00A0-\u00FF\u2022]/g, '');
}

export function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    if (a.parentNode) a.parentNode.removeChild(a);
    URL.revokeObjectURL(url);
  }, 1800);
}

export function getPaletteById(palId) {
  return EXPORT_PALETTES.find((p) => p.id === palId) || EXPORT_PALETTES[0];
}

export function wrapCanvasLines(ctx, text, maxW, maxLines) {
  const words = cleanDisplayText(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (let i = 0; i < words.length; i++) {
    const t = cur + words[i] + ' ';
    if (ctx.measureText(t).width > maxW && cur) {
      lines.push(cur.trim());
      cur = words[i] + ' ';
      if (maxLines && lines.length >= maxLines) return lines;
    } else cur = t;
  }
  if (cur.trim()) lines.push(cur.trim());
  return lines;
}

export function makeQrDataUrl(url, size = 180) {
  if (!window.QRious || !url) return '';
  try {
    const tmp = document.createElement('canvas');
    new window.QRious({ element: tmp, value: url, size, background: '#ffffff', foreground: '#0b101a', level: 'M' });
    return tmp.toDataURL('image/png');
  } catch { return ''; }
}

export function stampQrOnCanvas(canvas, url, x, y, size) {
  if (!window.QRious || !url) return;
  try {
    const tmp = document.createElement('canvas');
    new window.QRious({ element: tmp, value: url, size, background: '#ffffff', foreground: '#0b101a', level: 'M' });
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 10, y - 10, size + 20, size + 20);
    ctx.drawImage(tmp, x, y, size, size);
  } catch {}
}

export function stampQrOnPdf(doc, url, x, y, size) {
  const dUrl = makeQrDataUrl(url, 180);
  if (dUrl) {
    try { doc.addImage(dUrl, 'PNG', x, y, size, size); } catch {}
  }
}

export function getPdfColors(palId, pdfStyle, accentFallback) {
  if (pdfStyle === 'print') {
    return { isDark: false, bg: [255, 255, 255], surf: [245, 245, 247], ink: [20, 22, 26], muted: [95, 100, 112], acc: [24, 24, 28], border: [200, 204, 212] };
  }
  const pal = getPaletteById(palId);
  return {
    isDark: Boolean(pal.isDark),
    bg: hexToRgb(pal.bg),
    surf: hexToRgb(pal.surface || pal.bg),
    ink: hexToRgb(pal.ink),
    muted: hexToRgb(pal.muted || pal.ink),
    acc: hexToRgb(pal.accent || accentFallback),
    border: pal.isDark
      ? blendRgb(hexToRgb(pal.accent), hexToRgb(pal.bg), 0.32)
      : blendRgb(hexToRgb(pal.ink), hexToRgb(pal.bg), 0.18)
  };
}

export function fillPdfPageBg(doc, c) {
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();
  doc.setFillColor(c.bg[0], c.bg[1], c.bg[2]);
  doc.rect(0, 0, w, h, 'F');
}

export function addStyledPdfPage(doc, c) {
  doc.addPage('a4', 'portrait');
  fillPdfPageBg(doc, c);
  return 58;
}

export function drawPdfCoverPage(doc, opts) {
  const { palId, pdfStyle, borderStyle, includeQr, accentHex, kicker, title, subtitle, deepUrl } = opts;
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 48;
  const maxW = pageW - margin * 2;
  const c = getPdfColors(palId, pdfStyle, accentHex);

  fillPdfPageBg(doc, c);
  let y = 62;

  if (pdfStyle === 'magazine') {
    const topH = Math.round(pageH * 0.42);
    doc.setFillColor(c.surf[0], c.surf[1], c.surf[2]); doc.rect(0, 0, pageW, topH, 'F');
    doc.setFillColor(c.acc[0], c.acc[1], c.acc[2]); doc.rect(0, topH, pageW, 6, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(c.acc[0], c.acc[1], c.acc[2]);
    doc.text(pdfSafeText(kicker), margin, 74);
    let ty = 116;
    doc.setFontSize(26); doc.setTextColor(c.ink[0], c.ink[1], c.ink[2]);
    doc.splitTextToSize(pdfSafeText(title), maxW).slice(0, 4).forEach((ln) => { doc.text(ln, margin, ty); ty += 32; });
    y = topH + 46;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(12); doc.setTextColor(c.muted[0], c.muted[1], c.muted[2]);
    doc.splitTextToSize(pdfSafeText(subtitle), maxW).forEach((ln) => { doc.text(ln, margin, y); y += 18; });
    if (includeQr && deepUrl) stampQrOnPdf(doc, deepUrl, margin, pageH - 138, 72);
    return y + 20;
  }

  doc.setFillColor(c.acc[0], c.acc[1], c.acc[2]);
  doc.rect(0, 0, pageW, pdfStyle === 'print' ? 3 : 10, 'F');
  if (pdfStyle !== 'print') {
    doc.setDrawColor(c.border[0], c.border[1], c.border[2]);
    doc.setLineWidth(0.9);
    doc.rect(22, 22, pageW - 44, pageH - 44, 'S');
    if (borderStyle === 'double') {
      doc.setDrawColor(c.acc[0], c.acc[1], c.acc[2]);
      doc.setLineWidth(0.6);
      doc.rect(28, 28, pageW - 56, pageH - 56, 'S');
    } else if (borderStyle === 'corners') {
      doc.setDrawColor(c.acc[0], c.acc[1], c.acc[2]);
      doc.setLineWidth(2.2);
      const cl = 26, p = 22;
      [[p, p, 1, 1], [pageW - p, p, -1, 1], [p, pageH - p, 1, -1], [pageW - p, pageH - p, -1, -1]].forEach((q) => {
        doc.line(q[0], q[1], q[0] + cl * q[2], q[1]);
        doc.line(q[0], q[1], q[0], q[1] + cl * q[3]);
      });
    }
  }

  doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.setTextColor(c.acc[0], c.acc[1], c.acc[2]);
  doc.text(pdfSafeText(kicker), margin, y); y += 26;
  const qrOffset = (includeQr && deepUrl) ? 76 : 0;
  doc.setFont(pdfStyle === 'print' ? 'times' : 'helvetica', 'bold'); doc.setFontSize(20);
  doc.setTextColor(c.ink[0], c.ink[1], c.ink[2]);
  doc.splitTextToSize(pdfSafeText(title), maxW - qrOffset).forEach((ln) => { doc.text(ln, margin, y); y += 25; });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10.5); doc.setTextColor(c.muted[0], c.muted[1], c.muted[2]);
  doc.splitTextToSize(pdfSafeText(subtitle), maxW - qrOffset).forEach((ln) => { doc.text(ln, margin, y); y += 15; });
  if (includeQr && deepUrl) stampQrOnPdf(doc, deepUrl, pageW - 108, 42, 60);
  y += 8;
  doc.setDrawColor(c.acc[0], c.acc[1], c.acc[2]); doc.setLineWidth(1.2);
  doc.line(margin, y, pageW - margin, y);
  return y + 24;
}

export function renderPdfSectionStyled(doc, opts) {
  const { margin, idx, label, title, content, palId, pdfStyle, accentHex } = opts;
  let y = opts.y;
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const maxW = pageW - margin * 2;
  const c = getPdfColors(palId, pdfStyle, accentHex);

  if (y > pageH - 165) y = addStyledPdfPage(doc, c);

  if (pdfStyle === 'swiss') {
    doc.setFont('helvetica', 'bold'); doc.setFontSize(32); doc.setTextColor(c.border[0], c.border[1], c.border[2]);
    doc.text(String(idx + 1).padStart(2, '0'), margin, y + 6);
    doc.setFontSize(12.5); doc.setTextColor(c.ink[0], c.ink[1], c.ink[2]);
    doc.splitTextToSize(pdfSafeText(title), maxW - 48).forEach((ln) => { doc.text(ln, margin + 46, y); y += 16; });
    y += 4; doc.setDrawColor(c.acc[0], c.acc[1], c.acc[2]); doc.setLineWidth(0.8);
    doc.line(margin, y, pageW - margin, y); y += 13;
  } else if (pdfStyle === 'cornell') {
    const cueW = 122, bodyX = margin + cueW + 14, bodyW = maxW - cueW - 14, startY = y;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(8.2); doc.setTextColor(c.acc[0], c.acc[1], c.acc[2]);
    doc.splitTextToSize(pdfSafeText((label || (`SECTION ${idx + 1}`)).toUpperCase()), cueW).forEach((ln) => { doc.text(ln, margin, y); y += 12; });
    doc.setTextColor(c.ink[0], c.ink[1], c.ink[2]); doc.setFontSize(9.5);
    doc.splitTextToSize(pdfSafeText(title), cueW).forEach((ln) => { doc.text(ln, margin, y); y += 13; });
    let ry = startY;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9.8); doc.setTextColor(c.ink[0], c.ink[1], c.ink[2]);
    doc.splitTextToSize(pdfSafeText(content || '').replace(/([^\n])\s*(\u2022)\s+/g, '$1\n$2 '), bodyW).forEach((ln) => {
      if (ry > pageH - 58) ry = addStyledPdfPage(doc, c);
      doc.text(ln, bodyX, ry); ry += 14;
    });
    const endY = Math.max(y, ry) + 8;
    doc.setDrawColor(c.border[0], c.border[1], c.border[2]); doc.setLineWidth(0.5);
    for (let ly = y + 12; ly < endY - 10; ly += 16) doc.line(margin, ly, margin + cueW - 4, ly);
    doc.setLineWidth(0.6); doc.line(margin + cueW + 6, startY - 8, margin + cueW + 6, endY - 4);
    doc.line(margin, endY, pageW - margin, endY);
    return endY + 14;
  } else if (pdfStyle === 'executive') {
    const firstSent = (pdfSafeText(content || '').split(/[.!?]/)[0] || title).slice(0, 128);
    doc.setFillColor(c.surf[0], c.surf[1], c.surf[2]); doc.rect(margin, y - 10, maxW, 28, 'F');
    doc.setFillColor(c.acc[0], c.acc[1], c.acc[2]); doc.rect(margin, y - 10, 4, 28, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(8.2); doc.setTextColor(c.acc[0], c.acc[1], c.acc[2]);
    doc.text('TL;DR: ' + firstSent, margin + 10, y + 6); y += 28;
    doc.setFontSize(12); doc.setTextColor(c.ink[0], c.ink[1], c.ink[2]);
    doc.text(pdfSafeText(`${idx + 1}. ${title}`), margin, y); y += 16;
  } else {
    if (label) {
      doc.setFont('helvetica', 'bold'); doc.setFontSize(8.2); doc.setTextColor(c.acc[0], c.acc[1], c.acc[2]);
      doc.text(pdfSafeText(label.toUpperCase()), margin, y); y += 13;
    }
    doc.setFont(pdfStyle === 'print' ? 'times' : 'helvetica', 'bold'); doc.setFontSize(12.5);
    doc.setTextColor(c.ink[0], c.ink[1], c.ink[2]);
    doc.splitTextToSize(pdfSafeText((label ? '' : (`${idx + 1}. `)) + title), maxW).forEach((tl) => {
      if (y > pageH - 64) y = addStyledPdfPage(doc, c);
      doc.text(tl, margin, y); y += 16;
    });
  }

  doc.setFont(pdfStyle === 'print' ? 'times' : 'helvetica', 'normal'); doc.setFontSize(10.1);
  doc.setTextColor(c.ink[0], c.ink[1], c.ink[2]);
  doc.splitTextToSize(pdfSafeText(content || '').replace(/([^\n])\s*(\u2022)\s+/g, '$1\n$2 '), maxW).forEach((ln) => {
    if (y > pageH - 58) y = addStyledPdfPage(doc, c);
    doc.text(ln, margin, y); y += 14.5;
  });
  return y + 16;
}

export function finalizePdfFooters(doc, margin, runningTitle, palId, pdfStyle) {
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const total = doc.internal.getNumberOfPages();
  const c = getPdfColors(palId, pdfStyle, '#38bdf8');
  for (let pg = 1; pg <= total; pg++) {
    doc.setPage(pg);
    if (pg > 1 && runningTitle) {
      doc.setFont('helvetica', 'normal'); doc.setFontSize(7.8); doc.setTextColor(c.muted[0], c.muted[1], c.muted[2]);
      doc.text(pdfSafeText(runningTitle).slice(0, 62), margin, 28);
    }
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(c.muted[0], c.muted[1], c.muted[2]);
    doc.text('SUAESTHETIC  \u2022  MINDLIB', margin, pageH - 30);
    doc.text(`Page ${pg} of ${total}`, pageW - margin, pageH - 30, { align: 'right' });
  }
}

export function formatEpubSectionHtml(contentText) {
  return String(contentText || '')
    .replace(/([^\n])\s*([•▪▸])\s+/g, '$1\n$2 ')
    .split(/\n+/)
    .map((ln) => {
      const t = cleanDisplayText(ln.replace(/^(?:[•▪▸]|[-–—])\s+/, ''));
      if (!t) return '';
      if (/^(?:golden line|rule)\s*:/i.test(t)) return `<blockquote class="golden">${escapeXml(t)}</blockquote>`;
      if (/^mirror\s*:/i.test(t)) return `<p class="mirror">${escapeXml(t)}</p>`;
      if (/^move\s*:/i.test(t)) return `<p class="move">&#10003; ${escapeXml(t)}</p>`;
      return `<p>${escapeXml(t)}</p>`;
    })
    .filter(Boolean).join('\n');
}

export async function generateAndDownloadEpub({ title, author, chapters, palId, includeQr, deepUrl, coverSvgFn, genreId, onStatus }) {
  if (!window.JSZip) { if (onStatus) onStatus('EPUB library still loading — retry in 2s'); return; }
  const cleanChapters = Array.isArray(chapters) ? chapters.filter((c) => c && c.content) : [];
  if (!cleanChapters.length) { if (onStatus) onStatus('No content ready to export'); return; }

  const pal = getPaletteById(palId);
  const zip = new window.JSZip();
  const uid = `mindlib-${slugKey(title)}-${Date.now()}`;
  if (onStatus) onStatus(`Building ${pal.isDark ? 'Dark' : 'Light'} EPUB ebook...`);

  zip.file('mimetype', 'application/epub+zip', { compression: 'STORE' });
  zip.folder('META-INF').file('container.xml', '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>');
  const oebps = zip.folder('OEBPS');
  oebps.file('style.css', `body{font-family:Georgia,serif;line-height:1.68;margin:6%;background:${pal.bg};color:${pal.ink};}h1,h2{font-family:sans-serif;color:${pal.accent};line-height:1.25;}.kicker{font-family:sans-serif;font-size:0.75em;text-transform:uppercase;letter-spacing:0.12em;color:${pal.accent};font-weight:bold;}.mirror{background:${pal.surface};border-left:3px solid ${pal.accent};padding:0.6em 0.9em;}.golden{font-style:italic;font-weight:bold;border-left:4px solid ${pal.accent};padding:0.6em 0.9em;margin:1em 0;background:${pal.surface};}.move{border:1px solid #16a34a;padding:0.55em 0.8em;border-radius:6px;}.cp{background:${pal.surface};border-left:3px solid #e11d48;padding:0.55em 0.8em;margin-top:1em;font-size:0.92em;}.qr-wrap{text-align:center;margin-top:2em;}`);

  const manifest = ['<item id="css" href="style.css" media-type="text/css"/>', '<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>', '<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>'];
  const spine = [], navPoints = [], navLis = [];

  if (typeof coverSvgFn === 'function') {
    const coverB64 = await new Promise((resolve) => {
      const svgStr = coverSvgFn(title, author, pal.accent, genreId);
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas'); c.width = 600; c.height = 840;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0, 600, 840);
        ctx.fillStyle = pal.isDark ? 'rgba(8,10,14,0.68)' : 'rgba(248,245,239,0.88)';
        ctx.fillRect(0, 560, 600, 280);
        ctx.fillStyle = pal.isDark ? '#f8fafc' : '#16181d';
        ctx.textAlign = 'center'; ctx.font = 'bold 34px sans-serif';
        let yT = 626;
        wrapCanvasLines(ctx, title || 'MindLib', 520, 3).forEach((ln) => { ctx.fillText(ln, 300, yT); yT += 40; });
        ctx.fillStyle = pal.accent; ctx.font = '600 22px sans-serif';
        ctx.fillText(String(author || 'SUAESTHETIC').slice(0, 36), 300, Math.min(768, yT + 14));
        ctx.fillStyle = pal.isDark ? 'rgba(255,255,255,0.6)' : 'rgba(20,22,28,0.55)'; ctx.font = '700 15px sans-serif';
        ctx.fillText('MINDLIB  •  SUAESTHETIC', 300, 812);
        resolve(c.toDataURL('image/jpeg', 0.92).split(',')[1] || '');
      };
      img.onerror = () => resolve('');
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr);
    });
    if (coverB64) {
      oebps.file('cover.jpg', coverB64, { base64: true });
      manifest.push('<item id="cover-img" href="cover.jpg" media-type="image/jpeg" properties="cover-image"/>', '<item id="cover" href="cover.xhtml" media-type="application/xhtml+xml"/>');
      oebps.file('cover.xhtml', `<?xml version="1.0" encoding="utf-8"?><!DOCTYPE html><html xmlns="http://www.w3.org/1999/xhtml"><head><title>Cover</title></head><body style="margin:0;background:${pal.bg};text-align:center;"><img src="cover.jpg" alt="Cover" style="max-width:100%;height:auto;"/></body></html>`);
      spine.push('<itemref idref="cover"/>');
    }
  }

  cleanChapters.forEach((ch, idx) => {
    const fid = `ch${idx + 1}`, fname = `${fid}.xhtml`;
    const cpHtml = ch.counterpoint ? `<div class="cp"><strong>Where This Fails:</strong> ${escapeXml(ch.counterpoint)}</div>` : '';
    oebps.file(fname, `<?xml version="1.0" encoding="utf-8"?><!DOCTYPE html><html xmlns="http://www.w3.org/1999/xhtml"><head><title>${escapeXml(ch.title)}</title><link rel="stylesheet" href="style.css" type="text/css"/></head><body>${ch.label ? `<div class="kicker">${escapeXml(ch.label)}</div>` : ''}<h2>${escapeXml(ch.title)}</h2>${formatEpubSectionHtml(ch.content)}${cpHtml}</body></html>`);
    manifest.push(`<item id="${fid}" href="${fname}" media-type="application/xhtml+xml"/>`);
    spine.push(`<itemref idref="${fid}"/>`);
    navPoints.push(`<navPoint id="np${idx + 1}" playOrder="${idx + 1}"><navLabel><text>${escapeXml(ch.title)}</text></navLabel><content src="${fname}"/></navPoint>`);
    navLis.push(`<li><a href="${fname}">${escapeXml(ch.title)}</a></li>`);
  });

  if (deepUrl) {
    const qrUrl = (includeQr && window.QRious) ? makeQrDataUrl(deepUrl, 180) : '';
    if (qrUrl) oebps.file('qr.png', qrUrl.split(',')[1], { base64: true });
    oebps.file('back.xhtml', `<?xml version="1.0" encoding="utf-8"?><!DOCTYPE html><html xmlns="http://www.w3.org/1999/xhtml"><head><title>Open in MindLib</title><link rel="stylesheet" href="style.css" type="text/css"/></head><body><div class="qr-wrap"><h2>Continue in MindLib</h2><p>Listen with word-synced audio &amp; equalizer art.</p>${qrUrl ? '<img src="qr.png" alt="QR" style="width:160px;height:160px;"/>' : ''}<p style="font-size:0.8em;">${escapeXml(deepUrl)}</p></div></body></html>`);
    manifest.push('<item id="back" href="back.xhtml" media-type="application/xhtml+xml"/>');
    if (qrUrl) manifest.push('<item id="qr-img" href="qr.png" media-type="image/png"/>');
    spine.push('<itemref idref="back"/>');
  }

  oebps.file('nav.xhtml', `<?xml version="1.0" encoding="utf-8"?><!DOCTYPE html><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><head><title>Table of Contents</title><link rel="stylesheet" href="style.css"/></head><body><nav epub:type="toc"><h1>Contents</h1><ol>${navLis.join('')}</ol></nav></body></html>`);
  oebps.file('toc.ncx', `<?xml version="1.0" encoding="UTF-8"?><ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1"><head><meta name="dtb:uid" content="${uid}"/></head><docTitle><text>${escapeXml(title)}</text></docTitle><navMap>${navPoints.join('')}</navMap></ncx>`);
  oebps.file('content.opf', `<?xml version="1.0" encoding="UTF-8"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="uid">${uid}</dc:identifier><dc:title>${escapeXml(title)}</dc:title><dc:creator>${escapeXml(author || 'SUAESTHETIC • MindLib')}</dc:creator><dc:publisher>SUAESTHETIC • MindLib</dc:publisher><dc:language>en</dc:language></metadata><manifest>${manifest.join('')}</manifest><spine toc="ncx">${spine.join('')}</spine></package>`);

  const blob = await zip.generateAsync({ type: 'blob', mimeType: 'application/epub+zip' });
  triggerBlobDownload(blob, `${slugKey(title) || 'mindlib_book'}.epub`);
  if (onStatus) onStatus('EPUB downloaded!');
}

export function downloadAnkiCsv(savedCards, highlights) {
  const rows = [];
  (savedCards || []).forEach((s) => rows.push([`${s.tag} (${s.book})`, s.body, 'mindlib']));
  (highlights || []).forEach((h) => rows.push([`Quote from ${h.book}`, h.text, 'highlight']));
  if (!rows.length) return false;
  const csv = rows.map((r) => r.map((cell) => `"${String(cell || '').replace(/"/g, '""').replace(/\r?\n/g, ' <br> ')}"`).join(',')).join('\n');
  triggerBlobDownload(new Blob([csv], { type: 'text/csv' }), 'mindlib_anki_deck.csv');
  return true;
}

export function downloadObsidianMarkdown({ principles, glossaryTerms, highlights, savedCards }) {
  let md = `# MindLib Vault Export\n_Exported ${new Date().toLocaleDateString()}_\n\n## Operating Principles\n`;
  (principles || []).forEach((pr) => { md += `- ${pr.text} (*${pr.book}*)\n`; });
  md += '\n## Glossary / Mental Models\n';
  (glossaryTerms || []).forEach((g) => { md += `- **${g.term}**: ${g.definition} (*${g.book}*)\n`; });
  md += '\n## Highlights\n';
  (highlights || []).forEach((h) => { md += `> "${h.text}"\n— **${h.book}** (${h.date || ''})\n\n`; });
  md += '## Saved Insights\n';
  (savedCards || []).forEach((s) => { md += `### ${s.tag} — *${s.book}*\n${s.body}\n\n`; });
  triggerBlobDownload(new Blob([md], { type: 'text/markdown' }), 'mindlib_vault.md');
}

export function downloadDailyReminderIcs(timeStr = '20:30') {
  const parts = String(timeStr || '20:30').split(':');
  const hh = parts[0] || '20', mm = parts[1] || '30';
  const d = new Date(), pad = (n) => String(n).padStart(2, '0');
  const ds = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SUAESTHETIC//MindLib//EN',
    'BEGIN:VEVENT', `UID:mindlib-${Date.now()}@local`, `DTSTAMP:${ds}T${hh}${mm}00`,
    `DTSTART:${ds}T${hh}${mm}00`, 'DURATION:PT15M', 'RRULE:FREQ=DAILY',
    'SUMMARY:MindLib Daily Reading Ritual', 'DESCRIPTION:1 Recall + 1 Learn + 1 Commit',
    'END:VEVENT', 'END:VCALENDAR'
  ].join('\r\n');
  triggerBlobDownload(new Blob([ics], { type: 'text/calendar' }), 'mindlib_daily_reminder.ics');
}

export function drawCarouselSlide(canvas, slide, slideNum, totalSlides, tpl, bookTitle, palId, includeQr, deepUrl) {
  const ctx = canvas.getContext('2d'), W = 1080, H = 1920, pal = getPaletteById(palId);
  ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, W, H);
  const titleSize = slide.title.length > 42 ? 46 : (slide.title.length > 26 ? 52 : 58);

  if (tpl === 'split') {
    ctx.fillStyle = pal.accent; ctx.fillRect(0, 0, W, 620);
    ctx.fillStyle = pal.bg; ctx.font = '800 30px Outfit,sans-serif';
    ctx.fillText(String(bookTitle || 'MindLib').toUpperCase().slice(0, 34), 76, 155);
    ctx.font = `800 ${titleSize}px Outfit,sans-serif`;
    let yT = 265;
    wrapCanvasLines(ctx, slide.title, 920, 4).forEach((ln) => { ctx.fillText(ln, 76, yT); yT += titleSize + 18; });
    ctx.fillStyle = pal.ink; ctx.font = '500 36px "Plus Jakarta Sans",sans-serif';
    let yB = 760;
    wrapCanvasLines(ctx, slide.content, 920, 14).forEach((ln) => { ctx.fillText(ln, 76, yB); yB += 54; });
  } else if (tpl === 'quote') {
    ctx.fillStyle = pal.accent; ctx.font = '800 220px Georgia,serif'; ctx.fillText('“', 66, 360);
    ctx.fillStyle = pal.ink; ctx.font = 'italic 700 54px Georgia,serif';
    const gm = /GOLDEN LINE:\s*([^\n]+)/i.exec(slide.content || '');
    const qStr = gm ? gm[1] : ((cleanDisplayText(slide.content).split(/[.!?]/)[0] || slide.title) + '.');
    let yQ = 490;
    wrapCanvasLines(ctx, qStr, 900, 8).forEach((ln) => { ctx.fillText(ln, 84, yQ); yQ += 76; });
    ctx.fillStyle = pal.accent; ctx.fillRect(84, yQ + 30, 180, 6);
    ctx.fillStyle = pal.ink; ctx.font = '700 36px Outfit,sans-serif';
    ctx.fillText(String(bookTitle || 'MindLib').slice(0, 38), 84, yQ + 100);
  } else {
    ctx.fillStyle = pal.accent; ctx.fillRect(76, 128, 928, 8);
    ctx.fillStyle = pal.ink; ctx.globalAlpha = 0.7; ctx.font = '700 28px sans-serif';
    ctx.fillText(String(bookTitle || 'MindLib').toUpperCase().slice(0, 40), 76, 195);
    ctx.globalAlpha = 1; ctx.fillStyle = pal.accent; ctx.font = `800 ${titleSize}px Outfit,sans-serif`;
    let yE = 285;
    wrapCanvasLines(ctx, slide.title.toUpperCase(), 920, 4).forEach((ln) => { ctx.fillText(ln, 76, yE); yE += titleSize + 14; });
    ctx.fillStyle = pal.ink; ctx.font = '400 35px "Plus Jakarta Sans",sans-serif';
    let yP = yE + 38;
    String(slide.content || '').replace(/([^\n])\s*([•▪▸])\s+/g, '$1\n$2 ').split(/\n+/).map(cleanDisplayText).filter(Boolean).forEach((para) => {
      wrapCanvasLines(ctx, para, 920, 10).forEach((ln) => { if (yP <= 1560) { ctx.fillText(ln, 76, yP); yP += 50; } });
      yP += 16;
    });
  }

  if (slideNum === totalSlides && includeQr && deepUrl) {
    stampQrOnCanvas(canvas, deepUrl, W - 266, H - 340, 190);
    ctx.fillStyle = pal.ink; ctx.globalAlpha = 0.75; ctx.font = '700 22px sans-serif'; ctx.textAlign = 'right';
    ctx.fillText('SCAN TO READ', W - 76, H - 360); ctx.textAlign = 'left'; ctx.globalAlpha = 1;
  }
  ctx.fillStyle = pal.ink; ctx.globalAlpha = 0.55; ctx.font = '700 26px sans-serif';
  ctx.fillText('SUAESTHETIC  •  MINDLIB', 76, 1810);
  ctx.textAlign = 'right'; ctx.fillText(`${slideNum} / ${totalSlides}`, W - 76, 1810);
  ctx.textAlign = 'left'; ctx.globalAlpha = 1;
}
