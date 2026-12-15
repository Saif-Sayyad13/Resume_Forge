/* ResumeForge - app wiring */
(function (RB) {
  'use strict';

  const STORE_KEY = 'resumeforge.v1';
  const THEME_KEY = 'resumeforge.theme';
  const $ = function (s, r) { return (r || document).querySelector(s); };
  const icon = RB.ui.icon;

  let state;
  let hist = [];
  let future = [];
  let lastSnap = '';
  const timers = {};
  const ui = {
    tab: 'content', open: { personal: true }, openEntry: {},
    pageCount: 1, zoomMode: 'fit', zoom: 1,
    thumbCache: null, thumbDirty: true, first: true
  };

  const appEl = $('#app');
  const panelBody = $('#panel-body');
  const pagesEl = $('#pages');
  const scaler = $('#scaler');
  const deskScroll = $('#desk-scroll');
  const deskInfo = $('#desk-info');
  const docName = $('#doc-name');
  const menuEl = $('#menu');
  const zoomVal = $('#zoom-val');

  /* ---------------------------------------------------------------- utils */
  function toast(msg, kind) {
    const host = $('#toasts');
    const t = document.createElement('div');
    t.className = 'toast' + (kind === 'err' ? ' err' : '');
    t.textContent = msg;
    host.appendChild(t);
    setTimeout(function () { t.classList.add('out'); }, kind === 'err' ? 5200 : 2600);
    setTimeout(function () { t.remove(); }, kind === 'err' ? 5600 : 3000);
  }

  function debounce(name, fn, ms) {
    clearTimeout(timers[name]);
    timers[name] = setTimeout(fn, ms);
  }

  function setPath(path, value) {
    const keys = path.split('.');
    let o = state;
    for (let i = 0; i < keys.length - 1; i++) o = o[keys[i]];
    o[keys[keys.length - 1]] = value;
  }

  /* ----------------------------------------------------------- persistence */
  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return { state: RB.normalize(JSON.parse(raw)), fresh: false };
    } catch (e) { /* private mode or corrupt data: fall through */ }
    return { state: RB.normalize(RB.sample()), fresh: true };
  }

  function saveNow() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
      $('#saved').textContent = 'Saved on this device';
    } catch (e) {
      $('#saved').textContent = 'Could not save (storage full or blocked)';
    }
  }

  /* --------------------------------------------------------------- history */
  const snap = function () { return JSON.stringify(state); };

  function updateUndo() {
    $('#btn-undo').disabled = !hist.length;
    $('#btn-redo').disabled = !future.length;
  }
  function pushHistory() {
    const s = snap();
    if (s === lastSnap) return;
    hist.push(lastSnap);
    if (hist.length > 120) hist.shift();
    future = [];
    lastSnap = s;
    updateUndo();
  }
  function flushHistory() { clearTimeout(timers.hist); pushHistory(); }

  function restore(s) {
    state = RB.normalize(JSON.parse(s));
    docName.value = state.name;
    ui.thumbDirty = true;
    renderPanel();
    renderPreview();
    saveNow();
    updateUndo();
  }
  function undo() {
    flushHistory();
    if (!hist.length) return;
    future.push(lastSnap);
    lastSnap = hist.pop();
    restore(lastSnap);
  }
  function redo() {
    if (!future.length) return;
    hist.push(lastSnap);
    lastSnap = future.pop();
    restore(lastSnap);
  }

  /* any change to the resume goes through here */
  function touch(o) {
    o = o || {};
    if (!o.keepThumbs) ui.thumbDirty = true;
    debounce('preview', renderPreview, 40);
    debounce('save', saveNow, 400);
    if (o.now) { flushHistory(); } else { debounce('hist', pushHistory, 650); }
    if (ui.tab === 'design' && !o.keepThumbs) debounce('thumbs', function () { renderThumbs(true); }, 450);
  }

  /* --------------------------------------------------------------- preview */
  function renderPreview() {
    const r = RB.renderPages(state);
    ui.pageCount = r.count;
    pagesEl.innerHTML = r.pages.map(function (h, i) {
      return '<div class="sheet">' + h + '<div class="sheet-label">Page ' + (i + 1) + ' of ' + r.count + '</div></div>';
    }).join('');

    let info = '<span>' + r.count + (r.count === 1 ? ' page' : ' pages') + '</span>';
    if (r.count > 2) info += '<span class="chip-warn">' + icon('alert') + 'Over two pages. Try tighter margins in Design.</span>';
    if (r.warn === 'sidebar') info += '<span class="chip-warn">' + icon('alert') + 'Sidebar is full. Shorten Skills or Languages.</span>';
    $('#info-main').innerHTML = info;

    applyZoom();
    if (ui.first) {
      ui.first = false;
      scaler.classList.add('intro');
    }
    if (ui.tab === 'score') {
      const st = panelBody.scrollTop;
      panelBody.innerHTML = RB.ui.score(state, ui);
      panelBody.scrollTop = st;
    }
  }

  function applyZoom() {
    const pad = window.innerWidth <= 980 ? 20 : 48;
    const avail = deskScroll.clientWidth - pad;
    const fit = Math.max(0.3, Math.min(1.15, avail / RB.PAGE_W));
    const z = ui.zoomMode === 'fit' ? fit : ui.zoom;
    ui.zoom = z;
    pagesEl.style.transform = 'scale(' + z + ')';
    scaler.style.width = (RB.PAGE_W * z) + 'px';
    scaler.style.height = (pagesEl.offsetHeight * z) + 'px';
    zoomVal.textContent = Math.round(z * 100) + '%';
    zoomVal.title = ui.zoomMode === 'fit' ? 'Fitted to width' : 'Click to fit to width';
  }

  /* ---------------------------------------------------------------- panels */
  function renderPanel() {
    const st = panelBody.scrollTop;
    const t = ui.tab;
    panelBody.innerHTML = t === 'content' ? RB.ui.content(state, ui)
      : t === 'design' ? RB.ui.design(state, ui)
      : t === 'sections' ? RB.ui.sections(state, ui)
      : RB.ui.score(state, ui);
    panelBody.scrollTop = st;
    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (b) {
      b.setAttribute('aria-selected', String(b.dataset.tab === t));
    });
    if (t === 'design') renderThumbs(false);
  }

  function sizeThumbs() {
    Array.prototype.forEach.call(document.querySelectorAll('.thumb'), function (th) {
      const w = th.clientWidth;
      if (w) th.style.setProperty('--ts', (w / RB.PAGE_W).toFixed(4));
    });
  }

  function renderThumbs(force) {
    if (ui.tab !== 'design') return;
    const slots = document.querySelectorAll('.thumb-page');
    if (!slots.length) return;
    if (force || ui.thumbDirty || !ui.thumbCache) {
      ui.thumbCache = {};
      RB.TEMPLATES.forEach(function (t) {
        ui.thumbCache[t.id] = RB.renderPages(state, { template: t.id }).pages[0];
      });
      ui.thumbDirty = false;
    }
    Array.prototype.forEach.call(slots, function (el) { el.innerHTML = ui.thumbCache[el.dataset.tpl] || ''; });
    sizeThumbs();
  }

  function refreshEntryTitle(list, id) {
    const item = state[list].find(function (x) { return x.id === id; });
    const card = panelBody.querySelector('[data-entry="' + id + '"]');
    if (!item || !card || !RB.LISTS[list]) return;
    const t = RB.entryTitles(list, item);
    card.querySelector('.entry-name').textContent = t.name;
    card.querySelector('.entry-sub').textContent = t.sub;
  }

  /* ----------------------------------------------------------- list actions */
  function moveIn(arr, idKey, id, dir) {
    const i = arr.findIndex(function (x) { return x[idKey] === id; });
    const j = i + dir;
    if (i < 0 || j < 0 || j >= arr.length) return false;
    const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    return true;
  }

  function addItem(list) {
    const def = RB.LISTS[list];
    const item = def.blank();
    state[list].push(item);
    ui.open[list] = true;
    ui.openEntry[item.id] = true;
    renderPanel();
    touch({ now: true });
    setTimeout(function () {
      const card = panelBody.querySelector('[data-entry="' + item.id + '"]');
      if (!card) return;
      card.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      const f = card.querySelector('.inp');
      if (f) f.focus({ preventScroll: true });
    }, 40);
  }

  function addCustom() {
    const c = { id: RB.uid(), title: 'Custom section', content: '' };
    state.custom.push(c);
    state.sections.push({ id: 'custom_' + c.id, title: 'Custom section', visible: true });
    ui.tab = ui.tab === 'sections' ? 'sections' : 'content';
    ui.open['custom_' + c.id] = true;
    renderPanel();
    touch({ now: true });
    toast('Section added. Write its content in Content.');
  }

  function removeItem(list, id) {
    if (list === 'custom') {
      state.custom = state.custom.filter(function (c) { return c.id !== id; });
      state.sections = state.sections.filter(function (s) { return s.id !== 'custom_' + id; });
    } else {
      state[list] = state[list].filter(function (x) { return x.id !== id; });
    }
    renderPanel();
    touch({ now: true });
    toast('Removed. Press Undo to bring it back.');
  }

  /* ----------------------------------------------------------------- photo */
  function handlePhoto(file) {
    if (!file) return;
    if (!/^image\//.test(file.type)) { toast('Please choose an image file (JPG or PNG).', 'err'); return; }
    const fr = new FileReader();
    fr.onload = function () {
      const img = new Image();
      img.onload = function () {
        const s = Math.min(img.width, img.height);
        const c = document.createElement('canvas');
        c.width = c.height = 360;
        const g = c.getContext('2d');
        g.fillStyle = '#ffffff'; g.fillRect(0, 0, 360, 360);
        g.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, 360, 360);
        state.personal.photo = c.toDataURL('image/jpeg', 0.88);
        state.meta.showPhoto = true;
        renderPanel();
        touch({ now: true });
      };
      img.onerror = function () { toast('That image could not be read. Try a JPG or PNG.', 'err'); };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  }

  /* ------------------------------------------------------------------ menu */
  const MENU = [
    { act: 'print', ico: 'print', t: 'Print or save as text PDF', s: 'Selectable text, best for job portals' },
    { act: 'png', ico: 'image', t: 'Download as image (PNG)' },
    'sep',
    { act: 'json-export', ico: 'save', t: 'Save data file (.json)', s: 'Back up and reopen later' },
    { act: 'json-import', ico: 'upload', t: 'Open data file' },
    'sep',
    { act: 'sample', ico: 'spark', t: 'Load sample resume' },
    { act: 'clear', ico: 'trash', t: 'Clear everything', danger: true }
  ];
  menuEl.innerHTML = MENU.map(function (m) {
    if (m === 'sep') return '<div class="menu-sep" role="separator"></div>';
    return '<button class="menu-item' + (m.danger ? ' danger' : '') + '" role="menuitem" data-act="' + m.act + '">' + icon(m.ico) +
      '<span>' + m.t + (m.s ? '<small>' + m.s + '</small>' : '') + '</span></button>';
  }).join('');

  function setMenu(open) {
    menuEl.hidden = !open;
    $('#btn-more').setAttribute('aria-expanded', String(open));
  }

  /* ----------------------------------------------------------------- export */
  async function doPDF() {
    const btn = $('#btn-pdf');
    if (btn.disabled) return;
    flushHistory(); saveNow();
    btn.disabled = true;
    const lab = $('.btn-label', btn);
    const old = lab.textContent;
    lab.textContent = 'Preparing...';
    $('#ico-pdf').innerHTML = icon('reset', 'spin');
    try {
      const n = await RB.exporter.pdf(state);
      toast('PDF downloaded (' + n + (n === 1 ? ' page' : ' pages') + ')');
    } catch (err) {
      console.error(err);
      toast('Could not create the PDF: ' + (err && err.message ? err.message : err), 'err');
    } finally {
      btn.disabled = false;
      lab.textContent = old;
      $('#ico-pdf').innerHTML = icon('download');
    }
  }

  async function doPNG() {
    try {
      toast('Preparing image...');
      await RB.exporter.png(state);
    } catch (err) {
      console.error(err);
      toast('Could not create the image: ' + err.message, 'err');
    }
  }

  function doImport(file) {
    if (!file) return;
    const fr = new FileReader();
    fr.onload = function () {
      try {
        state = RB.exporter.parseJSON(String(fr.result));
        hist = []; future = []; lastSnap = snap();
        docName.value = state.name;
        ui.thumbDirty = true; ui.openEntry = {};
        renderPanel(); renderPreview(); saveNow(); updateUndo();
        toast('Resume loaded from file');
      } catch (e) {
        toast(e.message || 'That file could not be opened.', 'err');
      }
    };
    fr.readAsText(file);
  }

  function replaceState(next, msg) {
    flushHistory();
    state = next;
    docName.value = state.name;
    ui.thumbDirty = true; ui.openEntry = {};
    renderPanel(); renderPreview(); saveNow();
    pushHistory();
    toast(msg);
  }

  /* ----------------------------------------------------------------- theme */
  function setTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    $('#btn-theme').innerHTML = icon(t === 'dark' ? 'sun' : 'moon');
    try { localStorage.setItem(THEME_KEY, t); } catch (e) { /* ignore */ }
  }

  /* ------------------------------------------------------------- listeners */
  panelBody.addEventListener('input', function (e) {
    const t = e.target;
    if (t.dataset.act === 'custom-accent') {
      state.meta.accent = t.value;
      touch();
      return;
    }
    if (t.dataset.bind) {
      let v = t.value;
      if (t.type === 'checkbox') v = t.checked;
      else if (t.dataset.num) v = Number(t.value);
      setPath(t.dataset.bind, v);
      if (t.type === 'range') {
        const out = t.closest('.rng').querySelector('.val');
        out.textContent = t.dataset.fmt === '%' ? t.value + '%' : Number(t.value).toFixed(2);
      }
      touch();
      return;
    }
    if (t.dataset.list) {
      const item = state[t.dataset.list].find(function (x) { return x.id === t.dataset.id; });
      if (!item) return;
      item[t.dataset.field] = t.value;
      refreshEntryTitle(t.dataset.list, t.dataset.id);
      touch();
      return;
    }
    if (t.dataset.secTitle) {
      const s = state.sections.find(function (x) { return x.id === t.dataset.secTitle; });
      if (s) { s.title = t.value; touch(); }
    }
  });

  docName.addEventListener('input', function () {
    state.name = docName.value;
    debounce('save', saveNow, 400);
    debounce('hist', pushHistory, 650);
  });

  document.addEventListener('click', function (e) {
    // close the menu when clicking elsewhere
    if (!menuEl.hidden && !e.target.closest('#menu') && !e.target.closest('#btn-more')) setMenu(false);

    const tabBtn = e.target.closest('.tab');
    if (tabBtn) {
      ui.tab = tabBtn.dataset.tab;
      renderPanel();
      panelBody.scrollTop = 0;
      if (ui.tab === 'design') setTimeout(sizeThumbs, 0);
      return;
    }
    const viewBtn = e.target.closest('.mobile-switch button');
    if (viewBtn) {
      appEl.dataset.view = viewBtn.dataset.view;
      Array.prototype.forEach.call(document.querySelectorAll('.mobile-switch button'), function (b) {
        b.setAttribute('aria-pressed', String(b === viewBtn));
      });
      if (viewBtn.dataset.view === 'preview') applyZoom(); else renderThumbs(false);
      return;
    }

    const el = e.target.closest('[data-act]');
    if (!el || el.tagName === 'INPUT') return;
    const act = el.dataset.act;
    const d = el.dataset;

    switch (act) {
      case 'undo': undo(); break;
      case 'redo': redo(); break;
      case 'theme': setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'); break;
      case 'menu': setMenu(menuEl.hidden); break;
      case 'pdf': doPDF(); break;
      case 'print': setMenu(false); window.print(); break;
      case 'png': setMenu(false); doPNG(); break;
      case 'json-export': setMenu(false); RB.exporter.exportJSON(state); toast('Data file saved'); break;
      case 'json-import': setMenu(false); $('#file-json').click(); break;
      case 'sample':
        setMenu(false);
        if (window.confirm('Replace your current resume with the sample? You can undo this.')) replaceState(RB.normalize(RB.sample()), 'Sample resume loaded');
        break;
      case 'clear':
        setMenu(false);
        if (window.confirm('Clear everything and start from a blank resume? You can undo this.')) {
          const keep = state.meta;
          const blank = RB.blank();
          blank.meta = Object.assign(RB.defaultMeta(), keep);
          replaceState(blank, 'Cleared. Start typing on the left.');
          ui.tab = 'content'; ui.open = { personal: true }; renderPanel();
        }
        break;

      case 'zoom-in': ui.zoomMode = 'manual'; ui.zoom = Math.min(2, ui.zoom + 0.1); applyZoom(); break;
      case 'zoom-out': ui.zoomMode = 'manual'; ui.zoom = Math.max(0.3, ui.zoom - 0.1); applyZoom(); break;
      case 'zoom-fit': ui.zoomMode = 'fit'; applyZoom(); break;

      case 'toggle-card': {
        const open = el.getAttribute('aria-expanded') !== 'true';
        el.setAttribute('aria-expanded', String(open));
        el.nextElementSibling.hidden = !open;
        ui.open[d.card] = open;
        break;
      }
      case 'toggle-entry': {
        const open = el.getAttribute('aria-expanded') !== 'true';
        el.setAttribute('aria-expanded', String(open));
        el.closest('.entry').querySelector('.entry-body').hidden = !open;
        ui.openEntry[d.id] = open;
        break;
      }
      case 'add': addItem(d.list); break;
      case 'add-custom': addCustom(); break;
      case 'remove': removeItem(d.list, d.id); break;
      case 'move':
        if (moveIn(state[d.list], 'id', d.id, Number(d.dir))) { renderPanel(); touch({ now: true }); }
        break;
      case 'sec-toggle': {
        const s = state.sections.find(function (x) { return x.id === d.id; });
        if (s) { s.visible = !s.visible; renderPanel(); touch({ now: true }); }
        break;
      }
      case 'sec-move':
        if (moveIn(state.sections, 'id', d.id, Number(d.dir))) { renderPanel(); touch({ now: true }); }
        break;

      case 'photo-upload': $('#file-photo').click(); break;
      case 'photo-remove': state.personal.photo = ''; renderPanel(); touch({ now: true }); break;

      case 'set-template':
        state.meta.template = d.id; renderPanel(); touch({ now: true, keepThumbs: true }); break;
      case 'set-accent': state.meta.accent = d.color; renderPanel(); touch({ now: true }); break;
      case 'reset-accent': state.meta.accent = null; renderPanel(); touch({ now: true }); break;
      case 'set-font': state.meta.font = d.font || null; renderPanel(); touch({ now: true }); break;
      case 'set-margin': state.meta.margin = d.val; renderPanel(); touch({ now: true }); break;
      case 'set-shape': state.meta.photoShape = d.val; renderPanel(); touch({ now: true }); break;

      case 'copy-verb':
        (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(d.v) : Promise.reject())
          .then(function () { toast('Copied "' + d.v + '"'); })
          .catch(function () { toast('Copy is blocked here. Type it in manually: ' + d.v); });
        break;
      default: break;
    }
  });

  $('#file-json').addEventListener('change', function (e) { doImport(e.target.files[0]); e.target.value = ''; });
  $('#file-photo').addEventListener('change', function (e) { handlePhoto(e.target.files[0]); e.target.value = ''; });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !menuEl.hidden) { setMenu(false); $('#btn-more').focus(); return; }
    const tag = (e.target.tagName || '').toLowerCase();
    const typing = tag === 'input' || tag === 'textarea' || tag === 'select';
    if ((e.ctrlKey || e.metaKey) && !typing) {
      const k = e.key.toLowerCase();
      if (k === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
      else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); redo(); }
    }
  });

  window.addEventListener('resize', function () {
    debounce('resize', function () { applyZoom(); sizeThumbs(); }, 80);
  });
  window.addEventListener('beforeprint', function () { RB.exporter.fillPrint(state); });
  window.addEventListener('afterprint', function () { RB.exporter.clearPrint(); });

  /* ------------------------------------------------------------------ init */
  (function init() {
    const loaded = loadState();
    state = loaded.state;
    lastSnap = snap();

    let theme = 'light';
    try {
      theme = localStorage.getItem(THEME_KEY) ||
        (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    } catch (e) { /* ignore */ }
    setTheme(theme);

    $('#btn-undo').innerHTML = icon('undo');
    $('#btn-redo').innerHTML = icon('redo');
    $('#btn-more').innerHTML = icon('more');
    $('#ico-pdf').innerHTML = icon('download');
    $('#ico-zin').innerHTML = icon('plus');
    $('#ico-zout').innerHTML = icon('minus');
    deskInfo.innerHTML = '<span id="info-main"></span><span class="saved" id="saved"></span>';
    docName.value = state.name;
    updateUndo();

    renderPanel();
    renderPreview();

    // measurements depend on web fonts: redo them once fonts are ready
    if (document.fonts) {
      const redo = function () { ui.thumbDirty = true; renderPreview(); if (ui.tab === 'design') renderThumbs(true); };
      if (document.fonts.ready) document.fonts.ready.then(redo);
      if (document.fonts.addEventListener) {
        document.fonts.addEventListener('loadingdone', function () { debounce('fonts', redo, 60); });
      }
    }

    if (loaded.fresh) {
      setTimeout(function () { toast('Sample resume loaded. Type on the left and watch it update.'); }, 700);
    }
  })();

  RB.app = { getState: function () { return state; }, toast: toast };

})(window.RB = window.RB || {});
