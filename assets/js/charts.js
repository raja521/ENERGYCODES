/* ==========================================================================
   charts.js — small dependency-free SVG chart layer.
   Every chart ships: a legend (>=2 series), a hover tooltip, keyboard
   exploration with a live-region readout, and a table-view twin.
   Charts re-render at real pixel dimensions so type never scales down.
   ========================================================================== */

const SVGNS = 'http://www.w3.org/2000/svg';

const CHART_INK = {
  primary: '#14181d',
  secondary: '#45505c',
  muted: '#626d7a',
  grid: '#e7ecf2',
  axis: '#b9c4d0',
  surface: '#ffffff'
};

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined) continue;
    el.setAttribute(k, String(v));
  }
  return el;
}

function svgText(x, y, str, attrs = {}) {
  const t = svgEl('text', Object.assign({
    x, y,
    fill: CHART_INK.muted,
    'font-size': 12,
    'font-family': 'inherit'
  }, attrs));
  t.textContent = str;
  return t;
}

const MONTH_LABELS = {
  '01': 'Jan', '02': 'Feb', '03': 'Mar', '04': 'Apr', '05': 'May', '06': 'Jun',
  '07': 'Jul', '08': 'Aug', '09': 'Sep', '10': 'Oct', '11': 'Nov', '12': 'Dec'
};

function monthShort(iso) {
  const [y, m] = iso.split('-');
  return MONTH_LABELS[m] + (m === '01' ? ' ’' + y.slice(2) : '');
}

function monthLong(iso) {
  const [y, m] = iso.split('-');
  const names = ['January','February','March','April','May','June','July',
                 'August','September','October','November','December'];
  return names[parseInt(m, 10) - 1] + ' ' + y;
}

/* --------------------------------------------------------------- scaffold -- */
/* Builds the figure wrapper shared by every chart: legend, plot shell,
   tooltip node, live region, caption, and the "Show data table" twin. */
function chartScaffold(host, opts) {
  host.innerHTML = '';

  const fig = document.createElement('figure');
  fig.className = 'chart-figure';

  if (opts.legend && opts.legend.length) {
    const legend = document.createElement('ul');
    legend.className = 'chart-legend';
    legend.setAttribute('aria-label', 'Chart legend');
    legend.style.listStyle = 'none';
    legend.style.padding = '0';
    for (const item of opts.legend) {
      const li = document.createElement('li');
      li.className = 'item';
      const key = document.createElement('span');
      key.className = 'key' + (opts.legendShape === 'square' ? ' square' : '');
      key.style.background = item.hex;
      key.setAttribute('aria-hidden', 'true');
      li.append(key, document.createTextNode(item.name));
      legend.append(li);
    }
    fig.append(legend);
  }

  const shell = document.createElement('div');
  shell.className = 'chart-shell';
  shell.setAttribute('role', 'img');
  shell.setAttribute('aria-label', opts.summary);
  if (opts.keyboard) {
    shell.tabIndex = 0;
    shell.setAttribute('aria-describedby', opts.liveId);
  }

  const tooltip = document.createElement('div');
  tooltip.className = 'chart-tooltip';
  tooltip.setAttribute('aria-hidden', 'true');
  shell.append(tooltip);
  fig.append(shell);

  const live = document.createElement('p');
  live.id = opts.liveId;
  live.className = 'visually-hidden';
  live.setAttribute('aria-live', 'polite');
  fig.append(live);

  if (opts.note) {
    const cap = document.createElement('figcaption');
    cap.className = 'chart-note';
    cap.textContent = opts.note;
    fig.append(cap);
  }

  host.append(fig);

  /* Table-view twin — the WCAG-clean equivalent of every chart. */
  const twin = document.createElement('div');
  twin.className = 'table-toggle no-print';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'btn secondary small';
  btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = icon('table', 15) + '<span>Show data table</span>';
  const panel = document.createElement('div');
  panel.hidden = true;
  panel.append(buildTable(opts.table));
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!open));
    panel.hidden = open;
    btn.querySelector('span').textContent = open ? 'Show data table' : 'Hide data table';
  });
  twin.append(btn, panel);
  host.append(twin);

  return { shell, tooltip, live };
}

