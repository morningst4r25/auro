/* AURO — interaksi halaman */
(function () {
  'use strict';

  var body = document.body;
  var header = document.getElementById('header');
  var nav = document.getElementById('nav');
  var navToggle = document.querySelector('.nav-toggle');

  /* ---------- Header state ---------- */
  function syncHeader() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 40);
  }
  syncHeader();
  window.addEventListener('scroll', syncHeader, { passive: true });

  /* ---------- Mobile navigation ---------- */
  function setNav(open) {
    body.classList.toggle('nav-open', open);
    body.classList.toggle('is-locked', open);
    if (navToggle) {
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? 'Tutup menu navigasi' : 'Buka menu navigasi');
    }
  }

  if (navToggle) {
    navToggle.addEventListener('click', function () {
      setNav(!body.classList.contains('nav-open'));
    });
  }

  if (nav) {
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () { setNav(false); });
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && body.classList.contains('nav-open')) setNav(false);
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth > 900 && body.classList.contains('nav-open')) setNav(false);
  });

  /* ---------- Scroll reveal ---------- */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));

  if ('IntersectionObserver' in window && revealItems.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    revealItems.forEach(function (el) { io.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Menu filter ---------- */
  var filterButtons = Array.prototype.slice.call(document.querySelectorAll('.filter'));
  var menuCards = Array.prototype.slice.call(document.querySelectorAll('.menu-card'));

  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var filter = btn.dataset.filter;

      filterButtons.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });

      menuCards.forEach(function (card) {
        var show = filter === 'all' || card.dataset.cat === filter;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* ---------- Gallery lightbox ---------- */
  var galleryButtons = Array.prototype.slice.call(document.querySelectorAll('.gallery__open'));
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightbox-img');
  var lightboxCap = document.getElementById('lightbox-cap');
  var lightboxCount = document.getElementById('lightbox-count');
  var closeBtn = lightbox ? lightbox.querySelector('.lightbox__close') : null;
  var prevBtn = lightbox ? lightbox.querySelector('.lightbox__nav--prev') : null;
  var nextBtn = lightbox ? lightbox.querySelector('.lightbox__nav--next') : null;
  var slides = [];
  var current = 0;
  var lastFocused = null;

  galleryButtons.forEach(function (btn) {
    var img = btn.querySelector('img');
    var cap = btn.querySelector('.gallery__cap');
    slides.push({
      src: (img && (img.dataset.full || img.src)) || '',
      alt: (img && img.alt) || '',
      caption: cap ? cap.textContent : ''
    });
  });

  function renderSlide() {
    var slide = slides[current];
    if (!slide) return;
    lightboxImg.src = slide.src;
    lightboxImg.alt = slide.alt;
    lightboxCap.textContent = slide.caption;
    lightboxCount.textContent = (current + 1) + ' / ' + slides.length;
  }

  function openLightbox(index) {
    if (!lightbox || !slides.length) return;
    current = (index + slides.length) % slides.length;
    lastFocused = document.activeElement;
    renderSlide();
    lightbox.hidden = false;
    body.classList.add('is-locked');
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    body.classList.remove('is-locked');
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  function step(delta) {
    if (!lightbox || lightbox.hidden) return;
    current = (current + delta + slides.length) % slides.length;
    renderSlide();
  }

  galleryButtons.forEach(function (btn, index) {
    btn.addEventListener('click', function () { openLightbox(index); });
  });

  if (lightbox) {
    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (prevBtn) prevBtn.addEventListener('click', function () { step(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { step(1); });

    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', function (e) {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
      if (e.key === 'Tab') {
        var focusables = [closeBtn, prevBtn, nextBtn].filter(Boolean);
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ---------- Reservation form (simulasi) ---------- */
  var reserveForm = document.getElementById('reserve-form');
  var status = document.getElementById('form-status');

  if (reserveForm && status) {
    var dateInput = document.getElementById('tanggal');
    if (dateInput) {
      var today = new Date();
      var iso = today.toISOString().slice(0, 10);
      dateInput.min = iso;
      if (!dateInput.value) dateInput.value = iso;
    }

    reserveForm.addEventListener('submit', function (e) {
      e.preventDefault();
      status.classList.remove('is-error');

      if (!reserveForm.checkValidity()) {
        status.textContent = 'Mohon lengkapi nama, tanggal, dan nomor telepon Anda.';
        status.classList.add('is-error');
        reserveForm.reportValidity();
        return;
      }

      var data = new FormData(reserveForm);
      var nama = String(data.get('nama') || '').trim().split(' ')[0];
      var tamu = data.get('tamu');
      var tanggal = data.get('tanggal');
      var jam = data.get('jam');

      status.textContent = 'Terima kasih, ' + nama + '. Permintaan ' + tamu +
        ' tamu pada ' + tanggal + ' pukul ' + jam +
        ' telah dicatat (simulasi — tidak ada data yang dikirim).';

      reserveForm.reset();
      if (dateInput) dateInput.value = iso;
      var timeInput = document.getElementById('jam');
      if (timeInput) timeInput.value = '10:00';
    });
  }

  /* ---------- Newsletter (simulasi) ---------- */
  var newsletter = document.getElementById('newsletter');
  var newsStatus = document.getElementById('newsletter-status');

  if (newsletter && newsStatus) {
    newsletter.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = newsletter.querySelector('input[type="email"]');
      if (!input || !input.value || !input.checkValidity()) {
        newsStatus.textContent = 'Mohon masukkan alamat email yang valid.';
        if (input) input.focus();
        return;
      }
      newsStatus.textContent = 'Terima kasih — Anda terdaftar untuk kabar musiman (simulasi).';
      newsletter.reset();
    });
  }

  /* ---------- Year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
