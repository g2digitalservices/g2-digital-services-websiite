/* G² Digital Services: shared behaviour for every page. Content comes from works-data.js */
(function () {
  var D = window.G2 || {};
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* header: follow the colour of the section under it, and mobile menu */
  var hdr = document.getElementById('hdr');
  var menu = document.getElementById('menu');
  var nav = document.getElementById('nav');
  if (menu) {
    menu.addEventListener('click', function () {
      var o = nav.classList.toggle('open');
      menu.setAttribute('aria-expanded', o ? 'true' : 'false');
    });
  }
  function tone() {
    var secs = document.querySelectorAll('.sec');
    var y = window.scrollY + (hdr ? hdr.offsetHeight : 68) / 2, cls = 'dark';
    for (var i = 0; i < secs.length; i++) { if (secs[i].offsetTop <= y) cls = secs[i].classList.contains('light') ? 'light' : 'dark'; }
    if (hdr) { hdr.classList.remove('dark', 'light'); hdr.classList.add(cls); }
  }
  window.addEventListener('scroll', tone, { passive: true });
  window.addEventListener('load', tone);
  tone();

  /* highlight current page in the menu */
  var here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  document.querySelectorAll('#nav a').forEach(function (a) {
    var h = (a.getAttribute('href') || '').split('#')[0].toLowerCase();
    if (h && h === here && a.getAttribute('href').indexOf('#') < 0) a.classList.add('on');
    if (here.indexOf('service') === 0 && h === 'services.html') a.classList.add('on');
    if (here.indexOf('work') === 0 && h === 'works.html') a.classList.add('on');
  });

  /* works rendering */
  function placeholder(kind, n, label) {
    return '<div class="frame ' + kind + ' ph">' + esc(label) + ' ' + (n < 10 ? '0' : '') + n + '<br>add yours</div>';
  }
  var builders = {
    reels: function (it) {
      return '<figure class="frame reel"><video src="' + esc(it.src) + '"' + (it.poster ? ' poster="' + esc(it.poster) + '"' : '') +
        ' muted loop playsinline preload="metadata"></video><figcaption>' + esc(it.title) + '</figcaption></figure>';
    },
    websites: function (it) {
      return '<a class="frame site" href="' + esc(it.url || '#') + '" target="_blank" rel="noopener"><img src="' + esc(it.img) + '" alt="' + esc(it.title) + '" loading="lazy"><figcaption>' + esc(it.title) + '</figcaption></a>';
    },
    posters: function (it) {
      return '<a class="frame poster" href="' + esc(it.img) + '" target="_blank" rel="noopener"><img src="' + esc(it.img) + '" alt="' + esc(it.title) + '" loading="lazy"><figcaption>' + esc(it.title) + '</figcaption></a>';
    },
    designs: function (it) {
      return '<a class="frame design" href="' + esc(it.img) + '" target="_blank" rel="noopener"><img src="' + esc(it.img) + '" alt="' + esc(it.title) + '" loading="lazy"><figcaption>' + esc(it.title) + '</figcaption></a>';
    }
  };
  var kinds = { reels: 'reel', websites: 'site', posters: 'poster', designs: 'design' };
  var labels = { reels: 'Reel', websites: 'Website', posters: 'Poster', designs: 'Design' };
  var emptyCount = { reels: 4, websites: 2, posters: 4, designs: 4 };

  document.querySelectorAll('[data-render]').forEach(function (box) {
    var key = box.getAttribute('data-render');
    var limit = parseInt(box.getAttribute('data-limit') || '0', 10);
    var list = (D[key] || []).slice();
    if (limit) list = list.slice(0, limit);
    var html = '';
    if (list.length) { html = list.map(builders[key]).join(''); }
    else {
      var n = limit || emptyCount[key] * 2;
      if (key === 'websites' && !limit) n = 4;
      for (var i = 1; i <= n; i++) html += placeholder(kinds[key], i, labels[key]);
    }
    box.innerHTML = html;
  });
  document.querySelectorAll('.hero-reels').forEach(function (box) {
    var list = (D.reels || []).slice(0, 3), html = '';
    for (var i = 0; i < 3; i++) html += list[i] ? builders.reels(list[i]) : placeholder('reel', i + 1, 'Reel');
    box.innerHTML = html;
  });

  /* home works: one line, reels, websites, posters and designs one after another, sliding left to right */
  document.querySelectorAll('[data-marquee]').forEach(function (box) {
    var order = ['reels', 'websites', 'posters', 'designs'], lists = {}, max = 0, items = [];
    order.forEach(function (k) { lists[k] = D[k] || []; if (lists[k].length > max) max = lists[k].length; });
    if (!max) {
      for (var n = 1; n <= 2; n++) order.forEach(function (k) { items.push(placeholder(kinds[k], n, labels[k])); });
    } else {
      for (var i = 0; i < max; i++) order.forEach(function (k) { if (lists[k][i]) items.push(builders[k](lists[k][i])); });
    }
    var h = items.join(''); box.innerHTML = h + h;
  });

  /* reels: play on hover, click to toggle */
  document.addEventListener('mouseover', function (e) {
    var v = e.target.closest && e.target.closest('.reel') && e.target.closest('.reel').querySelector('video');
    if (v && v.paused) v.play().catch(function () {});
  });
  document.addEventListener('mouseout', function (e) {
    var f = e.target.closest && e.target.closest('.reel');
    if (f && !f.contains(e.relatedTarget)) { var v = f.querySelector('video'); if (v) { v.pause(); } }
  });
  document.addEventListener('click', function (e) {
    var f = e.target.closest && e.target.closest('.reel');
    if (f) { var v = f.querySelector('video'); if (v) { v.paused ? v.play().catch(function () {}) : v.pause(); } }
  });

  /* clients marquee: runs on its own once logos are added */
  document.querySelectorAll('[data-clients]').forEach(function (box) {
    var list = D.clients || [], html = '';
    var one = list.length
      ? list.map(function (c) { return '<span class="c-item"><img src="' + esc(c.logo) + '" alt="' + esc(c.name) + '" loading="lazy"></span>'; }).join('')
      : [1, 2, 3, 4, 5, 6, 7, 8].map(function (n) { return '<span class="c">Client logo ' + n + '</span>'; }).join('');
    box.innerHTML = one + one;
  });

  /* blog */
  document.querySelectorAll('[data-posts]').forEach(function (box) {
    var list = D.posts || [], html = '';
    if (list.length) {
      html = list.map(function (p) {
        return '<a class="post" href="' + esc(p.url || '#') + '"><small>' + esc(p.date || '') + '</small><h3>' + esc(p.title) + '</h3><p>' + esc(p.excerpt || '') + '</p></a>';
      }).join('');
    } else {
      for (var i = 1; i <= 3; i++) html += '<div class="post ph" style="justify-content:center;align-items:center">Post ' + i + '<br>coming soon</div>';
    }
    box.innerHTML = html;
  });

  /* social links in the footer */
  var s = D.social || {}, names = { instagram: 'Instagram', youtube: 'YouTube', facebook: 'Facebook', linkedin: 'LinkedIn', x: 'X' };
  document.querySelectorAll('[data-social]').forEach(function (box) {
    var h = '';
    Object.keys(names).forEach(function (k) { if (s[k]) h += '<a href="' + esc(s[k]) + '" target="_blank" rel="noopener">' + names[k] + '</a>'; });
    box.innerHTML = h || '<p>Social links coming soon.</p>';
  });

  /* copy buttons */
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var el = document.getElementById(b.getAttribute('data-copy')), t = el.textContent.trim(), l = b.textContent;
      var ok = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = l; }, 1500); };
      var fb = function () { var r = document.createRange(); r.selectNodeContents(el); var sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, fb); else fb();
    });
  });

  /* enquiry form: opens the visitor's email app or WhatsApp with the message filled in */
  var form = document.getElementById('enq');
  if (form) {
    function text() {
      var f = form.elements;
      return 'Hello G² Digital Services,\n\nName: ' + f.name.value + '\nPhone: ' + f.phone.value + '\nCompany: ' + f.company.value +
        '\nService: ' + f.service.value + '\n\n' + f.message.value;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      location.href = 'mailto:g2digitalservices@gmail.com?subject=' + encodeURIComponent('New enquiry: ' + form.elements.service.value) + '&body=' + encodeURIComponent(text());
    });
    document.getElementById('wa').addEventListener('click', function () {
      window.open('https://wa.me/916380689996?text=' + encodeURIComponent(text()), '_blank');
    });
  }

  var y = document.getElementById('year'); if (y) y.textContent = new Date().getFullYear();
})();