function buildTable(spec) {
  const table = document.createElement('table');
  table.className = 'data';
  const caption = document.createElement('caption');
  caption.textContent = spec.caption;
  table.append(caption);

  const thead = document.createElement('thead');
  const hr = document.createElement('tr');
  spec.headers.forEach((h, i) => {
    const th = document.createElement('th');
    th.scope = 'col';
    const span = document.createElement('span');
    span.className = 'th-label';
    span.textContent = h;
    th.append(span);
    if (i > 0) th.style.textAlign = 'right';
    hr.append(th);
  });
  thead.append(hr);

  const tbody = document.createElement('tbody');
  for (const row of spec.rows) {
    const tr = document.createElement('tr');
    row.forEach((cell, i) => {
      const el = document.createElement(i === 0 ? 'th' : 'td');
      if (i === 0) el.scope = 'row';
      else { el.className = 'num'; el.style.textAlign = 'right'; }
      el.textContent = cell;
      tr.append(el);
    });
    tbody.append(tr);
  }
  table.append(thead, tbody);
  return table;
}

/* Re-render on container resize so labels stay at true size. */
function responsive(host, draw) {
  let frame = null;
  const run = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const w = host.clientWidth;
      if (w > 0) draw(w);
    });
  };
  run();
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(run);
    ro.observe(host);
    return () => ro.disconnect();
  }
  window.addEventListener('resize', run);
  return () => window.removeEventListener('resize', run);
}

/* ================================================================ line ==== */
/* Multi-series trend line. 2px lines, >=8px end markers with a 2px surface
   ring, hairline solid gridlines, leader-line end labels, crosshair hover. */
