/* Pink Choco: shared behavior for every page. No frameworks, no build step. */
(function () {
  'use strict';

  // Paste a Formspree (or similar) URL here to receive inquiries by email. Leave empty to use the copy-and-DM flow.
  var FORM_ENDPOINT = '';
  var SLOTS = 6;

  var doc = document;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function read(k, fallback) { try { var v = localStorage.getItem(k); return v === null ? fallback : JSON.parse(v); } catch (e) { return fallback; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage can be blocked */ } }
  function imgSrc(n) { return 'assets/img/' + n + '.webp'; }

  /* ---- footer year, time-of-day greeting ---- */
  $$('[data-year]').forEach(function (n) { n.textContent = new Date().getFullYear(); });

  /* ---- mobile navigation ---- */
  var toggle = $('.nav-toggle');
  var nav = $('nav.main');
  if (toggle && nav) {
    var setNav = function (open) { nav.setAttribute('data-open', String(open)); toggle.setAttribute('aria-expanded', String(open)); };
    toggle.addEventListener('click', function () { setNav(nav.getAttribute('data-open') !== 'true'); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setNav(false); });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });
  }

  /* ---- small lift when sections arrive (transform only, so text is always readable) ---- */
  doc.documentElement.classList.add('js');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    $$('.rv').forEach(function (n) { io.observe(n); });
  } else {
    $$('.rv').forEach(function (n) { n.classList.add('in'); });
  }

  /* ---- home: headline that softens under the cursor, and the cloth that lights up ---- */
  var h1 = $('h1.big');
  if (h1) {
    var text = h1.textContent.trim();
    h1.setAttribute('aria-label', text);
    h1.textContent = '';
    var chars = [];
    text.split(' ').forEach(function (word) {
      var w = doc.createElement('span');
      w.className = 'w';
      w.setAttribute('aria-hidden', 'true');
      word.split('').forEach(function (c) {
        var s = doc.createElement('span');
        s.className = 'ch';
        s.textContent = c;
        w.appendChild(s);
        chars.push(s);
      });
      h1.appendChild(w);
      h1.appendChild(doc.createTextNode(' '));
    });

    var hero = $('.hero');
    var px = null, py = null, raf = 0;
    var frame = function () {
      raf = 0;
      if (px === null) return;
      if (reduce || !finePointer) return;
      chars.forEach(function (c) {
        var r = c.getBoundingClientRect();
        var dx = px - (r.left + r.width / 2), dy = py - (r.top + r.height / 2);
        var k = Math.max(0, 1 - Math.hypot(dx, dy) / 170);
        if (k <= 0.01) {
          if (c._on) { c.style.transform = ''; c.style.fontVariationSettings = ''; c._on = false; }
          return;
        }
        c._on = true;
        c.style.transform = 'translateY(' + (-k * 0.12).toFixed(3) + 'em) rotate(' + ((dx > 0 ? -1 : 1) * k * 5).toFixed(2) + 'deg) scale(' + (1 + k * 0.06).toFixed(3) + ')';
        c.style.fontVariationSettings = '"SOFT" ' + Math.round(k * 100);
      });
    };
    if (hero) {
      hero.addEventListener('pointermove', function (e) { px = e.clientX; py = e.clientY; if (!raf) raf = requestAnimationFrame(frame); });
      hero.addEventListener('pointerleave', function () {
        px = null;
        chars.forEach(function (c) { c.style.transform = ''; c.style.fontVariationSettings = ''; c._on = false; });
      });
    }
  }

  /* ---- the box (inquiry list), shared by every page ---- */
  var KEY = 'pinkchoco.list';
  function getList() { var l = read(KEY, []); return Array.isArray(l) ? l : []; }
  function has(id) { return getList().some(function (x) { return x.id === id; }); }
  function setList(l) { write(KEY, l); render(); }
  function toggleItem(id, name, im) {
    var l = getList(), i = -1;
    l.forEach(function (x, n) { if (x.id === id) i = n; });
    if (i >= 0) l.splice(i, 1); else l.push({ id: id, name: name, img: im || '' });
    setList(l);
  }
  function removeItem(id) { setList(getList().filter(function (x) { return x.id !== id; })); }

  var prevIds = null;
  function celebrate() {
    var box = $('.box');
    if (!box) return;
    box.classList.remove('celebrate');
    void box.offsetWidth;
    box.classList.add('celebrate');
    setTimeout(function () { box.classList.remove('celebrate'); }, 2000);
  }

  function render() {
    var l = getList();
    $$('[data-count]').forEach(function (n) { n.textContent = l.length; n.hidden = l.length === 0; });
    $$('[data-add]').forEach(function (b) { b.setAttribute('aria-pressed', String(has(b.dataset.add))); });

    // home: the gift box with six spots
    var slots = $$('.slot');
    slots.forEach(function (s, i) {
      var it = l[i];
      s.textContent = '';
      if (it && it.img) {
        var im = doc.createElement('img');
        im.src = imgSrc(it.img); im.alt = ''; im.width = 120; im.height = 120;
        s.appendChild(im);
        var fresh = prevIds && prevIds.indexOf(it.id) < 0 && !reduce;
        s.className = 'slot full' + (fresh ? ' drop' : '');
        if (fresh) setTimeout(function () { crumb(s, false); }, 330);
        s.disabled = false;
        s.setAttribute('aria-label', 'Take ' + it.name + ' out of the box');
        s.onclick = function () { removeItem(it.id); };
      } else {
        s.className = 'slot';
        s.disabled = true;
        s.setAttribute('aria-label', 'Empty spot');
        s.onclick = null;
      }
    });
    var ids = l.slice(0, SLOTS).map(function (x) { return x.id; });
    if (prevIds && !reduce && ids.length >= SLOTS && prevIds.length < SLOTS) celebrate();
    prevIds = ids;
    var bc = $('#boxcount');
    if (bc) bc.textContent = l.length === 0 ? 'Pick a few favorites to fill the box.' : l.length + (l.length === 1 ? ' pick' : ' picks') + (l.length > SLOTS ? ' (the box shows the first ' + SLOTS + ')' : l.length === SLOTS ? '. The box is full' : '') + '. Ready when you are.';

    // menu: bottom tray
    var tray = $('#tray');
    if (tray) {
      tray.hidden = l.length === 0;
      var ti = $('.tray-imgs', tray);
      ti.textContent = '';
      l.slice(0, 4).forEach(function (x) {
        if (!x.img) return;
        var im = doc.createElement('img');
        im.src = imgSrc(x.img); im.alt = ''; im.width = 34; im.height = 34;
        ti.appendChild(im);
      });
      $('#traycount', tray).textContent = l.length + (l.length === 1 ? ' pick' : ' picks');
    }

    // form page: chips
    var wrap = $('#mylist');
    if (wrap) {
      var ul = $('ul', wrap);
      ul.textContent = '';
      l.forEach(function (x) {
        var li = doc.createElement('li');
        li.appendChild(doc.createTextNode(x.name));
        var b = doc.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', 'Remove ' + x.name + ' from your box');
        b.textContent = '×';
        b.addEventListener('click', function () { removeItem(x.id); });
        li.appendChild(b);
        ul.appendChild(li);
      });
      wrap.hidden = l.length === 0;
      var empty = $('#listempty');
      if (empty) empty.hidden = l.length !== 0;
    }
  }
  $$('[data-add]').forEach(function (b) {
    b.addEventListener('click', function () { toggleItem(b.dataset.add, b.dataset.name, b.dataset.img); });
  });
  render();

  /* ---- menu filter: by category (driven by the address) and by "leave out" toggles built from the allergen data ---- */
  var pills = $$('[data-filter]');
  if (pills.length) {
    var items = $$('.item');
    var countEl = $('#shown');
    var valid = pills.map(function (p) { return p.dataset.filter; });
    var curCat = 'all';
    var avoid = [];
    // an allergen gets a toggle only if some, but not all, items contain it
    var tally = {};
    items.forEach(function (it) {
      (it.dataset.allergens || '').split(',').forEach(function (w) {
        w = w.trim();
        if (w) tally[w] = (tally[w] || 0) + 1;
      });
    });
    var freeRow = $('#free-row');
    Object.keys(tally).forEach(function (w) {
      if (!freeRow || tally[w] >= items.length) return;
      var b = doc.createElement('button');
      b.type = 'button'; b.className = 'free'; b.dataset.allergen = w;
      b.setAttribute('aria-pressed', 'false');
      b.textContent = 'No ' + w;
      b.addEventListener('click', function () {
        var i = avoid.indexOf(w);
        if (i >= 0) avoid.splice(i, 1); else avoid.push(w);
        b.setAttribute('aria-pressed', String(i < 0));
        apply(curCat);
      });
      freeRow.appendChild(b);
      freeRow.hidden = false;
    });
    var apply = function (cat) {
      if (valid.indexOf(cat) < 0) cat = 'all';
      curCat = cat;
      var n = 0;
      items.forEach(function (it) {
        var has = (it.dataset.allergens || '').split(',').map(function (w) { return w.trim(); });
        var show = (cat === 'all' || it.dataset.cat === cat) && !avoid.some(function (w) { return has.indexOf(w) >= 0; });
        it.hidden = !show;
        if (show) n++;
      });
      pills.forEach(function (p) { p.setAttribute('aria-pressed', String(p.dataset.filter === cat)); });
      if (countEl) countEl.textContent = n === 0 ? 'Nothing matches. Try another filter.' : 'Showing ' + n + ' of ' + items.length;
    };
    pills.forEach(function (p) {
      p.addEventListener('click', function () {
        apply(p.dataset.filter);
        try { history.replaceState(null, '', p.dataset.filter === 'all' ? location.pathname : '#' + p.dataset.filter); } catch (e) { /* ignore */ }
      });
    });
    apply((location.hash || '').replace('#', ''));
    addEventListener('hashchange', function () { apply((location.hash || '').replace('#', '')); });
  }

  /* ---- announcement bar: dismiss it, and remember which line was dismissed ---- */
  var ann = $('#ann');
  if (ann) {
    var annX = $('.ann-x', ann);
    if (annX) annX.addEventListener('click', function () {
      ann.hidden = true;
      try { localStorage.setItem('pinkchoco.ann', ann.dataset.key); } catch (e) { /* storage can be blocked */ }
    });
  }

  /* ---- the "needed by" date: a gentle note when it is sooner than we usually need ---- */
  (function () {
    var dateEl = $('#f-date'), hint = $('#f-date-hint'), f = $('#inquiry-form');
    if (!dateEl || !hint || !f) return;
    var need = +f.dataset.notice || 2, bulk = +f.dataset.noticeBulk || 4, bulkMax = +f.dataset.noticeBulkMax || 0;
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    try { dateEl.min = today.getFullYear() + '-' + pad(today.getMonth() + 1) + '-' + pad(today.getDate()); } catch (e) { /* ignore */ }
    var check = function () {
      hint.textContent = '';
      if (!dateEl.value) return;
      var p = dateEl.value.split('-');
      var d = new Date(+p[0], +p[1] - 1, +p[2]);
      if (isNaN(d.getTime())) return;
      var days = Math.round((d - today) / 864e5);
      var t = $('input[name="topic"]:checked');
      var isBulk = !!t && t.value === 'a bulk order';
      var min = isBulk ? bulk : need;
      if (days < 0) hint.textContent = 'That date has already passed. Pick another day.';
      else if (days < min) hint.textContent = 'We usually need ' + (isBulk ? bulk + (bulkMax ? ' to ' + bulkMax : '') + ' days for bulk orders' : need + ' days') + '. You can still send it and we’ll see what we can do.';
    };
    dateEl.addEventListener('change', check);
    dateEl.addEventListener('input', check);
    $$('input[name="topic"]').forEach(function (r) { r.addEventListener('change', check); });
    check();
  })();

  /* ---- copy buttons ---- */
  $$('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var src = doc.getElementById(b.dataset.copy);
      if (!src) return;
      var txt = src.value || src.textContent;
      var label = b.textContent;
      var done = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = label; }, 1800); };
      var fallback = function () {
        var r = doc.createRange(); r.selectNodeContents(src);
        var s = getSelection(); s.removeAllRanges(); s.addRange(r);
        b.textContent = 'Press Ctrl or Cmd + C';
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fallback); else fallback();
    });
  });

  /* ---- inquiry form ---- */
  var form = $('#inquiry-form');
  if (form) {
    var status = $('#status');
    var box = $('#msgbox');
    var msg = $('#msg');
    var fields = {
      name: $('#f-name'), contact: $('#f-contact'), date: $('#f-date'),
      qty: $('#f-qty'), area: $('#f-area'), notes: $('#f-notes')
    };
    var build = function () {
      var items = getList().map(function (x) { return x.name; });
      var t = $('input[name="topic"]:checked');
      var lines = ['Hi Pink Choco! I’m ' + fields.name.value.trim() + '.'];
      if (t) lines.push('I’d like to ask about: ' + t.value + '.');
      if (items.length) lines.push('Items I’m curious about: ' + items.join(', ') + '.');
      if (fields.date.value) {
        var when = fields.date.value;
        try { when = new Date(when + 'T00:00:00').toLocaleDateString('en-PH', { month: 'long', day: 'numeric', year: 'numeric' }); } catch (e) { /* keep raw value */ }
        lines.push('Needed by: ' + when + '.');
      }
      if (fields.qty.value.trim()) lines.push('Quantity: ' + fields.qty.value.trim() + '.');
      if (fields.area.value.trim()) lines.push('Pick-up or delivery area: ' + fields.area.value.trim() + '.');
      if (fields.notes.value.trim()) lines.push('Notes: ' + fields.notes.value.trim());
      lines.push('You can reach me on: ' + fields.contact.value.trim() + '.');
      return lines.join('\n');
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = [fields.name, fields.contact].filter(function (f) { return !f.value.trim(); });
      [fields.name, fields.contact].forEach(function (f) { f.setAttribute('aria-invalid', String(!f.value.trim())); });
      if (bad.length) {
        status.textContent = 'Add your name and how we can reach you.';
        bad[0].focus();
        return;
      }
      var text = build();
      if (FORM_ENDPOINT) {
        status.textContent = 'Sending…';
        fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ name: fields.name.value, contact: fields.contact.value, message: text }) })
          .then(function (r) { status.textContent = r.ok ? 'Sent. We’ll reply soon.' : 'That didn’t send. Copy the message below and DM us instead.'; })
          .catch(function () { status.textContent = 'That didn’t send. Copy the message below and DM us instead.'; });
      } else {
        status.textContent = 'Your message is ready. Copy it and paste it into a DM. Nothing has been sent yet.';
      }
      msg.textContent = text;
      box.hidden = false;
      box.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    });
    [fields.name, fields.contact].forEach(function (f) {
      f.addEventListener('input', function () { f.setAttribute('aria-invalid', 'false'); });
    });
  }

  /* ---- cookie crumbs: a small puff on hover (flavor buttons) and when a cookie lands in the box ---- */
  var crumb = function (host, dark) {
    if (reduce || host._crumbs) return;
    host._crumbs = true;
    setTimeout(function () { host._crumbs = false; }, 700);
    var colors = dark ? ['#F7D777', '#D9BC92', '#FF9BAF', '#FFF6EE'] : ['#451F0B', '#63351F', '#B8935F', '#E0A93B'];
    var n = 9;
    for (var i = 0; i < n; i++) {
      var c = doc.createElement('span');
      c.className = 'crumb';
      c.setAttribute('aria-hidden', 'true');
      var a = (Math.PI * 2 * i) / n + Math.random() * 0.6;
      var d = 32 + Math.random() * 26;
      var s = 6 + Math.random() * 6;
      c.style.cssText = 'left:' + (20 + Math.random() * 60) + '%;top:' + (30 + Math.random() * 40) + '%;width:' + s + 'px;height:' + (s * (0.7 + Math.random() * 0.5)) + 'px;background:' + colors[i % colors.length] +
        ';--dx:' + (Math.cos(a) * d).toFixed(1) + 'px;--dy:' + (Math.sin(a) * d * 0.8 - 8).toFixed(1) + 'px;--rot:' + Math.round(Math.random() * 360 - 180) + 'deg';
      host.appendChild(c);
      setTimeout((function (el) { return function () { if (el.parentNode) el.parentNode.removeChild(el); }; })(c), 750);
    }
  };
  if (!reduce && finePointer) {
    $$('.add, .chip').forEach(function (b) { b.addEventListener('pointerenter', function () { crumb(b, b.classList.contains('chip')); }); });
  }

  /* ---- the receipt prints out once, the first time you scroll to it ---- */
  var receiptWrap = $('.receipt-wrap');
  if (receiptWrap && !reduce && 'IntersectionObserver' in window) {
    receiptWrap.classList.add('pre');
    var rio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        rio.disconnect();
        receiptWrap.classList.remove('pre');
        receiptWrap.classList.add('go');
        var rc = $('.receipt', receiptWrap);
        if (rc) rc.addEventListener('animationend', function () { receiptWrap.classList.add('done'); });
      });
    }, { threshold: 0.4 });
    rio.observe(receiptWrap);
  }
})();
