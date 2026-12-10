/* Shruti's Nest: builds the page from the files in the content folder.
   Edit the words and photos in Pages CMS, not here. */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

  // Paths saved by Pages CMS start with "/" (for example /images/cake.jpg).
  // Dropping that "/" keeps them working when the site lives in a sub-folder,
  // such as username.github.io/shrutis-nest/.
  function src(p) {
    if (!p) return '';
    p = String(p).trim();
    if (/^https:\/\//i.test(p)) return p;
    return p.replace(/^\/+/, '');
  }
  function text(id, value) { var el = $(id); if (el) el.textContent = value || ''; }
  function paragraphs(container, value) {
    container.textContent = '';
    String(value || '').split(/\n\s*\n/).forEach(function (part) {
      part = part.trim();
      if (!part) return;
      var p = document.createElement('p');
      p.textContent = part;
      container.appendChild(p);
    });
  }
  function whatsappLink(number, message) {
    var digits = String(number || '').replace(/\D/g, '');
    if (!digits) return '';
    return 'https://wa.me/' + digits + (message ? '?text=' + encodeURIComponent(message) : '');
  }
  function instagramLink(handle) {
    var h = String(handle || '').trim().replace(/^@/, '');
    return h ? 'https://www.instagram.com/' + encodeURIComponent(h) + '/' : '';
  }
  function showLink(a, href, label) {
    if (!a) return;
    if (href) { a.href = href; if (label != null) a.textContent = label; }
  }

  function render(c) {
    var top = c.top || {}, menu = c.menu || {}, contact = c.contact || {}, gallery = c.gallery || {},
        about = c.about || {}, footer = c.footer || {}, page = c.page || {};
    var biz = page.business_name || 'Shruti’s Nest';

    // Page details (browser tab and search engines)
    if (page.browser_title) document.title = page.browser_title;
    if (page.description) {
      var md = document.querySelector('meta[name="description"]');
      if (md) md.setAttribute('content', page.description);
    }

    // Top of page: logo, headline, menu button names
    if (top.logo) {
      var logo = src(top.logo);
      ['logoMain', 'logoSmall', 'logoFoot'].forEach(function (id) { $(id).src = logo; });
      $('favicon').href = logo;
    }
    $('logoMain').alt = biz;
    $('logoFoot').alt = biz;
    $('logoSmallLink').setAttribute('aria-label', biz + ', back to top');
    text('tagline', top.headline);
    var labels = top.menu_labels || {};
    [].forEach.call(document.querySelectorAll('[data-label]'), function (a) {
      var v = labels[a.getAttribute('data-label')];
      if (v) a.textContent = v;
    });

    // Cake menu
    text('menuTitle', menu.title);
    text('menuIntro', menu.intro);
    var ms = $('menuSections');
    ms.textContent = '';
    (menu.sections || []).forEach(function (s) {
      if (!s || !s.name) return;
      var sec = document.createElement('section');
      sec.className = 'tier';
      var h = document.createElement('h3'); h.textContent = s.name;
      var p = document.createElement('p'); p.textContent = s.flavours || '';
      sec.appendChild(h); sec.appendChild(p);
      ms.appendChild(sec);
    });

    // Get in touch
    text('contactTitle', contact.title);
    text('contactText', contact.text);
    if (contact.whatsapp_button) text('waBtnText', contact.whatsapp_button);
    if (contact.instagram_button) text('igBtn', contact.instagram_button);
    if (contact.qr_caption) text('qrCaption', contact.qr_caption);
    var wa = whatsappLink(contact.whatsapp_number, contact.whatsapp_message);
    var ig = instagramLink(contact.instagram_handle);
    var igName = contact.instagram_handle ? '@' + String(contact.instagram_handle).trim().replace(/^@/, '') : '';
    if (wa) {
      showLink($('waBtn'), wa);
      showLink($('waNum'), wa, contact.whatsapp_number);
      showLink($('footWa'), wa, contact.whatsapp_number);
    } else {
      $('waBtn').hidden = true; $('waNumWrap').hidden = true; $('footWaItem').hidden = true;
    }
    if (ig) {
      showLink($('igBtn'), ig);
      showLink($('footIg'), ig, igName);
    } else {
      $('igBtn').hidden = true; $('footIgItem').hidden = true;
    }
    if (contact.qr_image && wa) { $('qrImg').src = src(contact.qr_image); }
    else { $('qrFig').hidden = true; }

    // Cake gallery
    text('galTitle', gallery.title);
    text('galIntro', gallery.intro);
    if (gallery.show_more_button) text('more', gallery.show_more_button);
    var grid = $('cakeGrid');
    grid.textContent = '';
    (gallery.photos || []).forEach(function (ph) {
      if (!ph || !ph.image) return;
      var fig = document.createElement('figure');
      fig.className = 'ph';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'zoom';
      btn.setAttribute('aria-label', 'View larger: ' + (ph.description || 'cake photo'));
      var img = document.createElement('img');
      img.src = src(ph.image);
      img.alt = ph.description || ('Cake by ' + biz);
      img.loading = 'lazy';
      img.decoding = 'async';
      btn.appendChild(img);
      fig.appendChild(btn);
      grid.appendChild(fig);
    });

    // Meet the baker
    text('about-title', about.title);
    text('aboutHello', about.greeting);
    paragraphs($('aboutStory'), about.story);
    text('aboutSign', about.signature);
    if (about.photo) {
      var bp = $('bakerPhoto');
      bp.textContent = '';
      var bimg = document.createElement('img');
      bimg.src = src(about.photo);
      bimg.alt = 'Photo of ' + (about.signature || 'the baker');
      bp.appendChild(bimg);
    }

    // Footer
    text('footBlurb', footer.blurb);
    if (footer.explore_heading) text('footExploreH', footer.explore_heading);
    if (footer.contact_heading) text('footContactH', footer.contact_heading);
    if (footer.notes_heading) text('footNotesH', footer.notes_heading);
    text('copyName', footer.copyright_name || biz);
    var fn = $('footNotes');
    fn.textContent = '';
    (footer.notes || []).forEach(function (n) {
      if (!n) return;
      var p = document.createElement('p'); p.textContent = n; fn.appendChild(p);
    });
    if (!fn.children.length) $('footNotesCol').hidden = true;
  }

  // ---------- Gallery: grid with "Show more" on larger screens, carousel on phones ----------
  function initGallery() {
    var grid = $('cakeGrid'), figs = [].slice.call(grid.querySelectorAll('.ph')),
        step = 10, shown = step,
        btn = $('more'), cnt = $('morec'), prev = $('carPrev'), next = $('carNext'), cc = $('carCount'),
        mq = window.matchMedia('(min-width:720px)'),
        rm = window.matchMedia('(prefers-reduced-motion: reduce)'), raf = 0;
    if (!figs.length) { $('gallery').hidden = true; return; }

    function center(f) { return f.offsetLeft + f.offsetWidth / 2; }
    function idx() {
      var c = grid.scrollLeft + grid.clientWidth / 2, b = 0, bd = 1e9;
      for (var i = 0; i < figs.length; i++) {
        var d = Math.abs(center(figs[i]) - c);
        if (d < bd) { bd = d; b = i; }
      }
      return b;
    }
    function update() {
      var i = idx();
      cc.textContent = (i + 1) + ' / ' + figs.length;
      prev.disabled = i <= 0;
      next.disabled = i >= figs.length - 1;
    }
    function go(i) {
      i = Math.max(0, Math.min(figs.length - 1, i));
      grid.scrollTo({ left: center(figs[i]) - grid.clientWidth / 2, behavior: rm.matches ? 'auto' : 'smooth' });
    }
    function render() {
      if (mq.matches) {
        figs.forEach(function (f, i) { f.hidden = i >= shown; });
        var all = shown >= figs.length;
        btn.hidden = all;
        cnt.textContent = all ? 'Showing all ' + figs.length + ' cakes'
                              : 'Showing ' + shown + ' of ' + figs.length + ' cakes';
        grid.removeAttribute('tabindex');
      } else {
        figs.forEach(function (f) { f.hidden = false; });
        grid.setAttribute('tabindex', '0');
        update();
      }
    }
    btn.addEventListener('click', function () {
      var first = shown;
      shown = Math.min(figs.length, shown + step);
      render();
      var b = figs[first] && figs[first].querySelector('button');
      if (b) b.focus({ preventScroll: true });
    });
    prev.addEventListener('click', function () { go(idx() - 1); });
    next.addEventListener('click', function () { go(idx() + 1); });
    grid.addEventListener('scroll', function () {
      if (!mq.matches) { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); }
    }, { passive: true });
    grid.addEventListener('keydown', function (e) {
      if (mq.matches) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(idx() + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx() - 1); }
    });
    if (mq.addEventListener) mq.addEventListener('change', render);
    else if (mq.addListener) mq.addListener(render);
    render();
  }

  // ---------- Larger photo view ----------
  function initLightbox() {
    var d = $('lb'), i = $('lbi');
    $('cakeGrid').addEventListener('click', function (e) {
      var b = e.target.closest('.zoom');
      if (!b) return;
      var m = b.querySelector('img');
      i.src = m.src; i.alt = m.alt;
      if (d.showModal) d.showModal();
    });
    $('lbx').addEventListener('click', function () { d.close(); });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
  }

  // ---------- Slim bar that appears once the big logo scrolls away ----------
  function initTopbar() {
    var bar = $('topbar'), head = $('top-of-page');
    if (!('IntersectionObserver' in window)) { bar.classList.add('show'); return; }
    new IntersectionObserver(function (es) {
      bar.classList.toggle('show', !es[0].isIntersecting);
    }, { threshold: 0 }).observe(head);
  }

  text('year', String(new Date().getFullYear()));
  initTopbar();

  // Each part of the page has its own file in the content folder (one per menu item in Pages CMS).
  var parts = ['top', 'menu', 'contact', 'gallery', 'about', 'footer', 'page'];
  Promise.all(parts.map(function (name) {
    return fetch('content/' + name + '.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (d) { return { name: name, data: d }; },
            function () { return { name: name, data: null }; });
  })).then(function (results) {
    var c = {}, loaded = 0;
    results.forEach(function (r) { if (r.data) { c[r.name] = r.data; loaded++; } });
    if (!c.menu || !loaded) $('loadNote').hidden = false;
    render(c);
    initGallery();
    initLightbox();
    // Jump to a section if the address ends in #gallery, #about and so on.
    if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  });
})();
