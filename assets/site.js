// GraySparks Ltd. site: band tones, before and after, photo viewer, and the photo quote form.
(function () {
  // 1. The top bar always matches the band directly under it: checked on every scroll and resize, switched instantly.
  const bands = [...document.querySelectorAll('main .band, .foot')];
  const bar = document.querySelector('.top');
  let ticking = false;
  const sync = () => {
    ticking = false;
    const y = (bar ? bar.getBoundingClientRect().bottom : 0) + 1;
    for (const b of bands) {
      const r = b.getBoundingClientRect();
      if (r.top <= y && r.bottom > y) { if (document.body.dataset.tone !== b.dataset.tone) document.body.dataset.tone = b.dataset.tone; break; }
    }
    // The corner button names the next section, or takes you back to the top from the last one.
    if (go) {
      const main = [...document.querySelectorAll('main .band')];
      const next = main.find(b => b.getBoundingClientRect().top > y + 4);
      const end = !next || innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
      const label = end ? 'Back to the top' : next.dataset.label;
      const href = end ? '#top' : '#' + next.id;
      if (go.getAttribute('href') !== href) { go.setAttribute('href', href); go.firstElementChild.textContent = label; go.classList.toggle('up', end); }
    }
  };
  const go = document.getElementById('go-next');
  if (go) go.addEventListener('click', e => {
    const t = document.querySelector(go.getAttribute('href'));
    if (!t) return;
    e.preventDefault();
    const top = go.classList.contains('up') ? 0 : t.getBoundingClientRect().top + scrollY - (bar ? bar.offsetHeight : 0) + 1;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollTo({ top, behavior: calm ? 'auto' : 'smooth' });
  });
  const ask = () => { if (!ticking) { ticking = true; requestAnimationFrame(sync); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  addEventListener('hashchange', ask);
  sync();
  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('js');
    const show = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); show.unobserve(e.target); }
    }), { rootMargin: '0px 0px -6% 0px' });
    bands.forEach(b => show.observe(b));
  }

  // 2. Before and after: the switch, or a tap on the photo, crossfades between the two.
  document.querySelectorAll('.ba').forEach(ba => {
    const set = to => {
      ba.dataset.show = to;
      ba.querySelectorAll('.ba-switch button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.to === to)));
    };
    ba.querySelectorAll('.ba-switch button').forEach(b => b.addEventListener('click', () => set(b.dataset.to)));
    ba.querySelector('.ba-frame').addEventListener('click', () => set(ba.dataset.show === 'after' ? 'before' : 'after'));
  });

  // 3. Photo viewer for the project gallery.
  const viewer = document.getElementById('viewer');
  document.querySelectorAll('.gallery .pic').forEach(b => b.addEventListener('click', () => {
    if (!viewer.showModal) return;
    const img = b.querySelector('img'), cap = b.parentElement.querySelector('figcaption');
    viewer.querySelector('img').src = img.dataset.full || img.src;
    viewer.querySelector('img').alt = img.alt;
    viewer.querySelector('p').textContent = cap ? [...cap.children].map(n => n.textContent).join('. ') : '';
    viewer.showModal();
  }));
  viewer.querySelector('.close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });

  // 4. Photo quote: on a phone the photos go through the share sheet (WhatsApp, email, Messages).
  //    Elsewhere WhatsApp or email opens with the details written out, and the customer attaches the photos there.
  const form = document.getElementById('photo-quote'), note = document.getElementById('pq-note');
  const thumbs = document.getElementById('thumbs');
  const PHONE = '447966929394', EMAIL = 'ignite@graysparks.ltd';
  const files = () => [...form.photos.files];
  form.photos.addEventListener('change', () => {
    thumbs.replaceChildren(...files().slice(0, 12).map(f => {
      const li = document.createElement('li'), img = document.createElement('img');
      img.src = URL.createObjectURL(f); img.alt = f.name; li.append(img); return li;
    }));
  });
  const text = () => {
    const f = new FormData(form);
    return ['Message for GraySparks Ltd.', 'Name: ' + f.get('name'), f.get('area') ? 'Postcode: ' + f.get('area') : '', '', f.get('details')]
      .filter((l, i) => l !== '' || i === 3).join('\n');
  };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const fs = files();
    if (fs.length && navigator.canShare && navigator.canShare({ files: fs })) {
      try { await navigator.share({ files: fs, text: text(), title: 'Message for GraySparks' }); note.textContent = 'Thank you. We will be in touch with a price range.'; return; }
      catch (err) { if (err.name === 'AbortError') return; }
    }
    window.open('https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text()), '_blank', 'noopener');
    note.textContent = fs.length ? 'WhatsApp has opened with your details. Attach your photos there, then send.' : 'WhatsApp has opened with your message. Add photos there if you have any, then send.';
  });
  document.getElementById('by-email').addEventListener('click', () => {
    if (!form.reportValidity()) return;
    location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Message for GraySparks') + '&body=' + encodeURIComponent(text());
    note.textContent = 'Your email app has opened with your message. Attach any photos there, then send.';
  });
})();
