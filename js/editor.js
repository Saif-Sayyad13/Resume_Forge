/* ResumeForge - editor panels (HTML builders only; events live in app.js) */
(function (RB) {
  'use strict';

  const esc = RB.esc;

  /* ----------------------------------------------------------------- icons */
  const PATHS = {
    chevron: '<path d="m6 9 6 6 6-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    up: '<path d="m18 15-6-6-6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><path d="m1 1 22 22"/>',
    undo: '<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/>',
    redo: '<path d="M21 7v6h-6"/><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3L21 13"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    more: '<circle cx="12" cy="5" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="12" cy="19" r="1.3"/>',
    print: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
    check: '<path d="m20 6-11 11-5-5"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    fit: '<path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>',
    user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    spark: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>',
    reset: '<path d="M3 12a9 9 0 0 1 15.5-6.3L21 8"/><path d="M21 3v5h-5"/>',
    palette: '<circle cx="13.5" cy="6.5" r="1"/><circle cx="17.5" cy="10.5" r="1"/><circle cx="8.5" cy="7.5" r="1"/><circle cx="6.5" cy="12.5" r="1"/><path d="M12 2a10 10 0 1 0 0 20c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.3-.5-.8-.5-1.3 0-1.1.9-2 2-2H17a5 5 0 0 0 5-5c0-4.9-4.5-8.4-10-8.4z"/>'
  };
  const icon = function (name, cls) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"' + (cls ? ' class="' + cls + '"' : '') + '>' + (PATHS[name] || '') + '</svg>';
  };

  /* --------------------------------------------------------------- schemas */
  const LISTS = {
    experience: {
      label: 'Experience', add: 'Add position',
      name: function (e) { return e.title || 'New position'; },
      sub: function (e) { return [e.company, e.start || e.end ? [e.start, e.end].filter(Boolean).join(' \u2013 ') : ''].filter(Boolean).join('  |  '); },
      fields: [
        { k: 'title', l: 'Job title', ph: 'Senior Software Engineer' },
        { k: 'company', l: 'Company', ph: 'Northwind Commerce' },
        { k: 'location', l: 'Location', ph: 'Austin, TX' },
        { k: 'start', l: 'Start', ph: 'Mar 2022' },
        { k: 'end', l: 'End', ph: 'Present' },
        { k: 'description', l: 'What you did', hint: 'one bullet per line', type: 'area', rows: 6, full: true,
          ph: 'Led a squad of 5 to rebuild checkout, raising conversion by **18%**\nCut page load from 3.1s to 1.8s' }
      ],
      blank: function () { return { id: RB.uid(), title: '', company: '', location: '', start: '', end: '', description: '' }; }
    },
    education: {
      label: 'Education', add: 'Add education',
      name: function (e) { return e.degree || 'New education'; },
      sub: function (e) { return e.school || ''; },
      fields: [
        { k: 'degree', l: 'Degree', ph: 'B.Tech in Computer Science', full: true },
        { k: 'school', l: 'School or university', ph: 'University name', full: true },
        { k: 'location', l: 'Location', ph: 'City' },
        { k: 'grade', l: 'Grade', ph: 'CGPA 8.2 / 10' },
        { k: 'start', l: 'Start', ph: '2022' },
        { k: 'end', l: 'End', ph: '2026' },
        { k: 'description', l: 'Details', hint: 'one bullet per line, optional', type: 'area', rows: 3, full: true, ph: 'Relevant coursework, honours, activities' }
      ],
      blank: function () { return { id: RB.uid(), degree: '', school: '', location: '', start: '', end: '', grade: '', description: '' }; }
    },
    projects: {
      label: 'Projects', add: 'Add project',
      name: function (e) { return e.name || 'New project'; },
      sub: function (e) { return e.tech || ''; },
      fields: [
        { k: 'name', l: 'Project name', ph: 'OpenTrail' },
        { k: 'link', l: 'Link', hint: 'optional', ph: 'github.com/you/project' },
        { k: 'tech', l: 'Tech used', ph: 'React, Node.js, PostgreSQL', full: true },
        { k: 'description', l: 'What it does', hint: 'one bullet per line', type: 'area', rows: 4, full: true, ph: 'Built X that does Y, used by Z people' }
      ],
      blank: function () { return { id: RB.uid(), name: '', link: '', tech: '', description: '' }; }
    },
    skills: {
      label: 'Skills', add: 'Add skill group',
      name: function (e) { return e.category || 'Skill group'; },
      sub: function (e) { return e.items || ''; },
      fields: [
        { k: 'category', l: 'Group name', ph: 'Languages', full: true },
        { k: 'items', l: 'Skills', hint: 'separate with commas', type: 'area', rows: 2, full: true, ph: 'Python, JavaScript, SQL' }
      ],
      blank: function () { return { id: RB.uid(), category: '', items: '' }; }
    },
    certifications: {
      label: 'Certifications', add: 'Add certification',
      name: function (e) { return e.name || 'New certification'; },
      sub: function (e) { return [e.issuer, e.year].filter(Boolean).join('  |  '); },
      fields: [
        { k: 'name', l: 'Certification', ph: 'AWS Certified Developer', full: true },
        { k: 'issuer', l: 'Issued by', ph: 'Amazon Web Services' },
        { k: 'year', l: 'Year', ph: '2024' }
      ],
      blank: function () { return { id: RB.uid(), name: '', issuer: '', year: '' }; }
    },
    achievements: {
      label: 'Achievements', add: 'Add achievement',
      name: function (e) { return e.text || 'New achievement'; },
      sub: function () { return ''; },
      fields: [{ k: 'text', l: 'Achievement', ph: 'Winner, Smart India Hackathon 2024', full: true }],
      blank: function () { return { id: RB.uid(), text: '' }; }
    },
    languages: {
      label: 'Languages', add: 'Add language',
      name: function (e) { return e.language || 'New language'; },
      sub: function (e) { return e.level || ''; },
      fields: [
        { k: 'language', l: 'Language', ph: 'English' },
        { k: 'level', l: 'Level', ph: 'Fluent', list: 'level-list' }
      ],
      blank: function () { return { id: RB.uid(), language: '', level: '' }; }
    }
  };
  RB.LISTS = LISTS;

  /* ------------------------------------------------------------- fragments */
  function field(f, attrs, value) {
    const label = '<span>' + esc(f.l) + (f.hint ? ' <em>(' + esc(f.hint) + ')</em>' : '') + '</span>';
    const cls = 'fld' + (f.full ? ' full' : '');
    if (f.type === 'area') {
      return '<label class="' + cls + '">' + label + '<textarea class="inp" rows="' + (f.rows || 3) + '" ' + attrs +
        ' placeholder="' + esc(f.ph || '') + '" spellcheck="true">' + esc(value) + '</textarea></label>';
    }
    return '<label class="' + cls + '">' + label + '<input class="inp" type="' + (f.type || 'text') + '" ' + attrs +
      ' value="' + esc(value) + '" placeholder="' + esc(f.ph || '') + '" autocomplete="off"' +
      (f.list ? ' list="' + f.list + '"' : '') + '></label>';
  }

  function bindField(f, path, value) { return field(f, 'data-bind="' + path + '"', value); }
  function listField(list, id, f, value) {
    return field(f, 'data-list="' + list + '" data-id="' + id + '" data-field="' + f.k + '"', value);
  }

  function acc(id, title, count, body, ui) {
    const open = !!ui.open[id];
    return '<section class="acc">' +
      '<button class="acc-head" data-act="toggle-card" data-card="' + id + '" aria-expanded="' + open + '">' +
      '<span class="acc-title">' + esc(title) + '</span>' +
      (count != null ? '<span class="acc-count">' + count + '</span>' : '') + icon('chevron', 'acc-chev') + '</button>' +
      '<div class="acc-body"' + (open ? '' : ' hidden') + '>' + body + '</div></section>';
  }

  function entryCard(listKey, item, ui, total, idx) {
    const def = LISTS[listKey];
    const open = !!ui.openEntry[item.id];
    const fields = def.fields.map(function (f) { return listField(listKey, item.id, f, item[f.k] || ''); }).join('');
    return '<div class="entry" data-entry="' + item.id + '">' +
      '<div class="entry-bar">' +
      '<button class="entry-main" data-act="toggle-entry" data-id="' + item.id + '" aria-expanded="' + open + '">' +
      '<span class="entry-name">' + esc(def.name(item)) + '</span><span class="entry-sub">' + esc(def.sub(item)) + '</span></button>' +
      '<div class="entry-tools">' +
      '<button class="icon-btn sm" data-act="move" data-list="' + listKey + '" data-id="' + item.id + '" data-dir="-1" aria-label="Move up"' + (idx === 0 ? ' disabled' : '') + '>' + icon('up') + '</button>' +
      '<button class="icon-btn sm" data-act="move" data-list="' + listKey + '" data-id="' + item.id + '" data-dir="1" aria-label="Move down"' + (idx === total - 1 ? ' disabled' : '') + '>' + icon('down') + '</button>' +
      '<button class="icon-btn sm danger" data-act="remove" data-list="' + listKey + '" data-id="' + item.id + '" aria-label="Delete">' + icon('trash') + '</button>' +
      '</div></div>' +
      '<div class="entry-body"' + (open ? '' : ' hidden') + '><div class="grid">' + fields + '</div></div></div>';
  }
  RB.entryTitles = function (listKey, item) {
    const def = LISTS[listKey];
    return { name: def.name(item), sub: def.sub(item) };
  };

  function listCard(listKey, state, ui) {
    const def = LISTS[listKey];
    const items = state[listKey];
    const secTitle = (state.sections.find(function (s) { return s.id === listKey; }) || {}).title || def.label;
    const body = items.map(function (it, i) { return entryCard(listKey, it, ui, items.length, i); }).join('') +
      '<button class="add-btn" data-act="add" data-list="' + listKey + '">' + icon('plus') + esc(def.add) + '</button>' +
      (listKey === 'skills' ? '<p class="tip">Tip: group related skills, for example Languages, Frameworks, Tools.</p>' : '');
    return acc(listKey, secTitle, items.length, body, ui);
  }

  /* --------------------------------------------------------------- panels */
  RB.ui = {};
  RB.ui.icon = icon;

  RB.ui.content = function (state, ui) {
    const p = state.personal;
    const personal =
      '<div class="photo-row"><div class="photo-prev">' +
      (p.photo ? '<img src="' + esc(p.photo) + '" alt="Your photo">' : icon('user')) + '</div>' +
      '<div class="photo-btns"><button class="btn btn-soft btn-sm" data-act="photo-upload">' + icon('upload') + (p.photo ? 'Change photo' : 'Add photo') + '</button>' +
      (p.photo ? '<button class="btn btn-soft btn-sm btn-danger" data-act="photo-remove">Remove</button>' : '') + '</div></div>' +
      '<div class="grid">' +
      bindField({ l: 'Full name', ph: 'Alex Morgan', full: true }, 'personal.fullName', p.fullName) +
      bindField({ l: 'Job title', hint: 'your headline', ph: 'Full-Stack Software Engineer', full: true }, 'personal.jobTitle', p.jobTitle) +
      bindField({ l: 'Email', ph: 'you@example.com', type: 'email' }, 'personal.email', p.email) +
      bindField({ l: 'Phone', ph: '+1 555 014 2290', type: 'tel' }, 'personal.phone', p.phone) +
      bindField({ l: 'Location', ph: 'City, Country', full: true }, 'personal.location', p.location) +
      bindField({ l: 'Website', hint: 'optional', ph: 'yoursite.com' }, 'personal.website', p.website) +
      bindField({ l: 'LinkedIn', hint: 'optional', ph: 'linkedin.com/in/you' }, 'personal.linkedin', p.linkedin) +
      bindField({ l: 'GitHub', hint: 'optional', ph: 'github.com/you', full: true }, 'personal.github', p.github) +
      '</div>';

    const summaryTitle = (state.sections.find(function (s) { return s.id === 'summary'; }) || {}).title || 'Summary';
    const summary = '<div class="grid">' + bindField({
      l: 'About you', hint: 'two to four sentences', type: 'area', rows: 5, full: true,
      ph: 'Who you are, what you are good at, and the result you are proudest of. Use **double stars** for bold.'
    }, 'summary', state.summary) + '</div>';

    let html = acc('personal', 'Personal details', null, personal, ui) + acc('summary', summaryTitle, null, summary, ui);
    ['experience', 'education', 'projects', 'skills', 'certifications', 'achievements', 'languages'].forEach(function (k) {
      html += listCard(k, state, ui);
    });

    // custom sections
    const customs = state.custom.map(function (c) {
      const sec = state.sections.find(function (s) { return s.id === 'custom_' + c.id; }) || { title: 'Custom section' };
      const body = '<div class="grid">' +
        '<label class="fld full"><span>Section title</span><input class="inp" type="text" data-sec-title="custom_' + c.id + '" value="' + esc(sec.title) + '" placeholder="Volunteering"></label>' +
        listField('custom', c.id, { k: 'content', l: 'Content', hint: 'one bullet per line', type: 'area', rows: 4, full: true, ph: 'Mentor at a weekend coding club for school students' }, c.content || '') +
        '</div><p class="tip"><button class="link-btn" data-act="remove" data-list="custom" data-id="' + c.id + '">Delete this section</button></p>';
      return acc('custom_' + c.id, sec.title || 'Custom section', null, body, ui);
    }).join('');
    html += customs;
    html += '<div style="padding:18px 0 0"><button class="add-btn" data-act="add-custom">' + icon('plus') + 'Add custom section</button></div>';
    return html;
  };

  RB.ui.design = function (state, ui) {
    const m = state.meta;
    const tpl = RB.getTpl(m.template);
    const accent = m.accent || tpl.accent;

    const tpls = RB.TEMPLATES.map(function (t) {
      return '<button class="tpl-card" data-act="set-template" data-id="' + t.id + '" aria-pressed="' + (t.id === m.template) + '">' +
        '<div class="thumb"><div class="thumb-page" data-tpl="' + t.id + '"></div></div>' +
        '<div class="tpl-meta"><span class="tpl-name"><span>' + esc(t.name) + '</span></span><span class="tpl-note">' + esc(t.note) + '</span></div></button>';
    }).join('');

    const swatches = RB.COLORS.map(function (c) {
      return '<button class="sw" style="background:' + c + '" data-act="set-accent" data-color="' + c + '" aria-label="Colour ' + c + '" aria-pressed="' +
        (accent.toLowerCase() === c) + '"></button>';
    }).join('') +
      '<label class="sw-custom" title="Pick any colour">' + icon('plus') + '<input type="color" data-act="custom-accent" value="' + esc(accent) + '" aria-label="Custom colour"></label>';

    const fonts = '<button class="font-btn" data-act="set-font" data-font="" aria-pressed="' + (!m.font) + '">Template font<small>' + esc(tpl.font) + '</small></button>' +
      RB.FONTS.map(function (f) {
        return '<button class="font-btn" data-act="set-font" data-font="' + esc(f.name) + '" aria-pressed="' + (m.font === f.name) + '" style="font-family:' + esc(f.stack) + '">' + esc(f.name) + '<small>Aa Bb 123</small></button>';
      }).join('');

    const seg = function (act, key, opts) {
      return '<div class="seg" role="group">' + opts.map(function (o) {
        return '<button data-act="' + act + '" data-val="' + o[0] + '" aria-pressed="' + (m[key] === o[0]) + '">' + o[1] + '</button>';
      }).join('') + '</div>';
    };

    return '<div class="group"><h3 class="group-title">Template</h3><div class="tpl-grid">' + tpls + '</div></div>' +
      '<div class="group"><h3 class="group-title">Colour' + (m.accent ? '<button class="link-btn" data-act="reset-accent">Use template colour</button>' : '') + '</h3><div class="swatches">' + swatches + '</div></div>' +
      '<div class="group"><h3 class="group-title">Font</h3><div class="font-list">' + fonts + '</div></div>' +
      '<div class="group"><h3 class="group-title">Spacing and size</h3>' +
      '<label class="rng"><span>Text size</span><span class="val">' + m.fontScale + '%</span><input type="range" min="85" max="120" step="1" data-bind="meta.fontScale" data-num="1" data-fmt="%" value="' + m.fontScale + '"></label>' +
      '<label class="rng"><span>Line spacing</span><span class="val">' + Number(m.lineHeight).toFixed(2) + '</span><input type="range" min="1.2" max="1.8" step="0.05" data-bind="meta.lineHeight" data-num="1" data-fmt="2" value="' + m.lineHeight + '"></label>' +
      '<span class="rng"><span>Page margins</span></span>' + seg('set-margin', 'margin', [['narrow', 'Narrow'], ['normal', 'Normal'], ['wide', 'Wide']]) + '</div>' +
      '<div class="group"><h3 class="group-title">Photo</h3>' +
      '<label class="switch-row">Show photo on resume<span class="switch"><input type="checkbox" data-bind="meta.showPhoto"' + (m.showPhoto ? ' checked' : '') + '><i></i></span></label>' +
      '<span class="rng"><span>Photo shape</span></span>' + seg('set-shape', 'photoShape', [['circle', 'Round'], ['round', 'Soft'], ['square', 'Square']]) +
      (state.personal.photo ? '' : '<p class="tip" style="margin-top:-6px">Add a photo in Content, Personal details.</p>') + '</div>';
  };

  RB.ui.sections = function (state) {
    const rows = state.sections.map(function (s, i) {
      const isCustom = s.id.indexOf('custom_') === 0;
      return '<li class="sec-row' + (s.visible ? '' : ' off') + '" data-sec="' + s.id + '">' +
        '<button class="icon-btn sm" data-act="sec-toggle" data-id="' + s.id + '" aria-label="' + (s.visible ? 'Hide' : 'Show') + ' section" aria-pressed="' + s.visible + '">' + icon(s.visible ? 'eye' : 'eyeoff') + '</button>' +
        '<input class="sec-name" type="text" data-sec-title="' + s.id + '" value="' + esc(s.title) + '" aria-label="Section heading">' +
        '<button class="icon-btn sm" data-act="sec-move" data-id="' + s.id + '" data-dir="-1" aria-label="Move up"' + (i === 0 ? ' disabled' : '') + '>' + icon('up') + '</button>' +
        '<button class="icon-btn sm" data-act="sec-move" data-id="' + s.id + '" data-dir="1" aria-label="Move down"' + (i === state.sections.length - 1 ? ' disabled' : '') + '>' + icon('down') + '</button>' +
        (isCustom ? '<button class="icon-btn sm danger" data-act="remove" data-list="custom" data-id="' + s.id.replace('custom_', '') + '" aria-label="Delete section">' + icon('trash') + '</button>' : '') +
        '</li>';
    }).join('');
    return '<p class="hint">Reorder, rename or hide sections. Empty sections never show on the resume. With sidebar templates, Skills and Languages sit in the sidebar.</p>' +
      '<ul class="sec-list">' + rows + '</ul>' +
      '<button class="add-btn" data-act="add-custom">' + icon('plus') + 'Add custom section</button>';
  };

  /* ---------------------------------------------------------------- score */
  RB.insights = function (state, pageCount) {
    const p = state.personal;
    const exp = state.experience.filter(function (e) { return e.title || e.company || e.description; });
    const proj = state.projects.filter(function (e) { return e.name || e.description; });
    const edu = state.education.filter(function (e) { return e.degree || e.school; });
    const sumLen = String(state.summary || '').trim().length;
    const bulletLines = [];
    exp.concat(proj).forEach(function (e) {
      String(e.description || '').split(/\r?\n/).forEach(function (l) { if (l.trim()) bulletLines.push(l); });
    });
    const withNumbers = bulletLines.filter(function (l) { return /\d/.test(l); }).length;
    const skillCount = state.skills.reduce(function (n, s) { return n + String(s.items || '').split(/[,|\n;]/).filter(function (x) { return x.trim(); }).length; }, 0);
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((p.email || '').trim());

    const checks = [
      { w: 8,  ok: !!(p.fullName || '').trim(), label: 'Your name is at the top', tip: 'Add your full name in Personal details.' },
      { w: 7,  ok: !!(p.jobTitle || '').trim(), label: 'Headline under your name', tip: 'A short job title tells a recruiter who you are in two seconds.' },
      { w: 8,  ok: emailOk, label: 'A valid email address', tip: 'Use a simple, professional address that you check daily.' },
      { w: 5,  ok: !!(p.phone || '').trim(), label: 'Phone number', tip: 'Recruiters often call before they email.' },
      { w: 5,  ok: !!((p.linkedin || '') + (p.github || '') + (p.website || '')).trim(), label: 'A profile or portfolio link', tip: 'Link LinkedIn, GitHub or your portfolio.' },
      { w: 10, ok: sumLen >= 120 && sumLen <= 650, label: 'Summary of two to four sentences', tip: sumLen < 120 ? 'Write two to four sentences about what you do best.' : 'Trim the summary below about 650 characters.' },
      { w: 14, ok: exp.length + proj.length > 0, label: 'Experience or projects', tip: 'Add at least one job, internship or project.' },
      { w: 10, ok: bulletLines.length >= 6, label: 'At least six bullet points in total', tip: 'Give each role or project two to four bullet points.' },
      { w: 10, ok: withNumbers >= 2, label: 'Numbers that show impact', tip: 'Add figures: percentages, users, money, time saved.' },
      { w: 7,  ok: edu.length > 0, label: 'Education listed', tip: 'Add your degree and school.' },
      { w: 10, ok: skillCount >= 6, label: 'At least six skills', tip: 'List the tools and technologies the job asks for.' },
      { w: 6,  ok: pageCount <= 2, label: 'Two pages or fewer', tip: 'Shorten or tighten spacing in Design to fit two pages.' }
    ];
    const score = checks.reduce(function (n, c) { return n + (c.ok ? c.w : 0); }, 0);
    return { score: score, checks: checks };
  };

  const VERBS = ['Led', 'Built', 'Designed', 'Launched', 'Reduced', 'Increased', 'Automated', 'Optimised', 'Delivered', 'Mentored',
    'Migrated', 'Streamlined', 'Analysed', 'Shipped', 'Scaled', 'Negotiated', 'Improved', 'Created', 'Owned', 'Coordinated'];

  RB.ui.score = function (state, ui) {
    const r = RB.insights(state, ui.pageCount || 1);
    const C = 2 * Math.PI * 41;
    const msg = r.score >= 85 ? 'Strong resume. Recruiters will find what they need fast.'
      : r.score >= 60 ? 'Good start. A few quick fixes will make it stronger.'
      : 'Early draft. Work through the list below.';
    const list = r.checks.slice().sort(function (a, b) { return (a.ok ? 1 : 0) - (b.ok ? 1 : 0); }).map(function (c) {
      return '<li class="' + (c.ok ? 'ok' : 'todo') + '"><span class="mk">' + (c.ok ? icon('check') : '') + '</span><div><strong>' + esc(c.label) + '</strong>' +
        (c.ok ? '' : '<small>' + esc(c.tip) + '</small>') + '</div></li>';
    }).join('');
    return '<div class="score"><div class="ring"><svg viewBox="0 0 96 96"><circle class="bg" cx="48" cy="48" r="41"/>' +
      '<circle class="fg" cx="48" cy="48" r="41" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - r.score / 100)).toFixed(1) + '"/></svg><b>' + r.score + '</b></div>' +
      '<div class="score-text"><h3>Resume score</h3><p>' + msg + '</p></div></div>' +
      '<ul class="checks">' + list + '</ul>' +
      '<div class="group" style="border:0;margin-top:14px"><h3 class="group-title">Strong openers for bullet points</h3>' +
      '<p class="tip" style="margin:-6px 0 10px">Click a word to copy it.</p><div class="verbs">' +
      VERBS.map(function (v) { return '<button class="verb" data-act="copy-verb" data-v="' + v + '">' + v + '</button>'; }).join('') + '</div></div>';
  };

})(window.RB = window.RB || {});
