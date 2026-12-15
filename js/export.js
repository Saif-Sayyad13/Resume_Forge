/* ResumeForge - exporting: PDF (with hidden text layer + live links), PNG, print, JSON */
(function (RB) {
  'use strict';

  const X = RB.exporter = {};

  function safeName(state, ext) {
    const full = String(state.personal.fullName || '').trim();
    let base = full ? full + '_Resume' : String(state.name || 'Resume').trim();
    base = base.replace(/[^\w\s.-]+/g, '').replace(/\s+/g, '_').slice(0, 70) || 'Resume';
    return base + ext;
  }

  function saveBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 4000);
  }
  X.saveBlob = saveBlob;

  /* Put every page into an off-screen stage at exact A4 pixel size */
  async function buildStage(state) {
    const r = RB.renderPages(state);
    const stage = document.createElement('div');
    stage.id = 'pdf-stage';
    stage.innerHTML = r.pages.join('');
    document.body.appendChild(stage);

    // make sure every font is really loaded before we draw
    try {
      const fams = {};
      stage.querySelectorAll('.page, .nm').forEach(function (el) {
        fams[getComputedStyle(el).fontFamily] = true;
      });
      const loads = [];
      Object.keys(fams).forEach(function (f) {
        [400, 500, 600, 700].forEach(function (w) { loads.push(document.fonts.load(w + ' 14px ' + f)); });
      });
      await Promise.all(loads);
      await document.fonts.ready;
    } catch (e) { /* fonts API missing: carry on */ }

    // wait for images (photo)
    const imgs = Array.prototype.slice.call(stage.querySelectorAll('img'));
    await Promise.all(imgs.map(function (img) {
      return img.complete ? Promise.resolve() : new Promise(function (res) { img.onload = img.onerror = res; });
    }));
    return { stage: stage, pages: Array.prototype.slice.call(stage.querySelectorAll('.page')), count: r.count };
  }

  function raster(el, scale) {
    return window.html2canvas(el, {
      scale: scale,
      backgroundColor: '#ffffff',
      useCORS: true,
      logging: false,
      width: RB.PAGE_W,
      height: RB.PAGE_H,
      windowWidth: RB.PAGE_W,
      windowHeight: RB.PAGE_H,
      scrollX: 0,
      scrollY: 0
    });
  }

  /* Invisible text on top of the picture: makes the PDF searchable and readable by recruiting software */
  function addTextLayer(pdf, pageEl) {
    try {
      const pr = pageEl.getBoundingClientRect();
      const k = 210 / pr.width;                        // mm per CSS pixel
      const walker = document.createTreeWalker(pageEl, NodeFilter.SHOW_TEXT, null);
      const range = document.createRange();
      let node;
      pdf.setFont('helvetica', 'normal');
      while ((node = walker.nextNode())) {
        const text = node.nodeValue.replace(/\s+/g, ' ').trim();
        if (!text || !node.parentElement) continue;
        const cs = getComputedStyle(node.parentElement);
        if (cs.display === 'none' || cs.visibility === 'hidden') continue;
        range.selectNodeContents(node);
        const r = range.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        const fsPx = parseFloat(cs.fontSize) || 13;
        pdf.setFontSize(fsPx * 0.75);
        const x = (r.left - pr.left) * k;
        const y = (r.top - pr.top + Math.min(r.height, fsPx * 1.25) * 0.82) * k;
        const multi = r.height > fsPx * 1.9;
        try {
          pdf.text(text, x, y, { renderingMode: 'invisible', maxWidth: multi ? r.width * k : undefined });
        } catch (e) { /* skip text the built-in font cannot encode */ }
      }
    } catch (e) { /* best effort only */ }
  }

  /* Clickable links (email, website, LinkedIn, GitHub) */
  function addLinks(pdf, pageEl) {
    try {
      const pr = pageEl.getBoundingClientRect();
      const k = 210 / pr.width;
      pageEl.querySelectorAll('a[href]').forEach(function (a) {
        Array.prototype.forEach.call(a.getClientRects(), function (r) {
          if (!r.width || !r.height) return;
          pdf.link((r.left - pr.left) * k, (r.top - pr.top) * k, r.width * k, r.height * k, { url: a.href });
        });
      });
    } catch (e) { /* best effort only */ }
  }

  X.pdf = async function (state) {
    if (!window.html2canvas || !window.jspdf) throw new Error('PDF libraries did not load. Check that the vendor folder is next to index.html.');
    const built = await buildStage(state);
    try {
      const scale = built.count > 3 ? 2.2 : 3;
      const pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });
      pdf.setProperties({
        title: (state.personal.fullName ? state.personal.fullName + ' - Resume' : 'Resume'),
        author: state.personal.fullName || '',
        subject: 'Resume',
        creator: 'ResumeForge'
      });
      for (let i = 0; i < built.pages.length; i++) {
        const el = built.pages[i];
        const canvas = await raster(el, scale);
        if (i > 0) pdf.addPage();
        pdf.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
        addTextLayer(pdf, el);
        addLinks(pdf, el);
        // let the browser breathe between pages
        await new Promise(function (r) { setTimeout(r, 20); });
      }
      pdf.save(safeName(state, '.pdf'));
      return built.count;
    } finally {
      built.stage.remove();
    }
  };

  X.png = async function (state) {
    const built = await buildStage(state);
    try {
      for (let i = 0; i < built.pages.length; i++) {
        const canvas = await raster(built.pages[i], 2.5);
        const blob = await new Promise(function (res) { canvas.toBlob(res, 'image/png'); });
        saveBlob(blob, safeName(state, built.pages.length > 1 ? '_page' + (i + 1) + '.png' : '.png'));
        await new Promise(function (r) { setTimeout(r, 350); });
      }
      return built.count;
    } finally {
      built.stage.remove();
    }
  };

  /* Print / "Save as PDF" from the browser: real text, perfect for ATS */
  X.fillPrint = function (state) {
    const root = document.getElementById('print-root');
    root.innerHTML = RB.renderPages(state).pages.join('');
  };
  X.clearPrint = function () {
    const root = document.getElementById('print-root');
    if (root) root.innerHTML = '';
  };

  /* data file */
  X.exportJSON = function (state) {
    const payload = JSON.stringify({ app: 'ResumeForge', version: 1, data: state }, null, 2);
    saveBlob(new Blob([payload], { type: 'application/json' }), safeName(state, '').replace(/_Resume$/, '') + '_resume-data.json');
  };

  X.parseJSON = function (text) {
    const obj = JSON.parse(text);
    const data = obj && obj.data && obj.data.personal ? obj.data : obj;
    if (!data || typeof data !== 'object' || !data.personal) throw new Error('This file is not a ResumeForge data file.');
    return RB.normalize(data);
  };

})(window.RB = window.RB || {});