function lineChart(host, cfg) {
  const { categories, series, yMin = 0, yMax = 100, yStep = 10, unit = '%' } = cfg;

  const summary =
    `Line chart. ${cfg.title}. ${series.length} series over ${categories.length} months, ` +
    series.map(s => `${s.name} moves from ${s.values[0]}${unit} to ${s.values[s.values.length - 1]}${unit}`).join('; ') +
    '. Use the data table below for exact values.';

  const { shell, tooltip, live } = chartScaffold(host, {
    summary,
    legend: series.map(s => ({ name: s.name, hex: s.hex })),
    liveId: cfg.id + '-live',
    keyboard: true,
    note: cfg.note,
    table: {
      caption: cfg.tableCaption || cfg.title,
      headers: ['Month', ...series.map(s => s.name)],
      rows: categories.map((c, i) => [monthLong(c), ...series.map(s => s.values[i] + unit)])
    }
  });

  let active = -1;

  const teardown = responsive(host, (width) => {
    const w = Math.max(300, width);
    const isNarrow = w < 560;
    const pad = { t: 18, r: isNarrow ? 16 : 132, b: 38, l: 46 };
    const h = isNarrow ? 260 : 300;
    const plotW = w - pad.l - pad.r;
    const plotH = h - pad.t - pad.b;

    const x = i => pad.l + (plotW * i) / (categories.length - 1);
    const y = v => pad.t + plotH - ((v - yMin) / (yMax - yMin)) * plotH;

    const svg = svgEl('svg', {
      viewBox: `0 0 ${w} ${h}`, width: w, height: h,
      role: 'presentation', 'aria-hidden': 'true', style: 'overflow: visible'
    });

    /* Gridlines + y ticks */
    for (let v = yMin; v <= yMax; v += yStep) {
      svg.append(svgEl('line', {
        x1: pad.l, x2: pad.l + plotW, y1: y(v), y2: y(v),
        stroke: v === yMin ? CHART_INK.axis : CHART_INK.grid, 'stroke-width': 1
      }));
      svg.append(svgText(pad.l - 10, y(v) + 4, v + unit, {
        'text-anchor': 'end', 'font-size': 11,
        style: 'font-variant-numeric: tabular-nums'
      }));
    }

    /* X ticks — thin out on narrow widths so labels never collide. */
    const every = isNarrow ? 3 : (w < 760 ? 2 : 1);
    categories.forEach((c, i) => {
      if (i % every !== 0 && i !== categories.length - 1) return;
      svg.append(svgText(x(i), pad.t + plotH + 20, monthShort(c), {
        'text-anchor': i === 0 ? 'start' : (i === categories.length - 1 ? 'end' : 'middle'),
        'font-size': 11
      }));
    });

    /* Crosshair (hidden until hover/focus) */
    const crosshair = svgEl('line', {
      y1: pad.t, y2: pad.t + plotH,
      stroke: CHART_INK.axis, 'stroke-width': 1, opacity: 0
    });
    svg.append(crosshair);

    /* Series paths */
    for (const s of series) {
      const d = s.values.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
      svg.append(svgEl('path', {
        d, fill: 'none', stroke: s.hex, 'stroke-width': 2,
        'stroke-linejoin': 'round', 'stroke-linecap': 'round'
      }));
    }

    /* End markers: 2px surface ring keeps them legible where lines overlap. */
    for (const s of series) {
      const last = s.values.length - 1;
      svg.append(svgEl('circle', {
        cx: x(last), cy: y(s.values[last]), r: 4.5,
        fill: s.hex, stroke: CHART_INK.surface, 'stroke-width': 2
      }));
    }

    /* Selective direct labels at the end of each line, with leader lines and
       collision nudging — lines converge at the right edge. */
    if (!isNarrow) {
      const last = categories.length - 1;
      const placed = series
        .map(s => ({ s, v: s.values[last], y: y(s.values[last]) }))
        .sort((a, b) => a.y - b.y);
      const MIN_GAP = 17;
      for (let i = 1; i < placed.length; i++) {
        if (placed[i].y - placed[i - 1].y < MIN_GAP) placed[i].y = placed[i - 1].y + MIN_GAP;
      }
      for (const p of placed) {
        const lx = pad.l + plotW;
        svg.append(svgEl('path', {
          d: `M${lx + 6},${y(p.v)} L${lx + 14},${p.y}`,
          stroke: CHART_INK.axis, 'stroke-width': 1, fill: 'none'
        }));
        svg.append(svgText(lx + 19, p.y + 4, p.v + unit, {
          'font-size': 12, 'font-weight': 650, fill: CHART_INK.secondary,
          style: 'font-variant-numeric: tabular-nums'
        }));
      }
    }

    /* Hover dots layer */
    const hoverDots = series.map(s => {
      const c = svgEl('circle', {
        r: 5, fill: s.hex, stroke: CHART_INK.surface, 'stroke-width': 2, opacity: 0
      });
      svg.append(c);
      return c;
    });

    /* Full-plot capture rect — hit target far larger than the marks. */
    const capture = svgEl('rect', {
      x: pad.l - 8, y: pad.t, width: plotW + 16, height: plotH,
      fill: 'transparent', style: 'cursor: crosshair'
    });
    svg.append(capture);

    function show(i, announce) {
      active = i;
      crosshair.setAttribute('x1', x(i));
      crosshair.setAttribute('x2', x(i));
      crosshair.setAttribute('opacity', 1);
      series.forEach((s, si) => {
        hoverDots[si].setAttribute('cx', x(i));
        hoverDots[si].setAttribute('cy', y(s.values[i]));
        hoverDots[si].setAttribute('opacity', 1);
      });
      tooltip.innerHTML =
        `<div class="tt-title">${monthLong(categories[i])}</div>` +
        series.map(s =>
          `<div class="tt-row"><span class="k"><span class="swatch" style="background:${s.hex}"></span>${s.name}</span>` +
          `<span class="v">${s.values[i]}${unit}</span></div>`
        ).join('');
      tooltip.dataset.visible = 'true';
      const tw = tooltip.offsetWidth || 200;
      let left = x(i) + 14;
      if (left + tw > w) left = x(i) - tw - 14;
      tooltip.style.left = Math.max(4, left) + 'px';
      tooltip.style.top = pad.t + 'px';
      if (announce) {
        live.textContent = `${monthLong(categories[i])}: ` +
          series.map(s => `${s.name} ${s.values[i]}${unit}`).join(', ') + '.';
      }
    }

    function hide() {
      active = -1;
      crosshair.setAttribute('opacity', 0);
      hoverDots.forEach(d => d.setAttribute('opacity', 0));
      tooltip.dataset.visible = 'false';
    }

    capture.addEventListener('pointermove', ev => {
      const rect = shell.getBoundingClientRect();
      const px = ((ev.clientX - rect.left) / rect.width) * w;
      const i = Math.round(((px - pad.l) / plotW) * (categories.length - 1));
      show(Math.min(categories.length - 1, Math.max(0, i)), false);
    });
    capture.addEventListener('pointerleave', hide);

    shell.onkeydown = ev => {
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
        ev.preventDefault();
        const next = active < 0
          ? (ev.key === 'ArrowRight' ? 0 : categories.length - 1)
          : Math.min(categories.length - 1, Math.max(0, active + (ev.key === 'ArrowRight' ? 1 : -1)));
        show(next, true);
      } else if (ev.key === 'Home') { ev.preventDefault(); show(0, true); }
      else if (ev.key === 'End') { ev.preventDefault(); show(categories.length - 1, true); }
      else if (ev.key === 'Escape') { hide(); live.textContent = ''; }
    };
    shell.onblur = () => { hide(); live.textContent = ''; };

    shell.querySelector('svg')?.remove();
    shell.insertBefore(svg, tooltip);
  });

  return teardown;
}

