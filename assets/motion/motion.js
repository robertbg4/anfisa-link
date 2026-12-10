/* Variant B – "Play": bold, tactile motion for anfisa.link.
   Progressive enhancement; off under prefers-reduced-motion. */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  root.classList.add("m-on");

  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var q = function (s, c) { return (c || document).querySelector(s); };
  var qa = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- page transition: lime wipe ----------
     One sequence: cover rises on the old page -> navigate -> the new page
     paints already covered (html.m-cover, set by the inline <head> script
     from a sessionStorage flag) -> cover drops away once fonts are ready. */
  var wipe = document.createElement("div");
  wipe.className = "m-wipe";
  document.body.appendChild(wipe);
  var leaving = false, revealed = false, waiting = [];
  function onReveal(fn) { if (revealed) fn(); else waiting.push(fn); }
  function hideWipe() { gsap.killTweensOf(wipe); gsap.set(wipe, { scaleY: 0 }); }
  function reveal(animate) {
    if (revealed) return;
    revealed = true;
    root.classList.remove("m-cover");
    if (animate) gsap.to(wipe, { scaleY: 0, duration: 0.75, ease: "expo.inOut" });
    else hideWipe();
    var w = waiting; waiting = [];
    w.forEach(function (fn) { fn(); });
  }
  if (root.classList.contains("m-cover")) {
    /* hand the cover over from the CSS layer to the real element in the same task: no gap */
    gsap.set(wipe, { scaleY: 1, transformOrigin: "50% 0%" });
    root.classList.remove("m-cover");
    var fontsReady = (document.fonts && document.fonts.ready) || Promise.resolve();
    Promise.race([fontsReady, new Promise(function (r) { setTimeout(r, 700); })]).then(function () {
      requestAnimationFrame(function () { requestAnimationFrame(function () { reveal(true); }); });
    });
    setTimeout(function () { reveal(true); }, 1200);
    /* frames throttled (hidden tab): never leave the cover on screen */
    setTimeout(function () { if (!leaving) hideWipe(); }, 2600);
  } else {
    reveal(false);
  }
  window.addEventListener("pageshow", function (e) {
    if (!e.persisted) return;
    leaving = false;
    try { sessionStorage.removeItem("m-wipe"); } catch (_) {}
    root.classList.remove("m-cover");
    hideWipe();
  });
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
    var url;
    try { url = new URL(a.getAttribute("href"), location.href); } catch (_) { return; }
    if (url.origin !== location.origin || !/(\.html|\/)$/.test(url.pathname)) return;
    if (url.hash && url.pathname === location.pathname) return; /* in-page anchor */
    e.preventDefault();
    if (leaving) return; /* double click: one wipe, one navigation */
    leaving = true;
    try { sessionStorage.setItem("m-wipe", String(Date.now())); } catch (_) {}
    var cur = gsap.getProperty(wipe, "scaleY");
    gsap.killTweensOf(wipe);
    /* navigate only after a fully covered frame is on screen: the browser holds that frame until the next page paints */
    var covered = function () { requestAnimationFrame(function () { requestAnimationFrame(go); }); };
    if (cur > 0.001) gsap.to(wipe, { scaleY: 1, duration: 0.4, ease: "power3.in", onComplete: covered });
    else gsap.fromTo(wipe, { scaleY: 0, transformOrigin: "50% 100%" }, { scaleY: 1, duration: 0.55, ease: "power3.in", onComplete: covered });
    function go() { if (!go.done) { go.done = 1; location.href = url.href; } }
    setTimeout(function () { if (!go.done) { gsap.set(wipe, { scaleY: 1 }); go(); } }, 900);
  });

  /* magnetic helper: element leans toward the cursor while hovered */
  function magnet(el, strength) {
    if (!fine) return;
    var xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3.out" });
    var yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3.out" });
    el.addEventListener("mousemove", function (e) {
      var r = el.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * strength);
      yTo((e.clientY - r.top - r.height / 2) * strength);
      el.style.setProperty("--x", (e.clientX - r.left) + "px");
      el.style.setProperty("--y", (e.clientY - r.top) + "px");
    });
    el.addEventListener("mouseenter", function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty("--x", (e.clientX - r.left) + "px");
      el.style.setProperty("--y", (e.clientY - r.top) + "px");
    });
    el.addEventListener("mouseleave", function () {
      gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.35)", overwrite: true });
    });
  }

  if (q(".hero")) home(); else casePage();

  /* ================= HOME ================= */
  function home() {
    /* letters */
    qa(".name .line-1, .name .line-2").forEach(function (l) {
      l.innerHTML = l.textContent.split("").map(function (c) { return '<span class="m-ch">' + c + "</span>"; }).join("");
    });
    var chars = qa(".m-ch");
    var badges = qa(".badge");
    var photo = q(".hero__photo");

    var tl = gsap.timeline({ paused: true });
    onReveal(function () { tl.play(); });
    tl.from(chars, { yPercent: -130, rotation: function () { return gsap.utils.random(-25, 25); }, opacity: 0, duration: 1.1, ease: "back.out(2.2)", stagger: { each: 0.035, from: "random" } }, 0.2)
      /* uniform entrance only: no 3D swing, so the photo never looks stretched */
      .from(photo, { y: 40, scale: 0.94, opacity: 0, transformOrigin: "50% 100%", duration: 1.2, ease: "expo.out" }, 0.1)
      .from(".topbar", { opacity: 0, y: -12, duration: 0.8 }, 0.9);

    /* letters rise toward the cursor */
    if (fine) {
      var lifts = chars.map(function (c) {
        return { el: c, y: gsap.quickTo(c, "y", { duration: 0.5, ease: "power3.out" }), s: gsap.quickTo(c, "scaleY", { duration: 0.5, ease: "power3.out" }) };
      });
      var heroEl = q("#screen-1");
      heroEl.addEventListener("mousemove", function (e) {
        lifts.forEach(function (o) {
          var r = o.el.getBoundingClientRect();
          var d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
          var k = Math.max(0, 1 - d / 220);
          o.y(-k * 22); o.s(1 + k * 0.12);
        });
      });
      heroEl.addEventListener("mouseleave", function () { lifts.forEach(function (o) { o.y(0); o.s(1); }); });
    }

    /* badges: spring physics, magnetic, draggable */
    badges.forEach(function (el) { el.style.scale = "0"; }); /* hidden until they pop in */
    var B = badges.map(function (el, i) {
      return { el: el, x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, r: 0, s: 0, drag: false, ox: 0, oy: 0, lx: 0, ly: 0 };
    });
    B.forEach(function (b, i) {
      onReveal(function () { gsap.to(b, { s: 1, duration: 0.9, ease: "back.out(2.6)", delay: 0.9 + i * 0.14 }); });
      b.el.addEventListener("pointerdown", function (e) {
        b.drag = true; b.el.classList.add("is-drag");
        b.ox = e.clientX - b.x; b.oy = e.clientY - b.y; b.lx = e.clientX; b.ly = e.clientY;
        b.el.setPointerCapture(e.pointerId);
        gsap.to(b, { s: 1.12, duration: 0.3, ease: "power2.out" });
      });
      b.el.addEventListener("pointermove", function (e) {
        if (!b.drag) return;
        b.vx = e.clientX - b.lx; b.vy = e.clientY - b.ly; b.lx = e.clientX; b.ly = e.clientY;
        b.x = e.clientX - b.ox; b.y = e.clientY - b.oy;
      });
      var up = function () {
        if (!b.drag) return;
        b.drag = false; b.el.classList.remove("is-drag");
        gsap.to(b, { s: 1, duration: 0.6, ease: "elastic.out(1, 0.4)" });
      };
      b.el.addEventListener("pointerup", up);
      b.el.addEventListener("pointercancel", up);
    });
    root.classList.remove("m-pre"); /* start states are set by now, in this same task: no flash before the intro */
    var mx = -9999, my = -9999;
    if (fine) {
      window.addEventListener("mousemove", function (e) { mx = e.clientX; my = e.clientY; }, { passive: true });
    }
    var running = false;
    function frame() {
      if (!running) return;
      var rects = B.map(function (b) { return b.el.getBoundingClientRect(); });
      B.forEach(function (b, i) {
        if (!b.drag) {
          /* magnetic target */
          var r = rects[i];
          var cx = r.left + r.width / 2 - b.x, cy = r.top + r.height / 2 - b.y;
          var dx = mx - cx, dy = my - cy, d = Math.hypot(dx, dy);
          var pull = d < 170 ? (1 - d / 170) * 0.45 : 0;
          b.tx = dx * pull; b.ty = dy * pull;
          b.vx = (b.vx + (b.tx - b.x) * 0.09) * 0.8;
          b.vy = (b.vy + (b.ty - b.y) * 0.09) * 0.8;
          b.x += b.vx; b.y += b.vy;
        }
        b.r += ((gsap.utils.clamp(-30, 30, b.vx * 1.4)) - b.r) * 0.2;
        b.el.style.translate = b.x.toFixed(2) + "px " + b.y.toFixed(2) + "px";
        b.el.style.rotate = b.r.toFixed(2) + "deg";
        b.el.style.scale = b.s.toFixed(3);
      });
      requestAnimationFrame(frame);
    }
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && !running) { running = true; requestAnimationFrame(frame); }
        else if (!e.isIntersecting) running = false;
      });
    }).observe(q("#screen-1"));

    /* photo: 3D tilt + glare */
    if (fine && photo) {
      var glare = document.createElement("div");
      glare.className = "m-glare";
      glare.innerHTML = "<i></i>";
      photo.appendChild(glare);
      var gi = glare.firstChild;
      var rx = gsap.quickTo(photo, "rotationX", { duration: 0.8, ease: "power3.out" });
      var ry = gsap.quickTo(photo, "rotationY", { duration: 0.8, ease: "power3.out" });
      var gx = gsap.quickTo(gi, "x", { duration: 0.6, ease: "power3.out" });
      var gy = gsap.quickTo(gi, "y", { duration: 0.6, ease: "power3.out" });
      gsap.set(photo, { transformPerspective: 1000, transformOrigin: "60% 60%" });
      q("#screen-1").addEventListener("mousemove", function (e) {
        var nx = e.clientX / window.innerWidth - 0.5, ny = e.clientY / window.innerHeight - 0.5;
        ry(nx * 16); rx(-ny * 12);
        var r = photo.getBoundingClientRect();
        gx(e.clientX - r.left - gi.offsetWidth / 2); gy(e.clientY - r.top - gi.offsetHeight / 2);
      });
      q("#screen-1").addEventListener("mouseleave", function () { rx(0); ry(0); });
    }

    /* screen 2: pills fly in, then become magnetic */
    var cats = qa(".cat");
    gsap.set(cats, { opacity: 0, scale: 0.5, rotation: function () { return gsap.utils.random(-14, 14); } });
    gsap.set(".pill-tg-lg", { opacity: 0, y: 40 });
    ScrollTrigger.create({
      trigger: "#screen-2", start: "top 92%", once: true,
      onEnter: function () {
        gsap.to(cats, { opacity: 1, scale: 1, rotation: 0, duration: 1, ease: "back.out(1.9)", stagger: 0.08 });
        gsap.to(".pill-tg-lg", { opacity: 1, y: 0, duration: 1, ease: "expo.out", delay: 0.5 });
      }
    });
    cats.forEach(function (c) { magnet(c, 0.25); });
    var tg = q(".pill-tg-lg"); if (tg) magnet(tg, 0.35);
  }

  /* ================= CASE PAGES ================= */
  function casePage() {
    var bar = document.createElement("div");
    bar.className = "m-progress";
    document.body.appendChild(bar);
    gsap.to(bar, { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } });

    var label = q(".page-label");
    if (label) gsap.fromTo(label, { scale: window.innerWidth < 700 ? 1.6 : 2.6 }, { scale: 1, ease: "none", scrollTrigger: { start: 0, end: 420, scrub: 0.6 } });

    var heads = qa(".case-heading, .subhead");
    gsap.set(heads, { opacity: 0, x: -80, skewX: 10 });
    ScrollTrigger.batch(heads, { start: "top 88%", once: true, onEnter: function (b) { gsap.to(b, { opacity: 1, x: 0, skewX: 0, duration: 1.1, ease: "expo.out" }); } });

    var texts = qa(".case-text, .meta > div, .block, .quote p, .stack > *, .footer-cta");
    gsap.set(texts, { opacity: 0, y: 50 });
    ScrollTrigger.batch(texts, { start: "top 90%", once: true, onEnter: function (b) { gsap.to(b, { opacity: 1, y: 0, duration: 1, ease: "expo.out", stagger: 0.08 }); } });
    /* bottom of the page: whatever sits below the trigger line on short screens still appears */
    ScrollTrigger.create({
      start: function () { return ScrollTrigger.maxScroll(window) - 4; }, end: "max",
      onEnter: function () {
        var rest = heads.concat(texts).filter(function (el) { return gsap.getProperty(el, "opacity") < 1 && !gsap.isTweening(el); });
        if (rest.length) gsap.to(rest, { opacity: 1, x: 0, y: 0, skewX: 0, duration: 1, ease: "expo.out", stagger: 0.06 });
      }
    });
    var tg = q(".footer-cta .pill-tg"); if (tg) magnet(tg, 0.35);

    var mm = gsap.matchMedia();
    mm.add({ desk: "(min-width: 1024px) and (hover: hover) and (pointer: fine)", small: "(max-width: 1023px), (hover: none)" }, function (ctx) {
      var desk = ctx.conditions.desk;
      var undo = [];
      if (desk) { undo.push(horizontal(), phones()); }

      qa(".card, .card--plain").forEach(function (c) {
        if (c.closest(".m-htrack") || c.closest(".m-phones")) return;
        var img = q("img", c);
        if (desk) {
          gsap.fromTo(c, { opacity: 0, scale: 0.84, rotationX: 16, transformPerspective: 1200, transformOrigin: "50% 100%" },
            { opacity: 1, scale: 1, rotationX: 0, ease: "power2.out", scrollTrigger: { trigger: c, start: "top 98%", end: "top 62%", scrub: 0.6 } });
          if (img) gsap.fromTo(img, { scale: 1.3 }, { scale: 1, ease: "power2.out", scrollTrigger: { trigger: c, start: "top 98%", end: "top 50%", scrub: 0.6 } });
        } else {
          gsap.from(c, { opacity: 0, scale: 0.92, y: 30, duration: 0.9, ease: "expo.out", scrollTrigger: { trigger: c, start: "top 92%", once: true } });
        }
      });
      return function () { undo.forEach(function (f) { if (f) f(); }); };
    });

    /* branding: concerts become a pinned horizontal strip */
    function horizontal() {
      var first = q('.grid img[src*="mirova-stage"]');
      if (!first) return;
      var g1 = first.closest(".grid");
      var g2 = g1.nextElementSibling && g1.nextElementSibling.classList.contains("grid") ? g1.nextElementSibling : null;
      var wrap = document.createElement("div"); wrap.className = "m-hwrap";
      var track = document.createElement("div"); track.className = "m-htrack";
      wrap.appendChild(track);
      g1.parentNode.insertBefore(wrap, g1);
      var moved = [];
      [g1, g2].forEach(function (g) { if (!g) return; qa(".card", g).forEach(function (c) { moved.push([c, g]); track.appendChild(c); }); g.style.display = "none"; });
      var dist = function () { return Math.max(0, track.scrollWidth - wrap.clientWidth + 120); };
      gsap.to(track, {
        x: function () { return -dist(); }, ease: "none",
        scrollTrigger: { trigger: wrap, start: "center center", end: function () { return "+=" + dist(); }, pin: true, scrub: 0.8, invalidateOnRefresh: true }
      });
      qa(".card", track).forEach(function (c, i) {
        gsap.from(c, { opacity: 0, x: 200, duration: 1.1, ease: "expo.out", delay: i * 0.08, scrollTrigger: { trigger: wrap, start: "top 80%", once: true } });
      });
      return function () {
        moved.forEach(function (m) { m[1].appendChild(m[0]); });
        [g1, g2].forEach(function (g) { if (g) g.style.display = ""; });
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      };
    }

    /* UI/UX: long promo landings scroll inside their frames while pinned */
    function phones() {
      var first = q('.grid img[src*="jj-promo"]');
      if (!first) return;
      var g = first.closest(".grid");
      g.classList.add("m-phones");
      var cards = qa(".card", g);
      var tl = gsap.timeline({ scrollTrigger: { trigger: g, start: "center center", end: "+=1600", pin: true, scrub: 0.8, invalidateOnRefresh: true } });
      cards.forEach(function (c, i) {
        var img = q("img", c);
        tl.to(img, { y: function () { return -(img.offsetHeight - c.clientHeight); }, ease: "power1.inOut", duration: 1 }, i * 0.12);
      });
      gsap.from(cards, { opacity: 0, y: 80, duration: 1, ease: "expo.out", stagger: 0.1, scrollTrigger: { trigger: g, start: "top 85%", once: true } });
      return function () { g.classList.remove("m-phones"); };
    }

    window.addEventListener("load", function () { ScrollTrigger.refresh(); });
  }
})();
