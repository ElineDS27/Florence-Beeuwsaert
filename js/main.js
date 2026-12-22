/* Florence Beeuwsaert · motion & interacties (GSAP + ScrollTrigger + Lenis) */
(() => {
  if (!window.gsap) return;
  window.__fb = true;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(hover: none)').matches;
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- vloeiend scrollen ---------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.09 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const scrollTo = (target) => {
    if (lenis) lenis.scrollTo(target, { offset: -70, duration: 1.4 });
    else (typeof target === 'string' ? $(target) : target)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };

  /* ---------- header ---------- */
  const hdr = $('#hdr');
  const onScroll = () => hdr.classList.toggle('scrolled', window.scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- mobiel menu ---------- */
  const burger = $('#burger'), menu = $('#menu');
  let menuOpen = false;
  const setMenu = (open) => {
    menuOpen = open;
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Menu sluiten' : 'Menu openen');
    menu.setAttribute('aria-hidden', !open);
    if (open) {
      lenis?.stop();
      gsap.set(menu, { visibility: 'visible' });
      gsap.fromTo(menu, { clipPath: 'inset(0 0 100% 0 round 0 0 28px 28px)' },
        { clipPath: 'inset(0 0 0% 0 round 0 0 0px 0px)', duration: 0.8, ease: 'power4.inOut' });
      gsap.fromTo($$('.m-link span', menu), { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: 'power4.out', stagger: 0.08, delay: 0.3 });
      gsap.fromTo('.m-foot', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, delay: 0.7 });
    } else {
      lenis?.start();
      gsap.to(menu, { clipPath: 'inset(0 0 100% 0 round 0 0 28px 28px)', duration: 0.6, ease: 'power4.inOut', onComplete: () => gsap.set(menu, { visibility: 'hidden' }) });
    }
  };
  burger?.addEventListener('click', () => setMenu(!menuOpen));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuOpen) setMenu(false); });
  // venster breder gemaakt: open uitklapmenu weer sluiten
  matchMedia('(min-width: 1240px)').addEventListener('change', (e) => { if (e.matches && menuOpen) setMenu(false); });

  /* ---------- pagina-overgangen ---------- */
  const pt = $('.pt');
  const isInternal = (a) => a.origin === location.origin && !a.target && !a.hasAttribute('download') && a.protocol.startsWith('http') || a.protocol === 'file:';
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('mailto:') || href.startsWith('tel:')) return;
    // anker op dezelfde pagina
    const url = new URL(a.href, location.href);
    const samePage = url.pathname === location.pathname && url.hash;
    if (href.startsWith('#') || samePage) {
      const t = href.startsWith('#') ? href : url.hash;
      if (a.hasAttribute('data-top')) { e.preventDefault(); lenis ? lenis.scrollTo(0, { duration: 1.6 }) : scrollTo(document.body); return; }
      if ($(t)) { e.preventDefault(); if (menuOpen) setMenu(false); scrollTo(t); }
      return;
    }
    if (a.target || a.hasAttribute('download') || !isInternal(a)) return;
    e.preventDefault();
    if (menuOpen) { lenis?.start(); }
    if (reduce) { location.href = a.href; return; }
    gsap.set(pt, { yPercent: 100, display: 'grid' });
    gsap.to(pt, { yPercent: 0, duration: 0.75, ease: 'power4.inOut', onComplete: () => { location.href = a.href; } });
    gsap.fromTo($('img', pt), { scale: 0.6, rotate: -20, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.6, delay: 0.35, ease: 'back.out(2)' });
  });
  addEventListener('pageshow', (e) => { if (e.persisted) gsap.set(pt, { yPercent: -100 }); });

  /* ---------- helpers ---------- */
  const splitWords = (el) => {
    const out = [];
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((w) => {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.append(' '); return; }
            const s = document.createElement('span');
            s.textContent = w; s.style.display = 'inline-block'; out.push(s); frag.append(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
    return out;
  };

  /* ---------- intro (pagina laden) ---------- */
  const heroIn = () => {
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    if ($('.hero-name')) {
      tl.from('.hero-name .ln', { yPercent: 115, duration: 1.3, stagger: 0.12 }, 0)
        .from('.hero-slogan', { opacity: 0, y: 40, duration: 1 }, 0.25)
        .fromTo('.hero-img', { clipPath: 'inset(100% 0 0 0 round 28px)' }, { clipPath: 'inset(0% 0 0 0 round 28px)', duration: 1.5, ease: 'power4.inOut' }, 0.3)
        .from('.hero-img img', { scale: 1.3, duration: 2, ease: 'power3.out' }, 0.3)
        .from('.hero-stamp', { scale: 0, rotate: -50, duration: 1.4, ease: 'elastic.out(1,.55)' }, 1)
        .from('.hero-meta, .hero-cta', { opacity: 0, y: 24, duration: 0.9, stagger: 0.12 }, 0.9);
    } else {
      // subpagina-koppen
      tl.from('h1 .ln', { yPercent: 115, duration: 1.2, stagger: 0.12 }, 0);
    }
    return tl;
  };
  const intro = gsap.timeline({ onComplete: () => ScrollTrigger.refresh() });
  if (reduce) { gsap.set(pt, { yPercent: -100 }); }
  else {
    intro
      .fromTo($('img', pt), { scale: 0.5, rotate: -25, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.7, ease: 'back.out(2)' })
      .to(pt, { yPercent: -100, duration: 0.95, ease: 'power4.inOut' }, '+=0.15')
      .add(heroIn, '-=0.45');
  }
  if (reduce) heroIn().progress(1);

  /* hash na laden (bv. index.html#werkwijze) */
  if (location.hash && $(location.hash)) setTimeout(() => scrollTo(location.hash), reduce ? 50 : 1700);

  /* ---------- scroll-reveals ---------- */
  $$('[data-reveal]').forEach((el) => {
    gsap.fromTo(el, { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });
  $$('[data-stagger]').forEach((g) => {
    gsap.fromTo(g.children, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.12, scrollTrigger: { trigger: g, start: 'top 85%', once: true } });
  });

  /* woord-voor-woord onthulling bij scrollen */
  $$('[data-words]').forEach((h) => {
    const words = splitWords(h);
    if (reduce) return;
    gsap.fromTo(words, { opacity: 0.15 }, { opacity: 1, ease: 'none', stagger: 0.08, scrollTrigger: { trigger: h, start: 'top 80%', end: 'bottom 50%', scrub: 0.6 } });
  });

  /* ---------- parallax ---------- */
  if (!reduce) {
    $$('[data-parallax]').forEach((img) => {
      const wrap = img.closest('[data-parallax-wrap]') || img.parentElement;
      const speed = parseFloat(wrap.dataset.speed || 1);
      gsap.fromTo(img, { yPercent: -5 * speed }, { yPercent: 5 * speed, ease: 'none', scrollTrigger: { trigger: wrap, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    $$('.pcard [data-pimg]').forEach((img) => {
      gsap.fromTo(img, { y: '-3%' }, { y: '3%', ease: 'none', scrollTrigger: { trigger: img.closest('.pcard'), start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    // stempel: zacht zwaaien + draaien met scroll
    $$('[data-spin]').forEach((s) => {
      const im = $('img', s);
      gsap.to(im, { rotate: 6, duration: 2.4, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      gsap.to(s, { rotate: 40, ease: 'none', scrollTrigger: { trigger: document.body, start: 'top top', end: '+=1200', scrub: 0.8 } });
    });
  }

  /* ---------- roterend droomwoord ---------- */
  const rot = $('.rot');
  if (rot && !reduce) {
    const items = $$('span', rot);
    gsap.set(items, { yPercent: 110 });
    gsap.set(items[0], { yPercent: 0 });
    let i = 0;
    const cycle = () => {
      const cur = items[i], nxt = items[(i + 1) % items.length];
      gsap.to(cur, { yPercent: -110, duration: 0.8, ease: 'power4.inOut' });
      gsap.fromTo(nxt, { yPercent: 110 }, { yPercent: 0, duration: 0.8, ease: 'power4.inOut' });
      i = (i + 1) % items.length;
      gsap.delayedCall(2.2, cycle);
    };
    ScrollTrigger.create({ trigger: rot, start: 'top 90%', once: true, onEnter: () => gsap.delayedCall(1.6, cycle) });
  } else if (rot) {
    $$('span', rot).slice(1).forEach((s) => (s.style.display = 'none'));
  }

  /* ---------- magnetische knoppen ---------- */
  if (!touch && !reduce) {
    $$('[data-magnetic]').forEach((el) => {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1,.45)' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1,.45)' });
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.3);
        yTo((e.clientY - r.top - r.height / 2) * 0.4);
      });
      el.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
    });
  }

  /* ---------- eigen cursor ---------- */
  const cur = $('#cur');
  if (cur && !touch) {
    const lbl = $('span', cur);
    const cx = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3' });
    const cy = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3' });
    addEventListener('mousemove', (e) => { cur.style.opacity = 1; cx(e.clientX); cy(e.clientY); }, { passive: true });
    document.addEventListener('mouseleave', () => (cur.style.opacity = 0));
    document.addEventListener('mouseover', (e) => {
      const t = e.target.closest('[data-cursor]');
      if (t) { lbl.textContent = t.dataset.cursor; cur.classList.add('lbl'); cur.classList.remove('big'); }
      else {
        cur.classList.remove('lbl');
        cur.classList.toggle('big', !!e.target.closest('a,button,.chip,input,textarea'));
      }
    });
  }

  /* ---------- werkwijze: accordeon ---------- */
  const steps = $$('[data-step]');
  const setStep = (st, open, instant) => {
    const body = $('.step-b', st), head = $('.step-h', st);
    st.classList.toggle('open', open);
    head.setAttribute('aria-expanded', open);
    gsap.to(body, { height: open ? 'auto' : 0, duration: instant ? 0 : 0.7, ease: 'power3.inOut' });
    if (open) gsap.fromTo($('p', body), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: instant ? 0 : 0.7, delay: instant ? 0 : 0.15 });
  };
  steps.forEach((st) => {
    $('.step-h', st).addEventListener('click', () => {
      const wasOpen = st.classList.contains('open');
      steps.forEach((o) => o !== st && o.classList.contains('open') && setStep(o, false));
      setStep(st, !wasOpen);
      setTimeout(() => ScrollTrigger.refresh(), 800);
    });
  });
  if (steps[0]) setStep(steps[0], true, true);

  /* ---------- projecten: filter + detail ---------- */
  const grid = $('#grid');
  if (grid) {
    const cards = $$('.pcard', grid);
    const layout = () => {
      const vis = cards.filter((c) => !c.hidden);
      const pat = [7, 5, 5, 7, 6, 6];
      vis.forEach((c, i) => {
        const alone = i === vis.length - 1 && i % 2 === 0;
        c.style.setProperty('--span', alone ? 12 : pat[i % 6]);
      });
    };
    $$('[data-filter]').forEach((b) => {
      b.addEventListener('click', () => {
        $$('[data-filter]').forEach((o) => o.setAttribute('aria-pressed', o === b));
        const f = b.dataset.filter;
        const show = cards.filter((c) => f === 'alles' || c.dataset.cat === f);
        const hide = cards.filter((c) => !show.includes(c));
        gsap.to(cards.filter((c) => !c.hidden), {
          opacity: 0, scale: 0.94, duration: 0.35, ease: 'power2.in',
          onComplete: () => {
            hide.forEach((c) => (c.hidden = true));
            show.forEach((c) => (c.hidden = false));
            layout();
            gsap.fromTo(show, { opacity: 0, y: 40, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.8, stagger: 0.09, ease: 'power3.out' });
            ScrollTrigger.refresh();
          },
        });
      });
    });
    layout();
  }

  const modal = $('#modal');
  if (modal) {
    let lastFocus = null;
    const open = (card) => {
      lastFocus = card;
      $('#m-title').textContent = card.dataset.name;
      $('#m-cat').textContent = card.dataset.catl;
      $('#m-plaats').textContent = card.dataset.plaats;
      const im = $('#m-img'); im.src = card.dataset.img; im.alt = card.dataset.alt;
      modal.setAttribute('aria-hidden', 'false');
      lenis?.stop(); document.body.style.overflow = 'hidden';
      gsap.set(modal, { visibility: 'visible' });
      gsap.timeline()
        .fromTo('.m-bg', { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0)
        .fromTo('.m-sheet', { yPercent: 8, opacity: 0, scale: 0.96 }, { yPercent: 0, opacity: 1, scale: 1, duration: 0.9, ease: 'power4.out' }, 0)
        .fromTo('.m-img img', { scale: 1.25 }, { scale: 1, duration: 1.4, ease: 'power3.out' }, 0)
        .fromTo('.m-a', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.09, ease: 'power3.out' }, 0.3);
      $('#m-close').focus({ preventScroll: true });
    };
    const close = () => {
      gsap.timeline({ onComplete: () => { gsap.set(modal, { visibility: 'hidden' }); modal.setAttribute('aria-hidden', 'true'); lenis?.start(); document.body.style.overflow = ''; lastFocus?.focus({ preventScroll: true }); } })
        .to('.m-sheet', { yPercent: 6, opacity: 0, duration: 0.5, ease: 'power3.in' }, 0)
        .to('.m-bg', { opacity: 0, duration: 0.5 }, 0.1);
    };
    document.addEventListener('click', (e) => {
      const c = e.target.closest('[data-project]');
      if (c && grid) open(c);
    });
    $('#m-close').addEventListener('click', close);
    $('.m-bg').addEventListener('click', close);
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.getAttribute('aria-hidden') === 'false') close(); });
  } else {
    // op de startpagina leiden projectkaarten naar de projectenpagina
    $$('[data-project]').forEach((c) => c.addEventListener('click', () => {
      const a = document.createElement('a'); a.href = 'projecten.html'; document.body.append(a); a.click(); a.remove();
    }));
  }

  /* ---------- contactformulier ---------- */
  const form = $('#cform');
  if (form) {
    const area = $('#f-droom');
    $$('#dreams .chip').forEach((c) => c.addEventListener('click', () => {
      const on = c.getAttribute('aria-pressed') !== 'true';
      c.setAttribute('aria-pressed', on);
      const picked = $$('#dreams .chip[aria-pressed=true]').map((x) => x.textContent.toLowerCase());
      form.dataset.picked = picked.join(', ');
    }));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const msg = $('#fmsg');
      const naam = $('#f-naam').value.trim(), mail = $('#f-mail').value.trim();
      if (!naam || !/^\S+@\S+\.\S+$/.test(mail)) { msg.textContent = 'Vul je naam en een geldig e-mailadres in.'; gsap.fromTo(form, { x: -8 }, { x: 0, duration: 0.6, ease: 'elastic.out(1,.3)' }); return; }
      const body = `Hallo Florence,\n\nIk ben ${naam} (${mail}).\n${form.dataset.picked ? 'Ik droom van: ' + form.dataset.picked + '.\n' : ''}\n${area.value}\n`;
      msg.textContent = 'Top, je mailprogramma opent nu. Tot snel!';
      gsap.fromTo(msg, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.6 });
      location.href = `mailto:florence.beeuwsaert@gmail.com?subject=${encodeURIComponent('Kennismaking: ' + naam)}&body=${encodeURIComponent(body)}`;
    });
  }

  addEventListener('load', () => ScrollTrigger.refresh());
})();