/* ============================================================ bars (h) ==== */
/* Single-series horizontal bars: one color for every bar, value at the tip. */
function barChartH(host, cfg) {
  const { items, unit = '', color = '#2a78d6' } = cfg;
  const max = Math.max(...items.map(d => d.value));

  const summary = `Bar chart. ${cfg.title}. ` +
    items.map(d => `${d.label}: ${d.value}${unit}`).join('; ') + '.';

  const { shell, tooltip, live } = chartScaffold(host, {
    summary,
    legend: null,
    liveId: cfg.id + '-live',
    keyboard: true,
    note: cfg.note,
    table: {
      caption: cfg.tableCaption || cfg.title,
      headers: [cfg.labelHeader || 'Category', cfg.valueHeader || 'Value'],
      rows: items.map(d => [d.tableLabel || d.label, d.value + unit])
    }
  });

  let active = -1;

  return responsive(host, (width) => {
    const w = Math.max(300, width);
    const labelW = w < 560 ? 128 : 210;
    const pad = { t: 6, r: 56, b: 6, l: labelW };
    const rowH = 40, barH = 22;
    const h = pad.t + pad.b + items.length * rowH;
    const plotW = w - pad.l - pad.r;

    const svg = svgEl('svg', {
      viewBox: `0 0 ${w} ${h}`, width: w, height: h,
      role: 'presentation', 'aria-hidden': 'true'
    });

    const bars = [];
    items.forEach((d, i) => {
      const cy = pad.t + i * rowH + rowH / 2;
      const bw = Math.max(2, (d.value / max) * plotW);

      const label = svgText(pad.l - 12, cy + 4, d.label, {
        'text-anchor': 'end', 'font-size': 12.5, fill: CHART_INK.secondary
      });
      if (d.label.length > (w < 560 ? 15 : 27)) {
        label.textContent = d.label.slice(0, w < 560 ? 14 : 26) + '…';
        const title = svgEl('title');
        title.textContent = d.label;
        label.append(title);
      }
      svg.append(label);

      /* 4px rounded data-end, square at the baseline. */
      const r = 4;
      const x0 = pad.l, y0 = cy - barH / 2;
      const path = `M${x0},${y0} H${x0 + bw - r} a${r},${r} 0 0 1 ${r},${r} V${y0 + barH - r} a${r},${r} 0 0 1 ${-r},${r} H${x0} Z`;
      const bar = svgEl('path', { d: bw > 8 ? path : `M${x0},${y0} h${bw} v${barH} h${-bw} Z`, fill: color });
      svg.append(bar);
      bars.push(bar);

      svg.append(svgText(pad.l + bw + 9, cy + 5, d.value + unit, {
        'font-size': 13, 'font-weight': 650, fill: CHART_INK.primary,
        style: 'font-variant-numeric: tabular-nums'
      }));

      /* Hit target spans the whole row, not just the bar. */
      const hit = svgEl('rect', {
        x: 0, y: pad.t + i * rowH, width: w, height: rowH,
        fill: 'transparent', style: 'cursor: default'
      });
      hit.addEventListener('pointerenter', () => show(i, false));
      hit.addEventListener('pointerleave', hide);
      svg.append(hit);
    });

    svg.append(svgEl('line', {
      x1: pad.l, x2: pad.l, y1: pad.t, y2: h - pad.b,
      stroke: CHART_INK.axis, 'stroke-width': 1
    }));

    function show(i, announce) {
      active = i;
      bars.forEach((b, bi) => b.setAttribute('opacity', bi === i ? 1 : 0.45));
      const d = items[i];
      tooltip.innerHTML =
        `<div class="tt-title">${d.tableLabel || d.label}</div>` +
        `<div class="tt-row"><span class="k">${cfg.valueHeader || 'Value'}</span><span class="v">${d.value}${unit}</span></div>` +
        (d.detail ? `<div style="margin-top:.3rem;opacity:.85">${d.detail}</div>` : '');
      tooltip.dataset.visible = 'true';
      const tw = tooltip.offsetWidth || 200;
      tooltip.style.left = Math.max(4, Math.min(w - tw - 4, pad.l + 20)) + 'px';
      tooltip.style.top = (pad.t + i * rowH + rowH) + 'px';
      if (announce) live.textContent = `${d.tableLabel || d.label}: ${d.value}${unit}.`;
    }
    function hide() {
      active = -1;
      bars.forEach(b => b.setAttribute('opacity', 1));
      tooltip.dataset.visible = 'false';
    }

    shell.onkeydown = ev => {
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        ev.preventDefault();
        const next = active < 0
          ? (ev.key === 'ArrowDown' ? 0 : items.length - 1)
          : Math.min(items.length - 1, Math.max(0, active + (ev.key === 'ArrowDown' ? 1 : -1)));
        show(next, true);
      } else if (ev.key === 'Escape') { hide(); live.textContent = ''; }
    };
    shell.onblur = () => { hide(); live.textContent = ''; };

    shell.querySelector('svg')?.remove();
    shell.insertBefore(svg, tooltip);
  });
}

