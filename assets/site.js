// GraySparks Ltd. site: pages and their tones, photo viewer, current-project video, and the photo quote form.
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Pages: the top bar and page list take the tone of the page in view, the list marks it,
  //    and each page's content rises into place once, the first time it arrives.
  const pages = [...document.querySelectorAll('main .page')];
  const rail = [...document.querySelectorAll('.rail a')];
  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    pages.forEach(p => p.querySelectorAll('.r').forEach((el, i) => el.style.setProperty('--i', Math.min(i, 6))));
    const tone = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      document.body.dataset.tone = e.target.dataset.tone;
      rail.forEach(a => a.dataset.for === e.target.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    }), { rootMargin: '-45% 0px -54% 0px' });
    pages.forEach(p => tone.observe(p));
    const show = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); show.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    pages.forEach(p => show.observe(p));
  }

  // 2. Photo viewer for the work gallery.
  const viewer = document.getElementById('viewer');
  document.querySelectorAll('.gallery .pic').forEach(b => b.addEventListener('click', () => {
    if (!viewer.showModal) return;
    const img = b.querySelector('img'), cap = b.parentElement.querySelector('figcaption b');
    viewer.querySelector('img').src = img.src; viewer.querySelector('img').alt = img.alt;
    viewer.querySelector('p').textContent = cap ? cap.textContent : '';
    viewer.showModal();
  }));
  viewer.querySelector('.close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });

  // 3. Current-project video plays only while on screen, and never by itself if motion is reduced.
  document.querySelectorAll('.cards video').forEach(v => {
    if (reduce) { v.controls = true; return; }
    new IntersectionObserver(([e]) => { e.isIntersecting ? v.play().catch(() => {}) : v.pause(); }, { threshold: .4 }).observe(v);
  });

  // 4. Photo quote: on a phone, the photos go through the share sheet (WhatsApp, email, Messages).
  //    Elsewhere WhatsApp or email opens with the details written out, and the customer attaches the photos there.
  const form = document.getElementById('photo-quote'), note = document.getElementById('pq-note');
  const PHONE = '447966929394', EMAIL = 'ignite@graysparks.ltd';
  const text = () => {
    const f = new FormData(form);
    return ['Quote request for GraySparks Ltd.', 'Name: ' + f.get('name'), f.get('area') ? 'Area: ' + f.get('area') : '', '', f.get('details')]
      .filter((l, i) => l !== '' || i === 3).join('\n');
  };
  const files = () => [...form.photos.files];
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const fs = files();
    if (fs.length && navigator.canShare && navigator.canShare({ files: fs })) {
      try { await navigator.share({ files: fs, text: text(), title: 'Quote request' }); note.textContent = 'Thank you. We will be in touch to arrange a visit.'; return; }
      catch (err) { if (err.name === 'AbortError') return; }
    }
    window.open('https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text()), '_blank', 'noopener');
    note.textContent = fs.length ? 'WhatsApp has opened with your details. Attach your photos there, then send.' : 'WhatsApp has opened with your details. Add a few photos there, then send.';
  });
  document.getElementById('by-email').addEventListener('click', () => {
    if (!form.reportValidity()) return;
    location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Quote request') + '&body=' + encodeURIComponent(text());
    note.textContent = 'Your email app has opened with your details. Attach your photos there, then send.';
  });
})();
