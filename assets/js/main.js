/* OXY PACK GLOBAL — site scripts */
(function () {
  // Analytics: send an event to Google Analytics when the Google tag is on the page
  function track(name, params) {
    if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
  }
  // Count calls, WhatsApp chats and emails as leads (button location helps compare CTAs)
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    var where = a.closest('.mbar') ? 'mobile_bar' : a.closest('.wa-float') ? 'floating_button'
      : a.closest('header, .topbar') ? 'header' : a.closest('footer') ? 'footer' : 'page';
    if (href.indexOf('tel:') === 0) track('generate_lead', { method: 'phone', link_location: where });
    else if (href.indexOf('https://wa.me/') === 0) track('generate_lead', { method: 'whatsapp', link_location: where });
    else if (href.indexOf('mailto:') === 0) track('generate_lead', { method: 'email', link_location: where });
  });

  // Mobile menu
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('mobile-nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Reveal on scroll
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -60px 0px' });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('in'); });
  }

  // Gallery lightbox
  var openers = document.querySelectorAll('.m-open');
  if (openers.length && typeof HTMLDialogElement === 'function') {
    var lb = document.createElement('dialog');
    lb.className = 'lb';
    lb.innerHTML = '<button type="button" class="lb-close" aria-label="Close">×</button><figure><img alt=""><figcaption></figcaption></figure>';
    document.body.appendChild(lb);
    var lbImg = lb.querySelector('img'), lbCap = lb.querySelector('figcaption');
    lb.querySelector('.lb-close').addEventListener('click', function () { lb.close(); });
    lb.addEventListener('click', function (ev) { if (ev.target === lb) lb.close(); });
    openers.forEach(function (b) {
      b.addEventListener('click', function () {
        var img = b.querySelector('img');
        lbImg.src = img.currentSrc || img.src;
        lbImg.alt = img.alt;
        lbCap.textContent = b.getAttribute('data-caption') || '';
        lb.showModal();
      });
    });
  }

  // Footer year
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // Quote buttons jump to the form when this page has one
  if (document.getElementById('quote-form')) {
    document.querySelectorAll('[data-quote]').forEach(function (a) {
      a.setAttribute('href', '#quote-form');
      a.addEventListener('click', function () {
        if (nav && nav.classList.contains('open')) { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
      });
    });
  }

  // Product filter (products page)
  var filterBtns = document.querySelectorAll('.pfilter button');
  var pcards = document.querySelectorAll('#pgrid .pcard');
  filterBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-filter');
      filterBtns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      pcards.forEach(function (c) { c.hidden = !(f === 'all' || c.getAttribute('data-cat') === f); });
    });
  });

  // Box weight estimator + quote brief builder (guide pages with [data-brief-tool])
  document.querySelectorAll('[data-brief-tool]').forEach(function (tool) {
    var f = function (k) { return tool.querySelector('[data-bt="' + k + '"]'); };
    var out = function (k) { return tool.querySelector('[data-bt-out="' + k + '"]'); };
    var num = function (k) { var v = parseFloat(f(k).value); return isFinite(v) && v > 0 ? v : 0; };
    var fmt = function (n) { return Math.round(n).toLocaleString('en-IN'); };
    var state = {};
    function calc() {
      var l = num('l'), w = num('w'), h = num('h'), ply = parseInt(f('ply').value, 10), gsm = num('gsm');
      var qty = num('qty'), rate = num('rate');
      var liners = (ply + 1) / 2, flutes = (ply - 1) / 2;
      var sheetL = 2 * (l + w) + 35, sheetW = h + w;
      var area = sheetL * sheetW / 1e6;
      var grams = area * (liners * gsm + flutes * 120 * 1.4);
      state = { l: l, w: w, h: h, ply: ply, gsm: gsm, qty: qty, print: f('print').value, grams: grams };
      var ok = l && w && h;
      out('sheet').textContent = ok ? fmt(sheetL) + ' x ' + fmt(sheetW) + ' mm' : 'enter all three sizes';
      out('weight').textContent = ok ? 'about ' + fmt(grams) + ' g' : '–';
      out('total').textContent = ok && qty ? 'about ' + fmt(grams * qty / 1000) + ' kg' : '–';
      out('cost').textContent = ok && rate ? 'about ₹' + (grams / 1000 * rate).toFixed(2) : 'enter a rate';
    }
    tool.addEventListener('input', calc);
    tool.addEventListener('change', calc);
    calc();
    var apply = tool.querySelector('[data-bt-apply]');
    var msgEl = document.getElementById('message');
    if (apply && msgEl) {
      apply.addEventListener('click', function () {
        msgEl.value = 'Corrugated box quote request\n' +
          'Size (internal): ' + state.l + ' x ' + state.w + ' x ' + state.h + ' mm\n' +
          'Ply: ' + state.ply + ' ply, liner paper ' + state.gsm + ' GSM\n' +
          'Printing: ' + state.print + '\n' +
          'Quantity: ' + (state.qty ? state.qty.toLocaleString('en-IN') : 'to confirm') + ' boxes\n' +
          'Estimated board weight: about ' + Math.round(state.grams) + ' g per box\n';
        var qtyEl = document.getElementById('quantity');
        if (qtyEl && state.qty && !qtyEl.value) qtyEl.value = state.qty.toLocaleString('en-IN') + ' boxes';
        var catEl = document.getElementById('category');
        if (catEl) catEl.selectedIndex = 0;
        track('select_content', { content_type: 'brief_tool', item_id: location.pathname });
        var q = document.getElementById('quote');
        if (q) q.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(function () { var n = document.getElementById('name'); if (n) n.focus({ preventScroll: true }); }, 600);
      });
    }
  });

  // Table filter: an input[data-table-filter] filters the body rows of tables inside the same [data-filter-scope]
  document.querySelectorAll('[data-filter-scope]').forEach(function (scope) {
    var input = scope.querySelector('[data-table-filter]');
    var rows = scope.querySelectorAll('tbody tr');
    var empty = scope.querySelector('[data-filter-empty]');
    if (!input || !rows.length) return;
    input.addEventListener('input', function () {
      var q = input.value.trim().toLowerCase(), shown = 0;
      rows.forEach(function (r) { var hit = !q || r.textContent.toLowerCase().indexOf(q) !== -1; r.hidden = !hit; if (hit) shown++; });
      if (empty) empty.hidden = shown > 0;
    });
  });

  // Generic quote brief builder ([data-brief-builder]): fields marked data-brief-label
  // become "Label: value" lines, previewed live and copied into the quote form on request.
  document.querySelectorAll('[data-brief-builder]').forEach(function (tool) {
    var fields = tool.querySelectorAll('[data-brief-label]');
    var preview = tool.querySelector('[data-brief-preview]');
    var title = tool.getAttribute('data-brief-title') || 'Quote request';
    // Optional courier weight calculator: inputs with data-vol="l|w|h|kg|div", outputs [data-vol-out="vol|charge"]
    var volF = function (k) { var el = tool.querySelector('[data-vol="' + k + '"]'); var v = el ? parseFloat(el.value) : NaN; return isFinite(v) && v > 0 ? v : 0; };
    var vol = null;
    function calcVol() {
      if (!tool.querySelector('[data-vol]')) return;
      var l = volF('l'), w = volF('w'), h = volF('h'), kg = volF('kg'), div = volF('div') || 5000;
      vol = l && w && h ? { v: l * w * h / div, kg: kg } : null;
      var vOut = tool.querySelector('[data-vol-out="vol"]'), cOut = tool.querySelector('[data-vol-out="charge"]');
      if (vOut) vOut.textContent = vol ? vol.v.toFixed(2) + ' kg' : 'enter box size';
      if (cOut) cOut.textContent = vol ? Math.max(vol.v, kg).toFixed(2) + ' kg' + (kg && vol.v > kg ? ' (by size)' : kg ? ' (by weight)' : '') : '–';
    }
    // Optional order planner: input[data-plan-target] date, [data-plan-weeks] steps with [data-plan-date] outputs
    var plan = tool.querySelector('[data-plan-target]');
    var fmtDate = function (d) { return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); };
    function calcPlan() {
      if (!plan) return;
      var t = plan.value ? new Date(plan.value + 'T00:00:00') : null;
      var today = new Date(); today.setHours(0, 0, 0, 0);
      tool.querySelectorAll('[data-plan-weeks]').forEach(function (step) {
        var out = step.querySelector('[data-plan-date]');
        if (!out) return;
        if (!t || isNaN(t)) { out.textContent = 'pick a date'; step.classList.remove('late'); return; }
        var d = new Date(t.getTime() - parseFloat(step.getAttribute('data-plan-weeks')) * 7 * 864e5);
        out.textContent = fmtDate(d);
        step.classList.toggle('late', d < today);
      });
      var warn = tool.querySelector('[data-plan-warning]');
      if (warn) warn.hidden = !tool.querySelector('[data-plan-weeks].late');
    }
    tool.querySelectorAll('[data-countdown-to]').forEach(function (el) {
      var days = Math.ceil((new Date(el.getAttribute('data-countdown-to') + 'T00:00:00') - new Date()) / 864e5);
      el.textContent = days > 0 ? days + ' days' : 'now';
    });
    // Optional box size / CBM calculator: inputs data-cbm="l|w|h|unit|qty|kg|export", outputs [data-cbm-out="box|total|ply|layer|pallet|pallets"]
    var cbm = null;
    function cbmF(k) { var el = tool.querySelector('[data-cbm="' + k + '"]'); return el ? el : null; }
    function calcCbm() {
      if (!tool.querySelector('[data-cbm]')) return;
      var unit = cbmF('unit') ? cbmF('unit').value : 'mm';
      var toMm = unit === 'in' ? 25.4 : unit === 'cm' ? 10 : 1;
      var n = function (k) { var el = cbmF(k); var v = el ? parseFloat(el.value) : NaN; return isFinite(v) && v > 0 ? v : 0; };
      var l = n('l') * toMm, w = n('w') * toMm, h = n('h') * toMm, qty = Math.round(n('qty')), kg = n('kg');
      var exp = cbmF('export') ? cbmF('export').value === 'yes' : false;
      var put = function (k, t) { var o = tool.querySelector('[data-cbm-out="' + k + '"]'); if (o) o.textContent = t; };
      if (!(l && w && h)) { cbm = null; ['box', 'total', 'layer', 'pallet', 'pallets'].forEach(function (k) { put(k, 'enter all three sizes'); }); put('ply', kg ? '' : 'enter weight'); return; }
      var box = l * w * h / 1e9;
      var grade = kg > 20 ? 7 : kg > 5 ? 5 : 3;
      if (exp && grade < 7) grade += 2;
      var perLayer = Math.max(Math.floor(1200 / l) * Math.floor(1000 / w), Math.floor(1200 / w) * Math.floor(1000 / l));
      var layers = Math.floor(1500 / h);
      var perPallet = perLayer * layers;
      cbm = { box: box, total: box * qty, ply: kg ? grade : 0, perPallet: perPallet, pallets: qty && perPallet ? Math.ceil(qty / perPallet) : 0, mm: [Math.round(l), Math.round(w), Math.round(h)] };
      put('box', box.toFixed(4) + ' m³');
      put('total', qty ? (box * qty).toFixed(2) + ' m³' : 'enter quantity');
      put('ply', kg ? grade + ' ply' : 'enter weight');
      put('layer', perLayer ? perLayer + ' boxes x ' + layers + ' layers' : 'too large for one pallet');
      put('pallet', perPallet ? perPallet + ' boxes' : '–');
      put('pallets', cbm.pallets ? cbm.pallets + (cbm.pallets === 1 ? ' pallet' : ' pallets') : '–');
    }
    // Optional container load calculator: inputs data-cont="l|w|h|unit|qty|kg", outputs [data-cont-out="c20|c40|chc|n20|n40|nhc|weight"]
    var cont = null;
    var CONT = { c20: [5898, 2352, 2393], c40: [12032, 2352, 2393], chc: [12032, 2352, 2698] };
    function calcCont() {
      if (!tool.querySelector('[data-cont]')) return;
      var g = function (k) { var el = tool.querySelector('[data-cont="' + k + '"]'); return el ? el : null; };
      var unit = g('unit') ? g('unit').value : 'mm';
      var toMm = unit === 'in' ? 25.4 : unit === 'cm' ? 10 : 1;
      var n = function (k) { var el = g(k); var v = el ? parseFloat(el.value) : NaN; return isFinite(v) && v > 0 ? v : 0; };
      var l = n('l') * toMm, w = n('w') * toMm, h = n('h') * toMm, qty = Math.round(n('qty')), kg = n('kg');
      var put = function (k, t) { var o = tool.querySelector('[data-cont-out="' + k + '"]'); if (o) o.textContent = t; };
      if (!(l && w && h)) { cont = null; Object.keys(CONT).forEach(function (k) { put(k, 'enter carton size'); put('n' + k.slice(1), '–'); }); put('weight', '–'); return; }
      cont = { mm: [Math.round(l), Math.round(w), Math.round(h)], qty: qty, cap: {} };
      Object.keys(CONT).forEach(function (k) {
        var d = CONT[k], up = Math.floor(d[2] / h);
        var cap = Math.max(Math.floor(d[0] / l) * Math.floor(d[1] / w), Math.floor(d[0] / w) * Math.floor(d[1] / l)) * up;
        cont.cap[k] = cap;
        put(k, cap ? cap.toLocaleString('en-IN') + ' cartons' : 'carton too large');
        var nk = 'n' + k.slice(1);
        if (cap && qty) { var c = Math.ceil(qty / cap); put(nk, c + ' (' + Math.round(qty / (c * cap) * 100) + '% full)'); } else put(nk, qty ? '–' : 'enter quantity');
      });
      put('weight', qty && kg ? Math.round(qty * kg).toLocaleString('en-IN') + ' kg' : 'enter weight');
    }
    function text() {
      var lines = [title];
      if (cont) {
        lines.push('Carton size: ' + cont.mm.join(' x ') + ' mm');
        lines.push('Max cartons (theoretical): 20ft ' + cont.cap.c20 + ', 40ft ' + cont.cap.c40 + ', 40ft HC ' + cont.cap.chc);
      }
      var ticked = {};
      fields.forEach(function (f) {
        if (f.type === 'checkbox') {
          if (!f.checked) return;
          var g = f.getAttribute('data-brief-label');
          (ticked[g] = ticked[g] || []).push(f.value);
          return;
        }
        var v = (f.value || '').trim();
        if (v) lines.push(f.getAttribute('data-brief-label') + ': ' + v.slice(0, 200));
      });
      Object.keys(ticked).forEach(function (g) { lines.push(g + ': ' + ticked[g].join('; ')); });
      if (cbm) {
        lines.push('Box size: ' + cbm.mm.join(' x ') + ' mm');
        lines.push('Volume: ' + cbm.box.toFixed(4) + ' m³ per box' + (cbm.total ? ', ' + cbm.total.toFixed(2) + ' m³ in total' : ''));
        if (cbm.ply) lines.push('Suggested starting grade: ' + cbm.ply + ' ply');
      }
      if (vol) lines.push('Volumetric weight per box: ' + vol.v.toFixed(2) + ' kg' + (vol.kg ? ' (actual ' + vol.kg + ' kg)' : ''));
      if (plan && plan.value) {
        var first = tool.querySelector('[data-plan-weeks] [data-plan-date]');
        if (first) lines.push('Suggested brief deadline: ' + first.textContent);
      }
      return lines.join('\n') + '\n';
    }
    function show() { calcVol(); calcPlan(); calcCbm(); calcCont(); if (preview) preview.textContent = text(); }
    tool.addEventListener('input', show);
    tool.addEventListener('change', show);
    show();
    var apply = tool.querySelector('[data-brief-apply]');
    var msgEl = document.getElementById('message');
    if (apply && msgEl) {
      apply.addEventListener('click', function () {
        msgEl.value = text();
        var country = tool.getAttribute('data-brief-country');
        var cEl = document.getElementById('country');
        if (country && cEl && !cEl.value) cEl.value = country;
        var qty = tool.querySelector('[data-brief-label*="quantity" i]');
        var qEl = document.getElementById('quantity');
        if (qty && qty.value && qEl && !qEl.value) qEl.value = qty.value;
        track('select_content', { content_type: 'brief_builder', item_id: location.pathname });
        var q = document.getElementById('quote');
        if (q) q.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(function () { var n = document.getElementById('name'); if (n) n.focus({ preventScroll: true }); }, 600);
      });
    }
  });

  // Quote form (FormSubmit AJAX endpoint)
  var form = document.getElementById('quote-form');
  // Prefill from a product card link (?product=...&cat=...)
  if (form && 'URLSearchParams' in window) {
    var qs = new URLSearchParams(location.search);
    var product = qs.get('product');
    var catMap = { corrugated: 0, bags: 1, cartons: 2, food: 3, protective: 4 };
    var sel = document.getElementById('category');
    if (sel && catMap.hasOwnProperty(qs.get('cat'))) sel.selectedIndex = catMap[qs.get('cat')];
    var msg = document.getElementById('message');
    if (msg && product && !msg.value) msg.value = 'Product: ' + product.slice(0, 120) + '\n';
  }
  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var err = document.getElementById('form-err');
      var submit = form.querySelector('button[type="submit"]');
      err.style.display = 'none';
      submit.disabled = true;
      var label = submit.textContent;
      submit.textContent = 'Sending…';
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      fetch(form.getAttribute('data-endpoint'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      }).then(function (r) { return r.json(); }).then(function (res) {
        if (res && (res.success === true || res.success === 'true')) {
          form.style.display = 'none';
          document.getElementById('form-ok').classList.add('show');
          var subj = form.querySelector('input[name="_subject"]');
          track('generate_lead', { method: 'quote_form', form_name: subj ? subj.value : 'quote form' });
        } else { throw new Error('failed'); }
      }).catch(function () {
        err.style.display = 'block';
        submit.disabled = false;
        submit.textContent = label;
      });
    });
  }
})();
