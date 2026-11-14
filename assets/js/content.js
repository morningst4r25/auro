/* AURO — konten dinamis dari Sanity CMS (fallback ke konten bawaan jika belum dikonfigurasi) */
(function () {
  'use strict';

  /* === KONFIGURASI: ganti dengan project ID Sanity Anda === */
  const PROJECT_ID = 'YOUR_PROJECT_ID';
  const DATASET = 'production';
  const API_VERSION = '2024-01-01';
  /* ======================================================= */

  const CDN = 'https://cdn.sanity.io/images/' + PROJECT_ID + '/' + DATASET;

  function sanityFetch(query) {
    const url = 'https://' + PROJECT_ID + '.api.sanity.io/v' + API_VERSION +
      '/data/query/' + DATASET + '?query=' + encodeURIComponent(query);
    return fetch(url).then(function (r) { return r.json(); }).then(function (j) { return j.result; });
  }

  function imgUrl(ref, w) {
    if (!ref || !ref.asset || !ref.asset._ref) return '';
    var parts = ref.asset._ref.split('-'); // image-<id>-<WxH>-<fmt>
    var id = parts[1];
    var dims = parts[2];
    var fmt = parts[3];
    var u = CDN + '/' + id + '-' + dims + '.' + fmt;
    if (w) u += '?w=' + w + '&auto=format&fit=max&q=80';
    return u;
  }

  function setText(id, value) {
    if (value == null) return;
    var el = document.getElementById(id);
    if (el) el.textContent = value;
  }
  function setHTML(id, value) {
    if (value == null) return;
    var el = document.getElementById(id);
    if (el) el.innerHTML = value;
  }

  async function load() {
    if (PROJECT_ID === 'YOUR_PROJECT_ID') return; // belum dikonfigurasi -> pakai fallback
    try {
      var settings = await sanityFetch('*[_type=="siteSettings"][0]');
      if (settings) {
        setText('hero-eyebrow', settings.heroEyebrow);
        var heroTitle = document.getElementById('hero-title');
        if (heroTitle && settings.heroTitle) {
          heroTitle.innerHTML = settings.heroTitle +
            (settings.heroTitleEmphasis ? '<br><em>' + settings.heroTitleEmphasis + '</em>' : '');
        }
        setText('hero-sub', settings.heroSub);
        setText('hero-foot-address', settings.heroFootAddress);
        setText('hero-foot-hours', settings.heroFootHours);

        setText('about-eyebrow', settings.aboutEyebrow);
        setText('about-title', settings.aboutTitle);
        setText('about-lede', settings.aboutLede);
        var prose = document.getElementById('about-prose');
        if (prose && Array.isArray(settings.aboutProse)) {
          prose.innerHTML = settings.aboutProse.map(function (p) { return '<p>' + p + '</p>'; }).join('');
        }
        var stats = document.getElementById('stats');
        if (stats && Array.isArray(settings.stats)) {
          stats.innerHTML = settings.stats.map(function (s) {
            return '<div><dt>' + s.value + '</dt><dd>' + s.label + '</dd></div>';
          }).join('');
        }
        var valuesGrid = document.querySelector('.values__grid');
        if (valuesGrid && Array.isArray(settings.values)) {
          valuesGrid.innerHTML = settings.values.map(function (v) {
            return '<article class="value" data-reveal style="--d:80ms"><span class="value__num">' + v.num +
              '</span><h3>' + v.title + '</h3><p>' + v.text + '</p></article>';
          }).join('');
        }
        var valuesEyebrow = document.querySelector('.values__head .eyebrow');
        if (valuesEyebrow && settings.valuesEyebrow) valuesEyebrow.textContent = settings.valuesEyebrow;
        var valuesTitle = document.querySelector('.values__head .h2');
        if (valuesTitle && settings.valuesTitle) valuesTitle.innerHTML = settings.valuesTitle;

        var qp = document.getElementById('quote-text');
        if (qp && settings.quoteText) qp.textContent = '\u201C' + settings.quoteText + '\u201D';
        setText('quote-cite', settings.quoteCite);

        setText('gallery-eyebrow', settings.galleryEyebrow);
        setText('gallery-title', settings.galleryTitle);
        setText('gallery-note', settings.galleryNote);

        setText('menu-eyebrow', settings.menuEyebrow);
        setText('menu-title', settings.menuTitle);
        setText('menu-note', settings.menuNote);

        setText('visit-eyebrow', settings.visitEyebrow);
        setText('visit-title', settings.visitTitle);
        var va = document.getElementById('visit-address');
        if (va && settings.visitAddress) va.innerHTML = settings.visitAddress.replace(/\n/g, '<br>');
        var vh = document.getElementById('visit-hours');
        if (vh && Array.isArray(settings.hours)) {
          vh.innerHTML = settings.hours.map(function (h) {
            return '<li><span>' + h.day + '</span><span>' + h.time + '</span></li>';
          }).join('');
        }
        var vc = document.getElementById('visit-contact');
        if (vc && (settings.visitPhone || settings.visitEmail)) {
          var parts = [];
          if (settings.visitPhone) parts.push('<a href="tel:' + settings.visitPhone.replace(/\s/g, '') + '">' + settings.visitPhone + '</a>');
          if (settings.visitEmail) parts.push('<a href="mailto:' + settings.visitEmail + '">' + settings.visitEmail + '</a>');
          vc.innerHTML = parts.join('<br>');
        }
        setText('visit-note', settings.visitNote);

        setText('reserve-eyebrow', settings.reserveEyebrow);
        setText('reserve-title', settings.reserveTitle);
        setText('reserve-text', settings.reserveText);
        var rm = document.getElementById('reserve-meta');
        if (rm && settings.reserveMeta) rm.innerHTML = settings.reserveMeta.replace(/\n/g, '<br>');

        var ft = document.getElementById('footer-tagline');
        if (ft && settings.footerTagline) ft.innerHTML = settings.footerTagline.replace(/\n/g, '<br>');
        var fc = document.getElementById('footer-copyright');
        if (fc && settings.footerCopyright) fc.innerHTML = settings.footerCopyright.replace('{year}', new Date().getFullYear());
        setText('footer-fine', settings.footerFine);

        if (settings.seoTitle) document.title = settings.seoTitle;
        var md = document.querySelector('meta[name="description"]');
        if (md && settings.seoDescription) md.setAttribute('content', settings.seoDescription);
      }

      var menuItems = await sanityFetch('*[_type=="menuItem"] | order(order asc)');
      var grid = document.getElementById('menu-grid');
      if (grid && Array.isArray(menuItems) && menuItems.length) {
        grid.innerHTML = menuItems.map(function (m) {
          var img = imgUrl(m.image, 900);
          var price = (m.price != null) ? 'Rp ' + Number(m.price).toLocaleString('id-ID') : '';
          return '<article class="menu-card" data-cat="' + (m.category || '') + '">' +
            '<figure class="menu-card__media"><img src="' + img + '" alt="' + (m.alt || m.name || '') +
            '" loading="lazy" decoding="async" width="900" height="600"></figure>' +
            '<div class="menu-card__body"><div class="menu-card__row"><h3>' + (m.name || '') +
            '</h3><span class="price">' + price + '</span></div><p>' + (m.description || '') + '</p></div></article>';
        }).join('');
      }

      var gallery = await sanityFetch('*[_type=="galleryImage"] | order(order asc)');
      var g = document.getElementById('gallery');
      if (g && Array.isArray(gallery) && gallery.length) {
        g.innerHTML = gallery.map(function (gi) {
          var img = imgUrl(gi.image, 1400);
          return '<figure class="gallery__item" data-reveal>' +
            '<button class="gallery__open" type="button" aria-label="Perbesar foto: ' + (gi.caption || '') + '">' +
            '<img src="' + img + '" alt="' + (gi.alt || gi.caption || '') + '" loading="lazy" decoding="async" width="1400" height="933">' +
            '<span class="gallery__cap">' + (gi.caption || '') + '</span></button></figure>';
        }).join('');
      }
    } catch (e) {
      console.warn('Sanity load failed, using fallback content:', e);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', load);
  } else {
    load();
  }
})();
