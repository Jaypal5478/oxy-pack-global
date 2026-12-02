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
