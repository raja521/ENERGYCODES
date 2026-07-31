/* ==========================================================================
   Minimal PDF writer.

   The report screen offers a downloadable summary. Rather than fake it with a
   renamed text file, this emits a real (if plain) PDF 1.4 document — Letter
   page, Helvetica, automatic pagination — so the demo's "Download PDF" button
   produces something that actually opens in Preview, Acrobat and Chrome.

   It is deliberately a stub: core fonts only, no images, no embedded fonts,
   no compression. Text is folded to WinAnsi-safe ASCII before it is written.
   ========================================================================== */

const PAGE = { w: 612, h: 792, margin: 54 };
const CONTENT_W = PAGE.w - PAGE.margin * 2;

/* Approximate Helvetica advance widths as a fraction of font size. Good
   enough for line wrapping and cell truncation at these sizes. */
const AVG = { regular: 0.5, bold: 0.545 };

const SUBSTITUTIONS = {
  '–': '-', '—': '-', '−': '-', '‘': "'", '’': "'",
  '“': '"', '”': '"', '·': '-', '•': '-', '…': '...',
  '×': 'x', '≥': '>=', '≤': '<=', '°': ' deg', ' ': ' '
};

function ascii(value) {
  return String(value ?? '')
    .replace(/[–—−‘’“”·•…×≥≤° ]/g,
      ch => SUBSTITUTIONS[ch])
    .replace(/[^\x20-\x7E]/g, '');
}