/* ====================================================== stacked columns ==== */
/* Review outcome by month. Segments carry STATUS meaning, so they use the
   reserved status palette (paired with icons in the legend), separated by a
   2px surface gap rather than a stroke. */
function stackedColumns(host, cfg) {
  const { rows, segments } = cfg;
  const totals = rows.map(r => segments.reduce((a, s) => a + r[s.key], 0));
  const max = Math.max(...totals);
  const yMax = Math.ceil(max / 25) * 25;

  const summary = `Stacked column chart. ${cfg.title}. ` +
    rows.map(r => `${monthLong(r.month)}: ` +
      segments.map(s => `${s.name} ${r[s.key]}`).join(', ')).join('; ') + '.';

  const { shell, tooltip, live } = chartScaffold(host, {
    summary,
    legend: segments.map(s => ({ name: s.name, hex: s.hex })),
    legendShape: 'square',
    liveId: cfg.id + '-live',
    keyboard: true,
    note: cfg.note,
    table: {
      caption: cfg.tableCaption || cfg.title,
      headers: ['Month', ...segments.map(s => s.name), 'Total'],
      rows: rows.map((r, i) => [monthLong(r.month), ...segments.map(s => String(r[s.key])), String(totals[i])])
    }
  });

  let active = -1;

  return responsive(host, (width) => {
    const w = Math.max(300, width);
    const pad = { t: 16, r: 8, b: 38, l: 44 };
    const h = 290;
    const plotW = w - pad.l - pad.r;
    const plotH = h - pad.t - pad.b;
    const band = plotW / rows.length;
    const barW = Math.min(24, band * 0.56);
    const GAP = 2; /* surface gap between stacked segments */

    const y = v => pad.t + plotH - (v / yMax) * plotH;

    const svg = svgEl('svg', {
      viewBox: `0 0 ${w} ${h}`, width: w, height: h,
      role: 'presentation', 'aria-hidden': 'true'
    });

    const step = yMax / 4;
    for (let v = 0; v <= yMax; v += step) {
      svg.append(svgEl('line', {
        x1: pad.l, x2: pad.l + plotW, y1: y(v), y2: y(v),
        stroke: v === 0 ? CHART_INK.axis : CHART_INK.grid, 'stroke-width': 1
      }));
      svg.append(svgText(pad.l - 10, y(v) + 4, String(v), {
        'text-anchor': 'end', 'font-size': 11,
        style: 'font-variant-numeric: tabular-nums'
      }));
    }

    const groups = [];
    rows.forEach((r, i) => {
      const cx = pad.l + band * i + band / 2;
      const g = svgEl('g');
      let acc = 0;
      segments.forEach((s, si) => {
        const val = r[s.key];
        const yTop = y(acc + val);
        const yBot = y(acc);
        const isTop = si === segments.length - 1;
        let segH = yBot - yTop - (si > 0 ? GAP : 0);
        const segY = yTop + (si > 0 ? GAP : 0);
        if (segH < 1) segH = 1;
        const rr = isTop ? 4 : 0;
        const x0 = cx - barW / 2;
        const d = rr
          ? `M${x0},${segY + segH} V${segY + rr} a${rr},${rr} 0 0 1 ${rr},${-rr} H${x0 + barW - rr} a${rr},${rr} 0 0 1 ${rr},${rr} V${segY + segH} Z`
          : `M${x0},${segY} h${barW} v${segH} h${-barW} Z`;
        g.append(svgEl('path', { d, fill: s.hex }));
        acc += val;
      });
      svg.append(g);
      groups.push(g);

      const showLabel = rows.length <= 8 || i % 2 === 0 || i === rows.length - 1;
      if (showLabel) {
        svg.append(svgText(cx, pad.t + plotH + 20, monthShort(r.month), {
          'text-anchor': 'middle', 'font-size': 11
        }));
      }

      const hit = svgEl('rect', {
        x: pad.l + band * i, y: pad.t, width: band, height: plotH, fill: 'transparent'
      });
      hit.addEventListener('pointerenter', () => show(i, false));
      hit.addEventListener('pointerleave', hide);
      svg.append(hit);
    });

    function show(i, announce) {
      active = i;
      groups.forEach((g, gi) => g.setAttribute('opacity', gi === i ? 1 : 0.5));
      const r = rows[i];
      tooltip.innerHTML =
        `<div class="tt-title">${monthLong(r.month)}</div>` +
        segments.map(s =>
          `<div class="tt-row"><span class="k"><span class="swatch" style="background:${s.hex}"></span>${s.name}</span>` +
          `<span class="v">${r[s.key]}</span></div>`).join('') +
        `<div class="tt-row" style="margin-top:.3rem;border-top:1px solid rgba(255,255,255,.25);padding-top:.3rem">` +
        `<span class="k">Total</span><span class="v">${totals[i]}</span></div>`;
      tooltip.dataset.visible = 'true';
      const tw = tooltip.offsetWidth || 200;
      const cx = pad.l + band * i + band / 2;
      tooltip.style.left = Math.max(4, Math.min(w - tw - 4, cx - tw / 2)) + 'px';
      tooltip.style.top = pad.t + 'px';
      if (announce) {
        live.textContent = `${monthLong(r.month)}: ` +
          segments.map(s => `${s.name} ${r[s.key]}`).join(', ') + `, total ${totals[i]}.`;
      }
    }
    function hide() {
      active = -1;
      groups.forEach(g => g.setAttribute('opacity', 1));
      tooltip.dataset.visible = 'false';
    }

    shell.onkeydown = ev => {
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
        ev.preventDefault();
        const next = active < 0
          ? (ev.key === 'ArrowRight' ? 0 : rows.length - 1)
          : Math.min(rows.length - 1, Math.max(0, active + (ev.key === 'ArrowRight' ? 1 : -1)));
        show(next, true);
      } else if (ev.key === 'Escape') { hide(); live.textContent = ''; }
    };
    shell.onblur = () => { hide(); live.textContent = ''; };

    shell.querySelector('svg')?.remove();
    shell.insertBefore(svg, tooltip);
  });
}
