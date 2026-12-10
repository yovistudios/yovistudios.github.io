(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const RTL = document.documentElement.dir === "rtl", AR = document.documentElement.lang === "ar";
  const G = window.gsap, ST = window.ScrollTrigger, OK = G && ST && !RM;
  if (G && G.config) G.config({ nullTargetWarn: false });
  const EASE = "expo.out";

  /* ---------- word split for paragraphs ---------- */
  $$(".reveal-words").forEach(p => {
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(w => {
          if (!w) return; if (/^\s+$/.test(w)) { frag.append(w); return; }
          const o = document.createElement("span"), i = document.createElement("span"); o.className = "wd"; i.textContent = w; o.appendChild(i); frag.appendChild(o);
        });
        c.replaceWith(frag);
      } else if (c.nodeType === 1) walk(c);
    });
    walk(p);
  });

  $$(".scrub-words").forEach(p => {
    const walk = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) { const fr = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) { fr.append(w); return; } const s = document.createElement("span"); s.className = "w2" + (c.parentNode.tagName === "EM" ? " em" : ""); s.textContent = w; fr.appendChild(s); }); c.replaceWith(fr); }
      else if (c.nodeType === 1) walk(c);
    }); walk(p);
  });

  /* ---------- smooth scroll ---------- */
  let lenis = null;
  /* dwell: when a film fills the view while scrolling down, pause scrolling briefly so it registers */
  let dwelling = false, dwellEnd = 0;
  const stopEv = e => { if (dwelling) e.preventDefault(); };
  addEventListener("wheel", stopEv, { passive: false, capture: true });
  addEventListener("touchmove", stopEv, { passive: false, capture: true });
  addEventListener("keydown", e => { if (dwelling && ["ArrowDown","PageDown","Space"," ","End"].includes(e.key)) e.preventDefault(); }, true);
  const dwell = (ms = 1100) => {
    if (dwelling || performance.now() - dwellEnd < 500 || performance.now() < (window.__navLock || 0)) return;
    dwelling = true; lenis && lenis.stop();
    setTimeout(() => { dwelling = false; dwellEnd = performance.now(); lenis && lenis.start(); }, ms);
  };
  const dwellAt = (cfg) => window.ScrollTrigger && ScrollTrigger.create({ ...cfg,
    onEnter: s => { if (Math.abs(s.getVelocity()) < 4500) dwell(cfg.ms); } });
  if (OK && window.Lenis) {
    lenis = new Lenis({ duration: 1.35, smoothWheel: true, wheelMultiplier: .9, easing: t => 1 - Math.pow(1 - t, 4) });
    lenis.on("scroll", ST.update);
    G.ticker.add(t => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0);
  }
  if (OK) G.registerPlugin(ST);

  /* ---------- liquid displacement: one SVG filter per element ---------- */
  const base = $("#liquid"); let fid = 0;
  const liquid = el => {
    if (!base || !OK) return null;
    const f = base.cloneNode(true), id = "lq" + (++fid); f.id = id; base.parentNode.appendChild(f);
    const d = f.querySelector("feDisplacementMap"), o = { s: 0 };
    const set = () => { d.setAttribute("scale", o.s.toFixed(1)); el.style.filter = o.s > .5 ? `url(#${id})` : ""; };
    return { o, set, to: (s, dur = 1.2, ease = "power3.out") => G.to(o, { s, duration: dur, ease, onUpdate: set }), wave: (peak = 60, dur = 1.4) => G.timeline().to(o, { s: peak, duration: dur * .35, ease: "power2.in", onUpdate: set }).to(o, { s: 0, duration: dur * .65, ease: "power3.out", onUpdate: set }) };
  };
  let navLock = 0;
  const goTo = h => { const el = $(h); if (!el) return; navLock = window.__navLock = performance.now() + 2400; document.querySelector(".island")?.classList.remove("away"); { const off = el.matches(".chapters,.hx,.xp,.film") ? 0 : -84; lenis ? lenis.scrollTo(el, { offset: off, duration: 1.6 }) : scrollTo({ top: el.getBoundingClientRect().top + scrollY + off, behavior: "smooth" }); } };
  $$('a[href^="#"]').forEach(a => a.addEventListener("click", ev => { const h = a.getAttribute("href"); if (h.length > 1 && $(h)) { ev.preventDefault(); closeSheet(); if (h === "#contact") toForm(); else goTo(h); } }));
  /* every "Book a demo" / "Contact" lands on the form, cursor in the name field */
  function toForm() { const f = $('.contact input[name="name"]'); if (!f) return goTo("#contact");
    navLock = window.__navLock = performance.now() + 2400; $(".island")?.classList.remove("away");
    const y = f.getBoundingClientRect().top + scrollY - Math.min(innerHeight * .3, 220);
    const done = () => { f.focus({ preventScroll: true }); f.closest("label")?.classList.add("pulse"); setTimeout(() => f.closest("label")?.classList.remove("pulse"), 1600); };
    lenis ? lenis.scrollTo(y, { duration: 1.6, onComplete: done }) : (scrollTo({ top: y, behavior: "smooth" }), setTimeout(done, 900)); }

  /* ---------- loader → hero ---------- */
  let seen = false; try { seen = sessionStorage.getItem("yovi-l") === "1"; } catch (e) {}
  const loader = $(".loader");
  const heroIn = (d = 0) => {
    window.__hxGo ? window.__hxGo(d) : (window.__hxWant = d);
    if (!OK) { $$(".ln>span,.wd>span").forEach(s => s.style.transform = "none"); $$(".fade").forEach(f => { f.style.opacity = 1; f.style.transform = "none"; }); return; }
    G.to(".hero .ln>span", { y: 0, duration: 1.4, ease: EASE, stagger: .1, delay: d });
    G.to(".hero .fade", { opacity: 1, y: 0, duration: 1.2, ease: EASE, delay: d + .35 });
  };
  const done = () => { document.body.classList.remove("is-loading"); try { sessionStorage.setItem("yovi-l", "1"); } catch (e) {} };
  if (!OK || seen) { loader && loader.remove(); done(); heroIn(.1); }
  else {
    const o = { v: 0 };
    const tl = G.timeline();
    tl.to(".loader-mark img", { y: 0, duration: 1, ease: EASE })
      .to(o, { v: 100, duration: 1.3, ease: "power2.inOut", }, 0)
      .to(".loader-mark img", { y: "-110%", duration: .8, ease: "expo.in" }, "+=.15")
      .to(".loader", { yPercent: -100, duration: 1.1, ease: "expo.inOut", onComplete: () => { loader.remove(); } }, "-=.2")
      .add(() => { done(); heroIn(0); }, "-=.7");
  }

  /* ---------- video sources: light mp4 on phones, WebM on desktop ---------- */
  const PH = innerWidth < 761 || (navigator.connection && /2g|3g/.test(navigator.connection.effectiveType || ""));
  const WEBM = !PH && document.createElement("video").canPlayType('video/webm; codecs="vp9"') === "probably";
  const pickV = u => { if (!u || !/media\/(film|anara)\/[^/]+\.mp4$/.test(u) || /hero-reel/.test(u)) return u; return PH ? u.replace(/\.mp4$/, "-m.mp4") : (WEBM && !/al-murjan/.test(u) ? u.replace(/\.mp4$/, ".webm") : u); };
  window.__pickV = pickV;
  $$("video").forEach(v => {
    const s = v.getAttribute("src"); if (s) { const n = pickV(s); if (n !== s) v.setAttribute("src", n); }
    if (v.dataset.src) v.dataset.src = pickV(v.dataset.src);
  });
  $$("[data-reel]").forEach(a => a.setAttribute("href", pickV(a.getAttribute("href"))));
  /* ---------- language curtain ---------- */
  const curtain = $(".curtain");
  $$("a[data-tr]").forEach(a => a.addEventListener("click", ev => { if (RM || ev.metaKey || ev.ctrlKey) return; ev.preventDefault(); try { sessionStorage.setItem("yt", 1); } catch (e) {} curtain.style.transition = "none"; curtain.classList.remove("out"); void curtain.offsetWidth; curtain.style.transition = ""; curtain.classList.add("in"); setTimeout(() => location.href = a.href, 900); }));
  /* arriving from a language switch: the liquid lifts away */
  if (document.documentElement.classList.contains("tr")) requestAnimationFrame(() => setTimeout(() => { document.documentElement.classList.remove("tr"); curtain.classList.add("out"); }, 120));
  addEventListener("pageshow", ev => { if (ev.persisted) { curtain.style.transition = "none"; curtain.classList.remove("in", "out"); void curtain.offsetWidth; curtain.style.transition = ""; } });

  /* ---------- island nav ---------- */
  const island = $(".island"), lens = $(".island .lens"), links = $$(".island nav a"), menuB = $(".island .menu"), sheet = $(".sheet");
  function closeSheet() { if (sheet) { sheet.classList.remove("open"); menuB.setAttribute("aria-expanded", false); } }
  if (menuB) menuB.addEventListener("click", () => { const o = sheet.classList.toggle("open"); menuB.setAttribute("aria-expanded", o); });
  const lensTo = a => { if (!a) { lens.style.opacity = 0; links.forEach(l => l.classList.remove("on")); return; } lens.style.opacity = 1; lens.style.left = a.offsetLeft + "px"; lens.style.width = a.offsetWidth + "px"; links.forEach(l => l.classList.toggle("on", l === a)); };
  const so = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) lensTo(links.find(l => l.getAttribute("href") === "#" + en.target.id)); }), { rootMargin: "-45% 0px -50% 0px" });
  links.forEach(l => { const s = $(l.getAttribute("href")); if (s) so.observe(s); });
  let lastY = 0;
  const topbar = $(".top");
  addEventListener("scroll", () => { const y = scrollY; topbar && topbar.classList.toggle("hide", y > 120); document.body.classList.toggle("scrolled", y > 60); if (sheet.classList.contains("open") || y < 160 || performance.now() < navLock) { island.classList.remove("away"); lastY = y; } else if (y - lastY > 60) { island.classList.add("away"); lastY = y; } else if (lastY - y > 8) { island.classList.remove("away"); lastY = y; } }, { passive: true });

  /* ---------- reveals ---------- */
  if (OK) {
    $$(".reveal-lines").forEach(h => { if (h.closest(".hero")) return; G.fromTo($$(".ln>span", h), { y: "105%", filter: "blur(10px)" }, { y: 0, filter: "blur(0px)", duration: 1.4, ease: EASE, stagger: .08, scrollTrigger: { trigger: h, start: "top 85%" } }); });
    $$(".eyebrow").forEach(x => G.fromTo(x, { opacity: 0, y: 16, scale: .9, filter: "blur(8px)" }, { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: 1.1, ease: EASE, scrollTrigger: { trigger: x, start: "top 92%" } }));
    /* blobs drift with scroll */
    G.to(".blobs i:first-child", { yPercent: 80, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 1.5 } });
    G.to(".blobs i:last-child", { yPercent: -70, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 1.5 } });
    /* live cover: liquid on hover */

    /* hero video liquid wobble on load */

    $$(".reveal-words").forEach(p => G.to($$(".wd>span", p), { y: 0, duration: 1.1, ease: EASE, stagger: .012, scrollTrigger: { trigger: p, start: "top 80%" } }));
    $$(".fade").forEach(f => { if (f.closest(".hero")) return; G.to(f, { opacity: 1, y: 0, duration: 1.2, ease: EASE, scrollTrigger: { trigger: f, start: "top 88%" } }); });

    /* hero: frame opens to full bleed as you scroll */

    /* client wall: tiles rise in, counter counts up */

    const cnt0 = $(".cl-count b"); if (cnt0) { const o = { v: 0 }; G.to(o, { v: +cnt0.dataset.count, duration: 1.6, ease: "power2.out", onUpdate: () => cnt0.textContent = Math.round(o.v), scrollTrigger: { trigger: cnt0, start: "top 85%" } }); }
    /* hero (simple): sketch → render wipes in once on load with a liquid edge;
       scrolling floods the frame with the film from below, then the film holds. */
    (() => {
      const st = $(".hx-stage"); if (!st) return;
      const real = $(".hx-real"), film = $(".hx-film"), vid = $(".hx-film video"), rtl = document.documentElement.dir === "rtl";
      const S = { a: 0, f: 0 }; let t0 = performance.now();
      const wave = (prog, vertical, amp) => {
        const tt = (performance.now() - t0) / 1000, pts = [], N = 18, e = prog * (100 + amp * 2) - amp;
        if (prog <= 0) return "inset(0 0 100% 0)"; if (prog >= 1) return "inset(0 0 0 0)";
        if (!vertical) {
          for (let i = 0; i <= N; i++) { const y = i / N * 100, x = e + Math.sin(i * .7 + tt * 2.2) * amp; pts.push(`${rtl ? 100 - x : x}% ${y}%`); }
          return `polygon(${rtl ? "100% 0%," : "0% 0%,"} ${pts.join(",")}, ${rtl ? "100% 100%" : "0% 100%"})`;
        }
        for (let i = 0; i <= N; i++) { const x = i / N * 100, y = 100 - e + Math.sin(i * .6 + tt * 2) * amp; pts.push(`${x}% ${y}%`); }
        return `polygon(0% 100%, ${pts.join(",")}, 100% 100%)`;
      };
      const tick = () => { real.style.clipPath = wave(S.a, false, 4); film.style.clipPath = wave(S.f, true, 5); requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
      /* one idea, no scroll needed: sketch → render (liquid wipe) → the film rises in and plays */
      const portrait = matchMedia("(max-aspect-ratio: 4/5)").matches;
      if (vid && portrait && vid.dataset.posterV) vid.poster = vid.dataset.posterV;
      const snd = $(".hx-sound");
      if (snd && vid) snd.addEventListener("click", () => {
        if (!vid.src) startFilm();
        vid.muted = !vid.muted; if (!vid.muted) { vid.volume = 1; vid.play().catch(() => {}); }
        snd.setAttribute("aria-pressed", String(!vid.muted)); snd.classList.toggle("is-on", !vid.muted);
        const l = vid.muted ? snd.dataset.off : snd.dataset.on; snd.setAttribute("aria-label", l); snd.querySelector("span").textContent = l;
      });
      const startFilm = () => { if (!vid) return; if (!vid.src) vid.src = (portrait && vid.dataset.srcV) || vid.dataset.src;
        vid.addEventListener("playing", () => { snd && snd.classList.add("show"); setTimeout(() => $(".hx").classList.add("film-on"), 700); }, { once: true });
        vid.addEventListener("playing", () => G.to(S, { f: 1, duration: 1.8, ease: "power2.inOut" }), { once: true });
        vid.play().catch(() => {}); };
      window.__hxGo = d => G.to(S, { a: 1, duration: 2.4, ease: "power2.inOut", delay: d + .5, onComplete: () => G.delayedCall(1.4, startFilm) });
      if (window.__hxWant !== undefined) window.__hxGo(window.__hxWant);
      G.fromTo(".hx-stage", { scale: 1.06 }, { scale: 1, duration: 5, ease: "power2.out" });
      /* scrolling away: the picture drifts slower than the page, the words lift and fade */
      G.timeline({ scrollTrigger: { trigger: ".hx", start: "top top", end: "bottom top", scrub: true } })
        .to(".hx-stage", { scale: 1.08, ease: "none" }, 0)
        .to(".hero-copy", { yPercent: -18, opacity: 0, ease: "none" }, 0)
        .to(".hx-cue", { opacity: 0, ease: "none", duration: .3 }, 0);
    })();

    /* story: words light up with scroll */
    const sw = $$(".scrub-words .w2");
    if (sw.length) ST.create({ trigger: ".story", start: "top top", end: "bottom bottom", scrub: true, onUpdate: s => { const n = Math.round(s.progress * 1.15 * sw.length); sw.forEach((w, i) => w.classList.toggle("on", i < n)); } });
    G.fromTo(".story-bg img", { scale: 1.3 }, { scale: 1.05, ease: "none", scrollTrigger: { trigger: ".story", start: "top bottom", end: "bottom top", scrub: true } });

    /* services: one full-bleed stage — each service opens through the brand circle, the words rise in, the rail keeps time */
    (() => {
      const sec = $(".svx"); if (!sec) return;
      const ms = $$(".svx-m", sec), cs = $$(".svx-c", sec), rs = $$(".svx-r", sec), bars = rs.map(r => $("b", r)), ring = $(".svx-ring", sec), N = ms.length;
      const vids = ms.map(m => $("video", m)), ur = $(".ur", sec), urI = ur ? ms.indexOf(ur.closest(".svx-m")) : -1;
      const mob = () => innerWidth < 761, ox = () => mob() ? 50 : (RTL ? 18 : 82), oy = 78;
      const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
      let cur = -1;
      const show = k => {
        if (k === cur) return; const prev = cur; cur = k;
        cs.forEach((c, i) => c.classList.toggle("on", i === k)); rs.forEach((r, i) => r.classList.toggle("on", i === k));
        vids.forEach((v, i) => { if (!v) return; if (Math.abs(i - k) <= 1) { if (!v.src && v.dataset.src) v.src = v.dataset.src; v.preload = "auto"; } i === k ? v.play().catch(() => {}) : v.pause(); });
        const c = cs[k]; G.fromTo($(".svx-t span", c), { yPercent: 110 }, { yPercent: 0, duration: 1, ease: "expo.out", overwrite: true });
        G.fromTo([$("p", c), ...$$("li", c)], { y: 22, opacity: 0, filter: "blur(6px)" }, { y: 0, opacity: 1, filter: "blur(0px)", duration: .8, ease: "expo.out", stagger: .05, delay: .12, overwrite: true });
      };
      const draw = p => {
        const W = innerWidth, H = innerHeight, x = ox(), R = Math.hypot(Math.max(x, 100 - x) / 100 * W, oy / 100 * H) * 1.05;
        let ringOn = 0, ringR = 0;
        for (let i = 1; i < N; i++) {
          const b = i / N, t = sm(b - .09, b + .06, p);
          ms[i].style.clipPath = t >= 1 ? "none" : `circle(${(t * R).toFixed(1)}px at ${x}% ${oy}%)`;
          const inner = ms[i].firstElementChild; if (inner) inner.style.transform = `scale(${(1.16 - .16 * t).toFixed(4)})`;
          if (t > 0 && t < 1) { ringOn = Math.sin(t * Math.PI); ringR = t * R; }
          if (i < N) { const pm = ms[i - 1].firstElementChild; if (pm) pm.style.transform = `scale(${(1 + .08 * t).toFixed(4)})`; }
        }
        ring.style.opacity = ringOn.toFixed(3); ring.style.width = ring.style.height = (ringR * 2).toFixed(1) + "px";
        ring.style.left = x + "%"; ring.style.top = oy + "%";
        if (ur) { const b = urI / N, q = sm(b + .02, b + 1 / N - .06, p); ur.style.setProperty("--p", (q * 100).toFixed(2) + "%"); ur.classList.toggle("done", q > .995 || q < .005); }
        bars.forEach((bb, i) => bb.style.transform = `scaleX(${Math.min(1, Math.max(0, p * N - i)).toFixed(3)})`);
        show(Math.min(N - 1, Math.floor(p * N + .03)));
      };
      draw(0);
      ST.create({ trigger: sec, start: "top top", end: "bottom bottom", onUpdate: s => draw(s.progress), onRefresh: s => draw(s.progress) });
      rs.forEach((r, i) => r.addEventListener("click", () => { const st = sec.offsetTop + (sec.offsetHeight - innerHeight) * ((i + .35) / N);
        lenis ? lenis.scrollTo(st, { duration: 1.4 }) : scrollTo({ top: st, behavior: "smooth" }); }));
    })();
    /* platform: device untilts, callouts float in */
    /* dwell points for every film moment */
    requestAnimationFrame(() => {
      dwellAt({ trigger: ".film", start: "60% top" });
    });
    G.fromTo(".feats-l, .feats", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .9, ease: "expo.out", stagger: .1, scrollTrigger: { trigger: ".xp-foot", start: "top 92%", once: true } });

    /* film: inset frame grows to full screen */
    G.fromTo(".film-clip", { clipPath: innerWidth < 761 ? "inset(14% 20% 14% 20% round 26px)" : "inset(18% 30% 18% 30% round 28px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: ".film", start: "top top", end: "60% top", scrub: true } });

    G.fromTo(".film-copy", { opacity: 0, y: 40 }, { opacity: 1, y: 0, ease: "none", scrollTrigger: { trigger: ".film", start: "30% top", end: "60% top", scrub: true } });

    /* live platform frame lifts in */

    /* footer mark rises */
    addEventListener("load", () => ST.refresh());
  } else {
  }

  /* ---------- autoplay videos only when visible ---------- */
  const vo = new IntersectionObserver(es => es.forEach(en => { const v = en.target; if (v.closest(".ch")) return; if (en.isIntersecting) { v.preload = "auto"; v.play().catch(() => {}); } else v.pause(); }), { threshold: .15 });
  $$("video[data-auto]").forEach(v => { vo.observe(v); v.addEventListener("playing", () => v.parentElement.classList.add("playing")); });
  /* some mobile browsers ignore "loop" on short clips: restart by hand so every film keeps going */
  $$("video[loop]").forEach(v => {
    const again = () => { v.currentTime = 0; const p = v.play(); p && p.catch(() => {}); };
    v.addEventListener("ended", again);
    let last = -1, still = 0;
    v.addEventListener("timeupdate", () => { if (v.duration && v.currentTime > v.duration - .25) again(); });
    setInterval(() => { if (v.paused || !v.duration) return; if (v.currentTime === last) { if (++still > 2) { still = 0; again(); } } else { still = 0; last = v.currentTime; } }, 700);
  });

  /* ---------- client carousels: two rows drifting opposite ways, drag to scrub ---------- */
  $$(".car").forEach(car => {
    const ct = $(".car-track", car), dir = (car.classList.contains("rev") ? -1 : 1) * (RTL ? -1 : 1);
    let x = car.classList.contains("rev") ? -200 : 0, v = 0, drag = false, px = 0, hover = false;
    car.addEventListener("pointerenter", () => hover = true); car.addEventListener("pointerleave", () => hover = false);
    car.addEventListener("pointerdown", ev => { drag = true; px = ev.clientX; car.setPointerCapture(ev.pointerId); });
    car.addEventListener("pointermove", ev => { if (!drag) return; const d = ev.clientX - px; px = ev.clientX; x += d; v = d; });
    const up = () => drag = false; car.addEventListener("pointerup", up); car.addEventListener("pointercancel", up);
    const loop = () => {
      if (!drag) { v += ((hover ? 0 : -.4 * dir) - v) * .05; x += v; }
      const w = $("ul", ct).offsetWidth; if (x < -w) x += w; if (x > 0) x -= w;
      ct.style.transform = `translate3d(${x}px,0,0)`; requestAnimationFrame(loop);
    };
    if (!RM) requestAnimationFrame(loop);
  });

  /* logo wall: liquid stagger reveal */
  $$(".btn").forEach(b => b.addEventListener("pointerenter", ev => { const r = b.getBoundingClientRect(); b.style.setProperty("--bx", (ev.clientX - r.left) + "px"); b.style.setProperty("--by", (ev.clientY - r.top) + "px"); }));
  /* liquid section joins: the previous section's colour drips over the top edge and settles flat as you scroll in */
  if (OK) $$(".story,.clients,.contact,footer.ft").forEach(sec => {
    sec.classList.add("lq");
    G.fromTo(sec, { "--lq": 1 }, { "--lq": 0, ease: "none", scrollTrigger: { trigger: sec, start: "top 100%", end: "top 30%", scrub: .6 } });
  });
  /* headings: masked rise (same timing everywhere) */
  if (OK) $$("h2:not(.reveal-lines), .ch-copy h3").forEach(h => {
    if (h.closest(".hero,.lc-go")) return;
    if (!h.querySelector(".mk")) h.innerHTML = '<span class="mk"><span>' + h.innerHTML + '</span></span>';
    const inner = h.querySelector(".mk>span");
    if (h.closest(".ch")) { G.set(inner, { yPercent: 0 }); return; }
    G.fromTo(inner, { yPercent: 105, rotate: 2 }, { yPercent: 0, rotate: 0, duration: 1.25, ease: "expo.out", scrollTrigger: { trigger: h, start: "top 90%", once: true } });
  });
  /* parallax depth inside media windows */
  if (OK) {
    $$(".film-clip video").forEach(v => G.fromTo(v, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: "none", scrollTrigger: { trigger: ".film", start: "top bottom", end: "bottom top", scrub: true } }));
  }
  /* fluid: media stretches with scroll speed, then settles like liquid */
  if (OK && lenis) {
    const desk = innerWidth > 760;
    const shots = $$(desk ? ".ch-media-x" : ".ch-media, .film-clip");
    const setS = shots.map(el => G.quickTo(el, desk ? "skewX" : "skewY", { duration: .8, ease: "power3.out" }));
    const blobs = $$(".blobs i").map(el => G.quickTo(el, "scaleY", { duration: 1.2, ease: "power3.out" }));
    lenis.on("scroll", e => {
      const v = G.utils.clamp(-1, 1, (e.velocity || 0) / 40);
      setS.forEach(f => f(v * (desk ? -5 : 2.2)));
      blobs.forEach(f => f(1 + Math.abs(v) * .35));
    });
  }
  /* body copy: soft liquid rise */
  if (OK) $$(".lead, .xp-head p, .ch-copy p, .work-top p, .film-copy p, .contact .wrap > p, .feats li").forEach((el, k) => {
    if (el.closest(".hero")) return;
    G.fromTo(el, { y: 26, opacity: 0, filter: "blur(6px)" }, { y: 0, opacity: 1, filter: "blur(0px)", duration: 1.1, delay: el.matches(".feats li") ? (k % 4) * .08 : .12, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 92%", once: true } });
  });
  /* magnetic buttons (desktop) */
  if (OK && matchMedia("(hover:hover)").matches) $$(".btn, .lc-go").forEach(b => {
    const qx = G.quickTo(b, "x", { duration: .6, ease: "elastic.out(1,.45)" }), qy = G.quickTo(b, "y", { duration: .6, ease: "elastic.out(1,.45)" });
    b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * .25); qy((e.clientY - r.top - r.height / 2) * .35); });
    b.addEventListener("pointerleave", () => { qx(0); qy(0); });
  });
  /* liquid: scroll tube + pointer light on glass */
  (() => {
    const root = document.documentElement;
    addEventListener("pointermove", ev => { root.style.setProperty("--gx", ev.clientX + "px"); root.style.setProperty("--gy", ev.clientY + "px"); }, { passive: true });
    const dr = $(".drift"); if (dr && OK) {
      let cur = 0;
      G.ticker.add(() => {
        const max = document.documentElement.scrollHeight - innerHeight, p = max > 0 ? scrollY / max : 0;
        cur += (p - cur) * .04;
        dr.style.transform = `translate3d(${(Math.sin(cur * 6.28) * 18).toFixed(2)}vw, ${(cur * -30 + 10).toFixed(2)}vh, 0) rotate(${(cur * 140).toFixed(1)}deg)`;
        dr.style.setProperty("--sp", (8 + Math.sin(cur * 12.56) * 6).toFixed(1) + "%");
      });
    }
  })();
  /* clients: two kinetic marquee rows; scroll speed pushes them, hover slows */
  (() => {
    const rows = $$(".mrow"); if (!rows.length) return;
    
    const HOV = matchMedia("(hover:hover)").matches;
    rows.forEach(r => { r.x = 0; r.slow = 1; r.tiles = [...r.firstElementChild.children];
      if (HOV) { r.addEventListener("pointerenter", () => r.slow = .2); r.addEventListener("pointerleave", () => r.slow = 1); } });
    G.ticker.add((t, dt) => {
      const step = Math.min(dt, 50) * .05, W = innerWidth, cx = W / 2;
      rows.forEach(r => {
        const tr = r.firstElementChild, w = tr.scrollWidth / 3, dir = +r.dataset.dir * (RTL ? -1 : 1);
        r.x -= dir * step * r.slow;
        if (r.x <= -w) r.x += w; if (r.x > 0) r.x -= w;
        tr.style.transform = `translate3d(${r.x.toFixed(2)}px,0,0)`;
        const base = tr.getBoundingClientRect().left;
        r.tiles.forEach(el => {
          const c = base + el.offsetLeft + el.offsetWidth / 2;
          const d = G.utils.clamp(-1.2, 1.2, (c - cx) / (W * .55));
          if (Math.abs(d) >= 1.2) { el.style.visibility = "hidden"; return; }
          el.style.visibility = "";
          el.style.transform = `perspective(900px) translateZ(${(-Math.abs(d) * 140).toFixed(1)}px) rotateY(${(d * -32).toFixed(2)}deg) scale(${(1 - Math.abs(d) * .12).toFixed(3)})`;
          el.style.opacity = (1 - Math.max(0, Math.abs(d) - .6) * 1.4).toFixed(2);
        });
      });
    });
    if (OK) G.from(".cl-stage .mrow", { opacity: 0, y: 24, duration: 1, ease: "power2.out", stagger: .12, scrollTrigger: { trigger: ".cl-stage", start: "top 85%", once: true } });
  })();
  /* ---------- clients: logos orbit on a flattened ellipse; drag to spin ---------- */
  const orbit = $(".orbit");
  if (orbit) {
    const tiles = $$(".ring-list .tile", orbit), n = tiles.length;
    let a = 0, v = RM ? 0 : .0025, drag = false, px = 0, hover = false;
    orbit.addEventListener("pointerdown", ev => { drag = true; px = ev.clientX; });
    addEventListener("pointermove", ev => { if (!drag) return; const d = ev.clientX - px; px = ev.clientX; a += d * .004; v = d * .0006; });
    addEventListener("pointerup", () => drag = false);
    orbit.addEventListener("pointerenter", () => hover = true); orbit.addEventListener("pointerleave", () => hover = false);
    const place = () => {
      const W = orbit.clientWidth, sm = W < 700, Rx = sm ? W * .36 : Math.min(W * .42, 620), Ry = sm ? 70 : Math.min(orbit.clientHeight * .3, 150);
      tiles.forEach((t, i) => {
        const th = a + i / n * Math.PI * 2, x = Math.cos(th) * Rx, y = Math.sin(th) * Ry, depth = (Math.sin(th) + 1) / 2;
        const sc = sm ? .5 + depth * .7 : .55 + depth * .55;
        t.style.transform = `translate3d(${x}px,${y}px,0) scale(${sc})`;
        t.style.zIndex = Math.round(depth * 100); t.style.opacity = (sm ? Math.max(0, depth * 1.6 - .5) : .35 + depth * .65).toFixed(2);
        t.style.filter = !sm && depth < .35 ? `blur(${((.35 - depth) * 6).toFixed(1)}px)` : "";
      });
    };
    const spin = () => { if (!drag) { v += ((hover ? .0006 : .0025) * (RTL ? -1 : 1) - v) * .03; a += v; } place(); requestAnimationFrame(spin); };
    place(); requestAnimationFrame(spin);
  }

  /* ---------- live platform: load iframe on click ---------- */
  const live = $(".live");
  if (live) {
    const f = $("iframe", live), MOBL = () => innerWidth < 761;
    let ph = null;
    const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
    const enterMax = () => {
      if (live.classList.contains("max")) return;
      const r = live.getBoundingClientRect();
      ph = document.createElement("div"); ph.className = "lv-ph"; ph.style.height = (live._home ? 0 : r.height) + "px"; (live._home ? document.body : live.parentElement).appendChild(ph);
      live.classList.add("max"); document.documentElement.classList.add("lv-lock"); lenis && lenis.stop();
      G.fromTo(live, { top: r.top, left: r.left, width: r.width, height: r.height, borderRadius: 22 },
        { top: 0, left: 0, width: innerWidth, height: innerHeight, borderRadius: 0, duration: .9, ease: "expo.inOut", clearProps: "top,left,width,height,borderRadius" });
      const rq = live.requestFullscreen || live.webkitRequestFullscreen; if (rq && !MOBL()) rq.call(live).catch?.(() => {});
    };
    let closing = false;
    const exitMax = () => {
      if (!live.classList.contains("max") || closing) return; closing = true;
      if (fsEl()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      const r = MOBL() ? { top: innerHeight, left: 0, width: innerWidth, height: innerHeight * .6 } : ph.getBoundingClientRect();
      G.to(live, { top: r.top, left: r.left, width: r.width, height: r.height, borderRadius: 22, duration: .8, ease: "expo.inOut", onComplete: () => {
        live.classList.remove("max"); G.set(live, { clearProps: "all" }); ph.remove(); ph = null;
        if (live._home) { live._home.insertBefore(live, live._next); live._home = null; f.removeAttribute("src"); live.classList.remove("on"); }
        document.documentElement.classList.remove("lv-lock"); lenis && lenis.start(); closing = false; } });
    };
    $(".live-cover", live).addEventListener("click", () => {
      if (MOBL() && !f.src && live.parentElement !== document.body) { live._home = live.parentElement; live._next = live.nextSibling; document.body.appendChild(live); }
      if (!f.src) { f.src = f.dataset.src; live.classList.add("loading"); f.addEventListener("load", () => live.classList.remove("loading"), { once: true }); }
      live.classList.add("on");
      if (MOBL()) enterMax();
    });
    const lo = $(".live-open");
    if (lo) lo.addEventListener("click", ev => { if (!MOBL()) return; ev.preventDefault(); $(".live-cover", live).click(); });
    $(".lv-max", live).addEventListener("click", () => live.classList.contains("max") ? exitMax() : enterMax());
    $(".lv-x", live).addEventListener("click", exitMax);
    addEventListener("keydown", e => { if (e.key === "Escape") exitMax(); });
    document.addEventListener("fullscreenchange", () => { if (!fsEl() && live.classList.contains("max")) exitMax(); });
  }
  if (live && lenis) live.addEventListener("pointerleave", () => lenis.start());

  /* ---------- dialogs ---------- */
  const lb = $("#lb"), rd = $("#reel-dlg");
  const wire = (d, close) => { $("button", d).addEventListener("click", close); d.addEventListener("click", ev => { if (ev.target === d) close(); }); d.addEventListener("close", () => { close(); lenis && lenis.start(); }); };
  if (lb && lb.showModal) {
    const links = $$("[data-lb]"), li = $("img", lb), cap = $(".lb-cap", lb), num = $(".lb-n", lb); let at = 0;
    const show = (k, dir = 0) => { at = (k + links.length) % links.length; const a = links[at];
      li.src = a.getAttribute("href"); li.alt = $("img", a).alt; cap.textContent = li.alt; num.textContent = String(at + 1).padStart(2, "0") + " / " + String(links.length).padStart(2, "0");
      if (dir) G.fromTo(li, { x: dir * 60 * (RTL ? -1 : 1), opacity: 0 }, { x: 0, opacity: 1, duration: .5, ease: "expo.out" }); };
    links.forEach((a, k) => a.addEventListener("click", ev => { ev.preventDefault(); show(k); lb.showModal(); lenis && lenis.stop(); }));
    let sx = 0, sy = 0;
    lb.addEventListener("touchstart", e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    lb.addEventListener("touchend", e => { const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { const fwd = (dx < 0) !== RTL; show(at + (fwd ? 1 : -1), fwd ? 1 : -1); }
      else if (dy > 90) lb.close(); }, { passive: true });
    addEventListener("keydown", e => { if (!lb.open) return; if (e.key === "ArrowRight") show(at + (RTL ? -1 : 1), 1); if (e.key === "ArrowLeft") show(at + (RTL ? 1 : -1), -1); });
    wire(lb, () => lb.open && lb.close()); }
  /* interlude: a calm pause between services and the work */
  if (OK) { const il = $(".interlude"); if (il) G.timeline({ scrollTrigger: { trigger: il, start: "top 75%", end: "center 45%", scrub: .6 } })
    .fromTo(".interlude .eyebrow, .il-t", { y: 30, opacity: 0, filter: "blur(8px)" }, { y: 0, opacity: 1, filter: "blur(0px)", stagger: .1 }, .15)
    .fromTo(".il-line", { scaleY: 0 }, { scaleY: 1, ease: "none" }, .3); }
  /* platform: 3D laptop — the lid opens as it scrolls in, the screen plays the platform film */
  (() => {
    const lap = $(".laptop"); if (!lap) return;
    const lid = $(".lid", lap), cover = $(".live-cover"), v = $(".lc-vid");
    const playV = () => { if (!v) return; v.preload = "auto"; v.play().catch(() => {}); cover && cover.classList.add("open"); };
    if (OK) {
      G.fromTo(lap, { rotationX: 18, y: 40, scale: .94 }, { rotationX: 0, y: 0, scale: 1, ease: "none", scrollTrigger: { trigger: lap, start: "top 98%", end: "top 45%", scrub: .6 } });
      G.fromTo(lid, { rotationX: -100 }, { rotationX: 0, ease: "power1.out", scrollTrigger: { trigger: lap, start: "top 98%", end: "top 50%", scrub: .6, onLeave: playV, onEnterBack: playV } });
      ST.create({ trigger: lap, start: "top 60%", onEnter: playV });
    } else playV();
  })();
  /* WhatsApp button steps aside while the form is on screen */
  (() => { const w = $(".wa"), f = $(".contact form") || $(".contact"); if (!w || !f) return;
    new IntersectionObserver(es => es.forEach(en => w.classList.toggle("tuck", en.isIntersecting)), { threshold: .05 }).observe(f); })();
  /* renders: scroll drives a carousel — neighbours wait small at the sides, the one in the middle grows to its full shape */
  (() => {
    const sec = $(".cf2"), pin = $(".cf-pin"), its = $$(".cf-it"), N = its.length; if (!sec || !N) return;
    const nb = $(".cf-n b"), ct = $(".cf-t"), cm = $(".cf-m"), bar = $(".cf-bar i"), stage = $(".cf-stage"), dir = RTL ? -1 : 1;
    let geo = [], W = 0, H = 0, SH = 0, last = -1;
    const layout = () => {
      const mob = innerWidth < 761, r = stage.getBoundingClientRect();
      W = innerWidth * (mob ? .9 : .66); H = r.height * .92; SH = r.height * (mob ? .26 : .3);
      geo = its.map(it => { const q = +it.dataset.r || 1.6; let fw = W, fh = W / q; if (fh > H) { fh = H; fw = H * q; }
        it.style.width = fw + "px"; it.style.height = fh + "px"; it.style.marginLeft = -fw / 2 + "px"; it.style.marginTop = -fh / 2 + "px";
        return { fw, fh, s: SH / fh }; });
    };
    const S = { p: 0 };
    const draw = () => {
      const p = S.p;
      its.forEach((it, i) => {
        const d = i - p, a = Math.abs(d), g = geo[i], c = Math.min(a, 1);
        if (a > 4) { it.style.visibility = "hidden"; return; } it.style.visibility = "";
        const s = 1 + (g.s - 1) * (c * c * (3 - 2 * c));
        const step = SH * 1.55 + 14, xx = Math.sign(d) * (c * (W / 2 + 18 + step / 2) + Math.max(a - 1, 0) * step);
        it.style.transform = `translate3d(${(dir * xx).toFixed(2)}px,0,0) scale(${s.toFixed(4)})`;
        it.style.setProperty("--dim", (Math.min(a, 1) * .45).toFixed(3));
        it.style.opacity = (1 - Math.max(a - 1, 0) * .28).toFixed(3);
        it.style.zIndex = 50 - Math.round(a * 10);
        it.classList.toggle("on", a < .5);
      });
      const k = Math.round(p);
      if (k !== last) { last = k; const it = its[k]; nb.textContent = String(k + 1).padStart(2, "0"); ct.textContent = it.dataset.t; cm.textContent = it.dataset.m;
        OK && G.fromTo([ct, cm], { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .5, ease: "power2.out", stagger: .05, overwrite: true }); }
      bar.style.transform = `scaleX(${(p + 1) / N})`;
    };
    layout(); draw();
    addEventListener("resize", () => { layout(); draw(); });
    new IntersectionObserver((es, o) => es.forEach(en => { if (en.isIntersecting) { its.forEach(it => { const im = $("img", it); im.loading = "eager"; im.decode && im.decode().catch(() => {}); }); o.disconnect(); } }), { rootMargin: "150% 0px" }).observe(sec);
    const tw = OK && G.to(S, { p: N - 1, ease: "none", onUpdate: draw, scrollTrigger: { trigger: sec, start: "top top", end: () => "+=" + (N - 1) * innerHeight * .42, pin: pin, scrub: .9, anticipatePin: 1, invalidateOnRefresh: true,
      onRefresh: () => { layout(); draw(); },
      snap: { snapTo: 1 / (N - 1), duration: { min: .45, max: .9 }, delay: .08, ease: "sine.inOut" } } });
    /* hands-free: while the gallery holds the screen and the visitor is still, it glides to the next render on its own */
    if (tw) {
      const cst = tw.scrollTrigger; let idle = performance.now(), auto = false;
      const touch = () => { if (!auto) idle = performance.now(); };
      ["wheel", "touchstart", "touchmove", "keydown", "pointerdown"].forEach(ev => addEventListener(ev, touch, { passive: true }));
      setInterval(() => {
        const sy = scrollY; if (sy < cst.start - 6 || sy > cst.end - 6 || document.hidden || performance.now() - idle < 3200) return;
        const k = Math.round(S.p); if (k >= N - 1) return;
        const y = cst.start + (cst.end - cst.start) * (k + 1) / (N - 1);
        auto = true; idle = performance.now();
        const done = () => { auto = false; idle = performance.now(); };
        if (lenis) lenis.scrollTo(y, { duration: 1.8, easing: t => -(Math.cos(Math.PI * t) - 1) / 2, onComplete: done });
        else { scrollTo({ top: y, behavior: "smooth" }); setTimeout(done, 1200); }
      }, 400);
    }
    /* this pin was created after the triggers below it: re-order so their positions include its length */
    ST.sort(); ST.refresh();
  })();
  if (rd && rd.showModal) { const v = $("video", rd); $$("[data-reel]").forEach(a => a.addEventListener("click", ev => { ev.preventDefault(); v.src = a.getAttribute("href"); rd.showModal(); lenis && lenis.stop(); v.play().catch(() => {}); })); wire(rd, () => { v.pause(); rd.open && rd.close(); }); }

  /* ---------- enquiry form → WhatsApp / email ---------- */
  const form = $("#enquiry");
  if (form) {
    const err = $(".err", form), clean = s => String(s || "").replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, 600);
    const compose = () => {
      const d = Object.fromEntries(new FormData(form));
      if (!clean(d.name) || !/^[+0-9\s()-]{7,20}$/.test(clean(d.phone))) { err.textContent = AR ? "الرجاء إدخال الاسم ورقم الجوال." : "Please add your name and a valid mobile number."; return null; }
      err.textContent = "";
      const k = AR ? ["الاسم","الشركة","المسمى","الجوال","البريد","مهتم بـ","المشروع"] : ["Name","Company","Role","Mobile","Email","Interested in","Project"];
      const vals = [d.name, d.company, d.role, d.phone, d.email, d.service, d.message].map(clean);
      return (AR ? "مرحباً يوفي،\n" : "Hello YOVI,\n") + k.map((x, i) => vals[i] ? x + ": " + vals[i] : "").filter(Boolean).join("\n");
    };
    form.addEventListener("submit", ev => { ev.preventDefault(); const t = compose(); if (t) location.href = "https://wa.me/966565654408?text=" + encodeURIComponent(t); });
    /* email: delivered straight to the YOVI inbox (FormSubmit relay, no mail app needed) */
    const m = $("#send-mail");
    if (m) m.addEventListener("click", async () => {
      const t = compose(); if (!t) return;
      const d = Object.fromEntries(new FormData(form)), lbl = m.querySelector("span") || m, old = lbl.textContent;
      if (d._honey) return;
      m.disabled = true; lbl.textContent = AR ? "جارٍ الإرسال…" : "Sending…";
      try {
        const ac = new AbortController(), to = setTimeout(() => ac.abort(), 8000);
        const r = await fetch("https://formsubmit.co/ajax/hello@yovistudios.com", { signal: ac.signal, method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ _subject: (AR ? "استفسار من الموقع — " : "Website enquiry — ") + clean(d.name), _template: "table", _captcha: "false",
            name: clean(d.name), company: clean(d.company), role: clean(d.role), mobile: clean(d.phone), email: clean(d.email), interested_in: clean(d.service), message: clean(d.message), page: location.href }) });
        clearTimeout(to);
        const res = await r.json().catch(() => ({}));
        if (!r.ok || String(res.success) !== "true") { console.warn("FormSubmit:", res.message || r.status); throw 0; }
        form.reset(); err.style.color = "var(--mint)"; err.textContent = AR ? "تم الإرسال. سنعود إليك خلال يوم عمل." : "Sent. We'll get back to you within one working day.";
      } catch (e) {
        err.style.color = ""; err.textContent = AR ? "تعذّر الإرسال. جرّب واتساب أو راسلنا على hello@yovistudios.com" : "Couldn't send. Try WhatsApp or email hello@yovistudios.com";
      }
      m.disabled = false; lbl.textContent = old;
    });
  }
  const yr = $("#year"); if (yr) yr.textContent = new Date().getFullYear();
})();
