/* ResumeForge - templates, renderer and A4 pagination */
(function (RB) {
  'use strict';

  const PAGE_W = 794;   // A4 width  @96dpi
  const PAGE_H = 1123;  // A4 height @96dpi
  RB.PAGE_W = PAGE_W;
  RB.PAGE_H = PAGE_H;

  const MARGINS = {
    narrow: { x: 32, y: 28 },
    normal: { x: 42, y: 36 },
    wide:   { x: 54, y: 48 }
  };

  /* ------------------------------------------------------------ catalogue */
  RB.FONTS = [
    { name: 'Inter',            stack: "'Inter', Arial, sans-serif" },
    { name: 'Poppins',          stack: "'Poppins', Arial, sans-serif" },
    { name: 'Source Sans 3',    stack: "'Source Sans 3', Arial, sans-serif" },
    { name: 'Montserrat',       stack: "'Montserrat', Arial, sans-serif" },
    { name: 'Lora',             stack: "'Lora', Georgia, serif" },
    { name: 'Playfair Display', stack: "'Playfair Display', Georgia, serif" }
  ];

  RB.COLORS = [
    '#1d4ed8', '#4f46e5', '#7c3aed', '#be185d', '#e11d48', '#ea580c',
    '#b45309', '#15803d', '#0f766e', '#0e7490', '#334155', '#111827'
  ];

  RB.TEMPLATES = [
    { id: 'aurora',    name: 'Aurora',    note: 'Colour sidebar',   layout: 'side',  font: 'Inter',            accent: '#1d4ed8', sidebar: ['skills', 'languages'], skills: 'chips', icons: 'onAccent', ink: '#1f2430', muted: '#586070', rule: '#dde1e8', fs: 13 },
    { id: 'slate',     name: 'Slate',     note: 'Soft sidebar',     layout: 'side',  font: 'Source Sans 3',    accent: '#0f766e', sidebar: ['skills', 'languages'], skills: 'chips', icons: 'accent',   ink: '#1c2428', muted: '#56636a', rule: '#d6dde0', fs: 13.5 },
    { id: 'classic',   name: 'Classic',   note: 'Traditional',      layout: 'stack', font: 'Lora',             accent: '#1f2937', skills: 'lines', icons: 'none',     ink: '#161616', muted: '#4a4a4a', rule: '#bdbdbd', fs: 12.5 },
    { id: 'minimal',   name: 'Minimal',   note: 'Quiet and airy',   layout: 'stack', font: 'Inter',            accent: '#2563eb', skills: 'lines', icons: 'muted',    ink: '#1f2430', muted: '#6b7280', rule: '#e2e5ea', fs: 13 },
    { id: 'executive', name: 'Executive', note: 'Header band',      layout: 'stack', font: 'Source Sans 3',    accent: '#1e3a8a', skills: 'lines', icons: 'onAccent', ink: '#1f2430', muted: '#5a6270', rule: '#d9dde4', fs: 13.5 },
    { id: 'elegant',   name: 'Elegant',   note: 'Centred, serif',   layout: 'stack', font: 'Lora',             accent: '#9a6b2f', skills: 'lines', icons: 'none',     ink: '#232323', muted: '#5c5c5c', rule: '#d8d2c8', fs: 12.5 },
    { id: 'ats',       name: 'Compact',   note: 'ATS friendly',     layout: 'stack', font: 'Inter',            accent: '#111827', skills: 'lines', icons: 'none',     ink: '#111111', muted: '#333333', rule: '#9ca3af', fs: 12.5 },
    { id: 'bold',      name: 'Bold',      note: 'Big name, chips',  layout: 'stack', font: 'Poppins',          accent: '#7c3aed', skills: 'chips', icons: 'accent',   ink: '#1f2430', muted: '#5b6472', rule: '#e1e4ea', fs: 12.5 },
    { id: 'timeline',  name: 'Timeline',  note: 'Career line',      layout: 'stack', font: 'Montserrat',       accent: '#0e7490', skills: 'lines', icons: 'accent',   ink: '#1f2933', muted: '#586470', rule: '#d9e0e5', fs: 12.5 }
  ];

  RB.getTpl = function (id) {
    return RB.TEMPLATES.find(function (t) { return t.id === id; }) || RB.TEMPLATES[0];
  };

  /* -------------------------------------------------------------- helpers */
  const esc = function (s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };
  RB.esc = esc;

  const rich = function (s) {
    return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  };
  const richBlock = function (s) {
    return rich(String(s || '').trim()).replace(/\r?\n/g, '<br>');
  };

  const bullets = function (text) {
    const ls = String(text || '').split(/\r?\n/)
      .map(function (l) { return l.replace(/^\s*[-•*–]\s+/, '').trim(); })
      .filter(Boolean);
    if (!ls.length) return '';
    return '<ul class="bl">' + ls.map(function (l) { return '<li>' + rich(l) + '</li>'; }).join('') + '</ul>';
  };

  const splitItems = function (s) {
    return String(s || '').split(/[,|\n;]/).map(function (x) { return x.trim(); }).filter(Boolean);
  };

  const titleOf = function (sec) {
    if (sec.title && String(sec.title).trim()) return sec.title;
    const d = (RB.SECTION_DEFS || []).find(function (x) { return x.id === sec.id; });
    return d ? d.title : 'Section';
  };

  const showUrl = function (u) { return String(u || '').trim().replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, ''); };
  const hrefOf = function (u) {
    u = String(u || '').trim();
    if (!u) return '';
    return /^(https?:|mailto:|tel:)/i.test(u) ? u : 'https://' + u;
  };

  const dateRange = function (a, b) {
    a = String(a || '').trim(); b = String(b || '').trim();
    if (a && b) return a + ' \u2013 ' + b;
    return a || b;
  };

  /* colour maths (plain hex only: html2canvas can't parse modern colour functions) */
  const hex2rgb = function (h) {
    h = String(h || '#000').replace('#', '');
    if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const rgb2hex = function (r, g, b) {
    return '#' + [r, g, b].map(function (v) {
      const s = Math.max(0, Math.min(255, Math.round(v))).toString(16);
      return s.length < 2 ? '0' + s : s;
    }).join('');
  };
  const mix = function (h1, h2, t) {
    const a = hex2rgb(h1), b = hex2rgb(h2);
    return rgb2hex(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
  };
  const lum = function (h) {
    const c = hex2rgb(h).map(function (v) {
      v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  RB.color = { mix: mix, lum: lum };

  /* icons (explicit stroke colour so html2canvas draws them right) */
  const ICON_PATHS = {
    mail: '<path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="m22 6-10 7L2 6"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
    github: '<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>'
  };
  const icon = function (name, color) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="' +
      color + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + ICON_PATHS[name] + '</svg>';
  };

  /* ------------------------------------------------------------- context */
  function context(state, tplId) {
    const tpl = RB.getTpl(tplId || state.meta.template);
    const m = state.meta;
    const accent = m.accent || tpl.accent;
    const fontName = m.font || tpl.font;
    const fontObj = RB.FONTS.find(function (f) { return f.name === fontName; }) || RB.FONTS[0];
    const mg = MARGINS[m.margin] || MARGINS.normal;
    const fs = (tpl.fs || 13) * ((Number(m.fontScale) || 100) / 100);
    const lh = Number(m.lineHeight) || 1.45;

    const dark = lum(accent) > 0.55;           // light accent -> use dark text on top of it
    const onAccent = dark ? '#111827' : '#ffffff';
    const onSoft = dark ? 'rgba(17,24,39,.10)' : 'rgba(255,255,255,.18)';
    const onLine = dark ? 'rgba(17,24,39,.28)' : 'rgba(255,255,255,.38)';

    let iconColor = null;
    if (tpl.icons === 'accent') iconColor = accent;
    else if (tpl.icons === 'muted') iconColor = tpl.muted;
    else if (tpl.icons === 'onAccent') iconColor = onAccent;

    const vars = [
      '--accent:' + accent,
      '--accent-d:' + mix(accent, '#000000', 0.28),
      '--accent-t:' + mix(accent, '#ffffff', 0.9),
      '--accent-m:' + mix(accent, '#ffffff', 0.7),
      '--on-accent:' + onAccent,
      '--on-accent-soft:' + onSoft,
      '--on-accent-line:' + onLine,
      '--ink:' + tpl.ink,
      '--muted:' + tpl.muted,
      '--rule:' + tpl.rule,
      '--font:' + fontObj.stack,
      '--fs:' + fs.toFixed(2) + 'px',
      '--lh:' + lh,
      '--px:' + mg.x + 'px',
      '--py:' + mg.y + 'px'
    ].join(';');

    return {
      state: state, tpl: tpl, accent: accent, vars: vars, mg: mg,
      iconColor: iconColor,
      photo: !!(m.showPhoto && state.personal.photo),
      fontName: fontObj.name
    };
  }
  RB.context = context;

  /* ------------------------------------------------------- content blocks */
  function entriesOf(st, id) {
    const has = function (v) { return v != null && String(v).trim() !== ''; };
    switch (id) {
      case 'experience':     return st.experience.filter(function (e) { return has(e.title) || has(e.company) || has(e.description); });
      case 'education':      return st.education.filter(function (e) { return has(e.degree) || has(e.school) || has(e.description); });
      case 'projects':       return st.projects.filter(function (e) { return has(e.name) || has(e.tech) || has(e.description); });
      case 'skills':         return st.skills.filter(function (e) { return has(e.items); });
      case 'certifications': return st.certifications.filter(function (e) { return has(e.name); });
      case 'achievements':   return st.achievements.filter(function (e) { return has(e.text); });
      case 'languages':      return st.languages.filter(function (e) { return has(e.language); });
      default: return [];
    }
  }

  function sectionHasContent(st, sec) {
    if (sec.id === 'summary') return String(st.summary || '').trim() !== '';
    if (sec.id.indexOf('custom_') === 0) {
      const c = customOf(st, sec.id);
      return !!(c && String(c.content || '').trim());
    }
    return entriesOf(st, sec.id).length > 0;
  }

  function customOf(st, secId) {
    const cid = secId.replace('custom_', '');
    return st.custom.find(function (c) { return c.id === cid; });
  }

  /* skills / languages inner HTML (used in both sidebar and main flow) */
  function skillsInner(ctx) {
    const rows = entriesOf(ctx.state, 'skills');
    if (ctx.tpl.skills === 'chips') {
      return rows.map(function (r) {
        const chips = splitItems(r.items).map(function (i) { return '<span class="chip">' + esc(i) + '</span>'; }).join('');
        return '<div class="sk-grp">' + (r.category ? '<div class="sk-cat">' + esc(r.category) + '</div>' : '') +
          '<div class="chips">' + chips + '</div></div>';
      }).join('');
    }
    return rows.map(function (r) {
      return '<div class="sk-row">' + (r.category ? '<b>' + esc(r.category) + '</b>' : '') +
        '<span>' + esc(splitItems(r.items).join(', ')) + '</span></div>';
    }).join('');
  }

  function languagesInner(ctx) {
    const rows = entriesOf(ctx.state, 'languages');
    return '<div class="lang-row">' + rows.map(function (r) {
      return '<span class="lg"><b>' + esc(r.language) + '</b>' + (r.level ? '<i>' + esc(r.level) + '</i>' : '') + '</span>';
    }).join('') + '</div>';
  }

  function unit(cls, inner, keep) {
    return { keep: !!keep, html: '<div class="u ' + cls + '">' + inner + '</div>' };
  }

  function entry(title, sub, date, meta, desc) {
    return '<div class="it-top"><div class="it-l"><span class="it-t">' + esc(title) + '</span>' +
      (sub ? '<span class="it-s">' + sub + '</span>' : '') + '</div>' +
      (date ? '<div class="it-d">' + date + '</div>' : '') + '</div>' +
      (meta ? '<div class="it-m">' + esc(meta) + '</div>' : '') + bullets(desc);
  }

  function joinSub(a, b) {
    return [a, b].filter(function (x) { return x && String(x).trim(); }).map(esc).join(', ');
  }

  function sectionUnits(ctx, sec) {
    const st = ctx.state;
    const id = sec.id;
    const out = [];
    const title = titleOf(sec);
    const T = function () { out.push(unit('u-title', '<h2>' + esc(title) + '</h2>', true)); };

    if (!sectionHasContent(st, sec)) return out;

    if (id === 'summary') {
      T();
      out.push(unit('u-sum', '<p class="sum">' + richBlock(st.summary) + '</p>'));
    } else if (id === 'experience') {
      T();
      entriesOf(st, id).forEach(function (e) {
        out.push(unit('u-item', entry(e.title, joinSub(e.company, e.location), esc(dateRange(e.start, e.end)), '', e.description)));
      });
    } else if (id === 'education') {
      T();
      entriesOf(st, id).forEach(function (e) {
        out.push(unit('u-item', entry(e.degree, joinSub(e.school, e.location), esc(dateRange(e.start, e.end)), e.grade, e.description)));
      });
    } else if (id === 'projects') {
      T();
      entriesOf(st, id).forEach(function (e) {
        const link = e.link ? '<a href="' + esc(hrefOf(e.link)) + '">' + esc(showUrl(e.link)) + '</a>' : '';
        out.push(unit('u-item', entry(e.name, esc(e.tech || ''), link, '', e.description)));
      });
    } else if (id === 'certifications') {
      T();
      entriesOf(st, id).forEach(function (e) {
        out.push(unit('u-item', entry(e.name, esc(e.issuer || ''), esc(e.year || ''), '', '')));
      });
    } else if (id === 'achievements') {
      T();
      out.push(unit('u-ach', bullets(entriesOf(st, id).map(function (a) { return a.text; }).join('\n'))));
    } else if (id === 'skills') {
      T();
      out.push(unit('u-skills', skillsInner(ctx)));
    } else if (id === 'languages') {
      T();
      out.push(unit('u-lang', languagesInner(ctx)));
    } else if (id.indexOf('custom_') === 0) {
      const c = customOf(st, id);
      T();
      out.push(unit('u-ach', bullets(c.content)));
    }
    if (out.length) out[out.length - 1].html = out[out.length - 1].html.replace('class="u ', 'class="u u-last ');
    return out;
  }

  /* --------------------------------------------------------- header etc. */
  function contactItems(ctx) {
    const p = ctx.state.personal;
    const col = ctx.iconColor;
    const list = [];
    if (p.email)    list.push(['mail', p.email, 'mailto:' + p.email.trim()]);
    if (p.phone)    list.push(['phone', p.phone, 'tel:' + p.phone.replace(/[^\d+]/g, '')]);
    if (p.location) list.push(['pin', p.location, '']);
    if (p.website)  list.push(['globe', showUrl(p.website), hrefOf(p.website)]);
    if (p.linkedin) list.push(['linkedin', showUrl(p.linkedin), hrefOf(p.linkedin)]);
    if (p.github)   list.push(['github', showUrl(p.github), hrefOf(p.github)]);
    return list.map(function (c) {
      const inner = (col ? icon(c[0], col) : '') + '<span>' + esc(c[1]) + '</span>';
      return '<span class="ci">' + (c[2] ? '<a href="' + esc(c[2]) + '">' + inner + '</a>' : '<span class="ci-in">' + inner + '</span>') + '</span>';
    });
  }

  function photoHTML(ctx) {
    if (!ctx.photo) return '';
    return '<img class="ph ' + esc(ctx.state.meta.photoShape || 'circle') + '" src="' + esc(ctx.state.personal.photo) + '" alt="">';
  }

  function headerStack(ctx) {
    const p = ctx.state.personal;
    return '<header class="hd">' + photoHTML(ctx) + '<div class="hd-main"><h1 class="nm">' + esc(p.fullName || 'Your name') + '</h1>' +
      (p.jobTitle ? '<div class="jt">' + esc(p.jobTitle) + '</div>' : '') +
      '<div class="ct">' + contactItems(ctx).join('') + '</div></div></header>';
  }

  function headerSide(ctx) {
    const p = ctx.state.personal;
    return '<header class="hd"><h1 class="nm">' + esc(p.fullName || 'Your name') + '</h1>' +
      (p.jobTitle ? '<div class="jt">' + esc(p.jobTitle) + '</div>' : '') + '</header>';
  }

  function sidebarHTML(ctx) {
    const st = ctx.state;
    let html = '';
    if (ctx.photo) html += '<div class="sb-ph">' + photoHTML(ctx) + '</div>';
    const ct = contactItems(ctx);
    if (ct.length) html += '<div class="sb-sec"><h3>Contact</h3><div class="sb-ct">' + ct.join('') + '</div></div>';
    st.sections.forEach(function (sec) {
      if (!sec.visible || ctx.tpl.sidebar.indexOf(sec.id) < 0 || !sectionHasContent(st, sec)) return;
      html += '<div class="sb-sec"><h3>' + esc(titleOf(sec)) + '</h3>' +
        (sec.id === 'skills' ? skillsInner(ctx) : languagesInner(ctx)) + '</div>';
    });
    return html;
  }

  function buildModel(ctx) {
    const side = ctx.tpl.layout === 'side';
    const units = [];
    ctx.state.sections.forEach(function (sec) {
      if (!sec.visible) return;
      if (side && ctx.tpl.sidebar.indexOf(sec.id) >= 0) return;
      sectionUnits(ctx, sec).forEach(function (u) { units.push(u); });
    });
    return {
      header: side ? headerSide(ctx) : headerStack(ctx),
      sidebar: side ? sidebarHTML(ctx) : '',
      units: units
    };
  }

  function pageHTML(ctx, model, idxs, first, measure) {
    const side = ctx.tpl.layout === 'side';
    const cls = 'page tpl-' + ctx.tpl.id + ' lay-' + ctx.tpl.layout + (measure ? ' measure' : '');
    const body = '<div class="pg-body' + (first ? ' first' : '') + '">' +
      idxs.map(function (i) { return model.units[i].html; }).join('') + '</div>';
    if (side) {
      return '<section class="' + cls + '" style="' + ctx.vars + '"><aside class="sb"><div class="sb-in">' +
        (first ? model.sidebar : '') + '</div></aside><div class="mn">' + (first ? model.header : '') + body + '</div></section>';
    }
    return '<section class="' + cls + '" style="' + ctx.vars + '">' + (first ? model.header : '') + body + '</section>';
  }

  /* ----------------------------------------------------------- pagination */
  function measureHost() {
    let el = document.getElementById('rb-measure');
    if (!el) {
      el = document.createElement('div');
      el.id = 'rb-measure';
      el.setAttribute('aria-hidden', 'true');
      document.body.appendChild(el);
    }
    return el;
  }

  /**
   * Render a resume into real A4 pages.
   * Returns { pages: [html...], count, warn }.
   */
  RB.renderPages = function (state, opts) {
    opts = opts || {};
    const ctx = context(state, opts.template);
    const model = buildModel(ctx);
    const host = measureHost();
    const all = model.units.map(function (_, i) { return i; });

    host.innerHTML = pageHTML(ctx, model, all, true, true);

    const hd = host.querySelector('.hd');
    const hdH = hd ? hd.getBoundingClientRect().height : 0;
    const body = host.querySelector('.pg-body');
    const cs = body ? getComputedStyle(body) : null;
    const padTopFirst = cs ? parseFloat(cs.paddingTop) || 0 : 0;
    const padBottom = cs ? parseFloat(cs.paddingBottom) || 0 : ctx.mg.y;
    const padTopOther = ctx.mg.y;

    const heights = Array.prototype.map.call(host.querySelectorAll('.u'), function (el) {
      return el.getBoundingClientRect().height;
    });

    let warn = '';
    const sbIn = host.querySelector('.sb-in');
    if (sbIn && sbIn.getBoundingClientRect().height + ctx.mg.y * 2 > PAGE_H + 1) warn = 'sidebar';

    host.innerHTML = '';

    const availFor = function (pageIdx) {
      return pageIdx === 0
        ? PAGE_H - hdH - padTopFirst - padBottom
        : PAGE_H - padTopOther - padBottom;
    };

    const pages = [[]];
    let used = 0, cur = 0;
    for (let i = 0; i < model.units.length; i++) {
      const h = heights[i] || 0;
      let need = h;
      if (model.units[i].keep && i + 1 < model.units.length) need += heights[i + 1] || 0;
      if (used + need > availFor(cur) + 0.5 && pages[cur].length > 0) {
        pages.push([]); cur++; used = 0;
      }
      pages[cur].push(i);
      used += h;
    }

    return {
      pages: pages.map(function (idxs, n) { return pageHTML(ctx, model, idxs, n === 0, false); }),
      count: pages.length,
      warn: warn
    };
  };

})(window.RB = window.RB || {});