function escapeText(value) {
  return ascii(value)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function textWidth(value, size, bold) {
  return ascii(value).length * size * (bold ? AVG.bold : AVG.regular);
}

function wrap(value, size, maxWidth, bold) {
  const perChar = size * (bold ? AVG.bold : AVG.regular);
  const maxChars = Math.max(8, Math.floor(maxWidth / perChar));
  const words = ascii(value).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';

  words.forEach(word => {
    const candidate = line ? `${line} ${word}` : word;
    if (candidate.length <= maxChars) { line = candidate; return; }
    if (line) lines.push(line);
    /* A single word longer than the measure is hard-split rather than
       overflowing the margin. */
    let rest = word;
    while (rest.length > maxChars) {
      lines.push(rest.slice(0, maxChars - 1) + '-');
      rest = rest.slice(maxChars - 1);
    }
    line = rest;
  });

  if (line) lines.push(line);
  return lines.length ? lines : [''];
}

function truncate(value, size, maxWidth, bold) {
  const text = ascii(value);
  if (textWidth(text, size, bold) <= maxWidth) return text;
  const perChar = size * (bold ? AVG.bold : AVG.regular);
  const maxChars = Math.max(1, Math.floor(maxWidth / perChar) - 3);
  return `${text.slice(0, maxChars).trimEnd()}...`;
}

/* ---------------------------------------------------------------- writer -- */

const INK = {
  heading: '0.07 0.09 0.11',
  body:    '0.11 0.13 0.16',
  muted:   '0.38 0.43 0.48',
  brand:   '0.11 0.36 0.67',
  rule:    '0.84 0.87 0.90'
};

class Writer {
  constructor() {
    this.pages = [];
    this.ops = null;
    this.y = 0;
    this.newPage();
  }

  newPage() {
    this.ops = [];
    this.pages.push(this.ops);
    this.y = PAGE.h - PAGE.margin;
  }

  /* Reserve vertical space, breaking to a new page when the block would run
     into the footer band. */
  reserve(height) {
    if (this.y - height < PAGE.margin + 26) this.newPage();
  }

  text(value, { x = PAGE.margin, size = 10.5, bold = false, color = INK.body } = {}) {
    const font = bold ? '/F2' : '/F1';
    this.ops.push(
      `BT ${color} rg ${font} ${size} Tf 1 0 0 1 ${x.toFixed(2)} ${this.y.toFixed(2)} Tm (${escapeText(value)}) Tj ET`
    );
  }

  rect(x, y, w, h, color) {
    this.ops.push(`${color} rg ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  }

  paragraph(value, { size = 10.5, bold = false, color = INK.body, lead = 14, gap = 8, indent = 0 } = {}) {
    const lines = wrap(value, size, CONTENT_W - indent, bold);
    lines.forEach(line => {
      this.reserve(lead);
      this.text(line, { x: PAGE.margin + indent, size, bold, color });
      this.y -= lead;
    });
    this.y -= gap;
  }

  heading(value) {
    this.reserve(30);
    this.y -= 6;
    this.paragraph(value, { size: 12.5, bold: true, color: INK.brand, lead: 16, gap: 6 });
  }

  rule() {
    this.reserve(10);
    this.y -= 4;
    this.rect(PAGE.margin, this.y, CONTENT_W, 0.8, INK.rule);
    this.y -= 10;
  }

  bullets(items) {
    items.forEach(item => {
      const lines = wrap(item, 10.5, CONTENT_W - 14, false);
      lines.forEach((line, i) => {
        this.reserve(14);
        if (i === 0) this.text('-', { x: PAGE.margin + 2, size: 10.5, color: INK.muted });
        this.text(line, { x: PAGE.margin + 14, size: 10.5 });
        this.y -= 14;
      });
    });
    this.y -= 6;
  }

  keyValues(pairs) {
    const labelW = 190;
    pairs.forEach(([label, value]) => {
      const lines = wrap(value, 10.5, CONTENT_W - labelW, false);
      this.reserve(lines.length * 14);
      this.text(truncate(label, 10.5, labelW - 10, true), { size: 10.5, bold: true });
      lines.forEach((line, i) => {
        if (i > 0) this.y -= 14;
        this.text(line, { x: PAGE.margin + labelW, size: 10.5, color: INK.body });
      });
      this.y -= 15;
    });
    this.y -= 4;
  }

  table(columns, rows, weights) {
    const total = weights.reduce((a, b) => a + b, 0);
    const widths = weights.map(w => (w / total) * CONTENT_W);
    const xs = widths.reduce((acc, w, i) => {
      acc.push(i === 0 ? PAGE.margin : acc[i - 1] + widths[i - 1]);
      return acc;
    }, []);

    const header = () => {
      this.reserve(28);
      this.rect(PAGE.margin, this.y - 5, CONTENT_W, 17, '0.94 0.96 0.98');
      columns.forEach((col, i) => {
        this.text(truncate(col, 9, widths[i] - 8, true), { x: xs[i] + 4, size: 9, bold: true, color: INK.heading });
      });
      this.y -= 20;
    };

    header();
    rows.forEach(row => {
      if (this.y - 15 < PAGE.margin + 26) { this.newPage(); header(); }
      row.forEach((cell, i) => {
        this.text(truncate(cell, 9.5, widths[i] - 8, false), { x: xs[i] + 4, size: 9.5, color: INK.body });
      });
      this.y -= 5;
      this.rect(PAGE.margin, this.y, CONTENT_W, 0.5, INK.rule);
      this.y -= 10;
    });
    this.y -= 6;
  }

  /* Page numbers can only be written once the total is known. */
  finish(footerText) {
    this.pages.forEach((ops, i) => {
      const label = `${footerText}  |  Page ${i + 1} of ${this.pages.length}`;
      ops.push(
        `${INK.rule} rg ${PAGE.margin} ${PAGE.margin + 14} ${CONTENT_W} 0.5 re f`,
        `BT ${INK.muted} rg /F1 8.5 Tf 1 0 0 1 ${PAGE.margin} ${PAGE.margin} Tm (${escapeText(label)}) Tj ET`
      );
    });
    return this.pages;
  }
}

/* ------------------------------------------------------------- serialise -- */

function serialize(pages) {
  const objects = [];              /* 1-indexed; index 0 stays empty */
  const first = 5;                 /* 1 catalog, 2 pages, 3 F1, 4 F2 */
  const kids = pages.map((_, i) => `${first + i * 2} 0 R`).join(' ');

  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[2] = `<< /Type /Pages /Kids [${kids}] /Count ${pages.length} >>`;
  objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
  objects[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';

  pages.forEach((ops, i) => {
    const pageObj = first + i * 2;
    const streamObj = pageObj + 1;
    objects[pageObj] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE.w} ${PAGE.h}] ` +
      `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${streamObj} 0 R >>`;
    const stream = ops.join('\n');
    objects[streamObj] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
  });

  /* Byte offsets equal string offsets because every byte written is ASCII. */
  let out = '%PDF-1.4\n';
  const offsets = [];
  for (let i = 1; i < objects.length; i += 1) {
    offsets[i] = out.length;
    out += `${i} 0 obj\n${objects[i]}\nendobj\n`;
  }

  const xref = out.length;
  const size = objects.length;
  out += `xref\n0 ${size}\n0000000000 65535 f \n`;
  for (let i = 1; i < size; i += 1) {
    out += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  out += `trailer\n<< /Size ${size} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return out;
}

/* ------------------------------------------------------------------ api -- */

/* doc = {
     title, subtitle, meta: [[label, value]], footer,
     blocks: [ {heading} | {paragraph} | {bullets} | {keyValues} | {table} | {rule} ]
   } */
export function buildPdf(doc) {
  const w = new Writer();

  w.y -= 6;
  w.paragraph(doc.title, { size: 19, bold: true, color: INK.heading, lead: 24, gap: 2 });
  if (doc.subtitle) {
    w.paragraph(doc.subtitle, { size: 11, color: INK.muted, lead: 15, gap: 6 });
  }
  w.rule();

  if (doc.meta?.length) {
    w.keyValues(doc.meta);
    w.rule();
  }

  (doc.blocks || []).forEach(block => {
    if (block.heading) w.heading(block.heading);
    if (block.paragraph) w.paragraph(block.paragraph);
    if (block.bullets) w.bullets(block.bullets);
    if (block.keyValues) w.keyValues(block.keyValues);
    if (block.table) w.table(block.table.columns, block.table.rows, block.table.weights);
    if (block.rule) w.rule();
  });

  return serialize(w.finish(doc.footer || 'Sample data - demonstration build'));
}
