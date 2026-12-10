/* Lightbox for case-page images: click / Enter opens a large view.
   Close: click, Esc, swipe down. Next/prev: arrows, keys, swipe (within one case).
   The largest file is loaded only when a picture is opened. */
(function () {
  if (document.querySelector(".hero")) return; /* home page: no content images */
  var imgs = Array.prototype.slice.call(document.querySelectorAll("main .card img, main .card--plain img"));
  if (!imgs.length) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* a "section" is one case: images between two case headings / dividers */
  var marks = Array.prototype.slice.call(document.querySelectorAll("main .case-heading, main .section-divider"));
  function groupOf(img) {
    var g = 0;
    marks.forEach(function (m) { if (m.compareDocumentPosition(img) & Node.DOCUMENT_POSITION_FOLLOWING) g++; });
    return g;
  }
  imgs.forEach(function (img) {
    img.classList.add("lb-zoomable");
    img.setAttribute("tabindex", "0");
    img.setAttribute("role", "button");
    img._lbGroup = groupOf(img);
  });

  var en = function () { return document.documentElement.lang === "en"; };
  var box, view, cap, count, btnClose, btnPrev, btnNext, list = [], idx = 0, opener = null, open = false;

  function build() {
    box = document.createElement("div");
    box.className = "lb";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.innerHTML =
      '<div class="lb__stage"><img class="lb__img" alt=""></div>' +
      '<button type="button" class="lb__btn lb__close" aria-label="">×</button>' +
      '<button type="button" class="lb__btn lb__prev" aria-label="">←</button>' +
      '<button type="button" class="lb__btn lb__next" aria-label="">→</button>' +
      '<div class="lb__bar"><span class="lb__cap"></span><span class="lb__count"></span></div>';
    document.body.appendChild(box);
    view = box.querySelector(".lb__img");
    cap = box.querySelector(".lb__cap");
    count = box.querySelector(".lb__count");
    btnClose = box.querySelector(".lb__close");
    btnPrev = box.querySelector(".lb__prev");
    btnNext = box.querySelector(".lb__next");
    btnClose.addEventListener("click", function (e) { e.stopPropagation(); close(); });
    btnPrev.addEventListener("click", function (e) { e.stopPropagation(); go(-1); });
    btnNext.addEventListener("click", function (e) { e.stopPropagation(); go(1); });
    box.addEventListener("click", function () { if (!swiped) close(); });
    box.addEventListener("wheel", function (e) { if (!box.classList.contains("is-tall")) e.preventDefault(); }, { passive: false });
    touch();
  }

  function fullSrc(img) {
    var cur = img.currentSrc || img.src;
    return (/\.avif($|\?)/.test(cur) ? img.getAttribute("data-full-avif") : img.getAttribute("data-full")) || cur;
  }

  /* quality steps: the copy already on the page -> the largest compressed file -> the original PNG.
     Each step is swapped in only after it has fully decoded (same box, no jump); closing or
     moving to another picture cancels the pending downloads. */
  var token = 0, pending = [];
  function cancel() {
    token++;
    pending.forEach(function (im) { im.onload = im.onerror = null; im.src = ""; });
    pending = [];
  }
  function upgrade(srcs, t) {
    if (!srcs.length || t !== token) return;
    var url = srcs.shift();
    if (url === view.currentSrc || url === view.src) { upgrade(srcs, t); return; }
    var im = new Image();
    im.decoding = "async";
    pending.push(im);
    var done = function (ok) {
      pending = pending.filter(function (x) { return x !== im; });
      if (t !== token || !open) return;
      if (ok) view.src = url;
      upgrade(srcs, t);
    };
    im.onload = function () {
      (im.decode ? im.decode() : Promise.resolve()).then(function () { done(true); }, function () { done(true); });
    };
    im.onerror = function () { done(false); };
    im.src = url;
  }

  function show(i) {
    cancel();
    idx = (i + list.length) % list.length;
    var img = list[idx];
    var abs = function (u) { return u ? new URL(u, location.href).href : ""; };
    var full = abs(fullSrc(img)), orig = abs(img.getAttribute("data-orig") || img.getAttribute("src"));
    view.src = img.currentSrc || full; /* the copy on the page is already loaded: instant */
    view.alt = img.alt || "";
    upgrade([full, orig].filter(Boolean), token);
    cap.textContent = img.alt || "";
    count.textContent = list.length > 1 ? (idx + 1) + " / " + list.length : "";
    btnPrev.hidden = btnNext.hidden = list.length < 2;
    view.style.transform = "";
    fit();
  }

  /* as large as the screen allows, but at most 1.6x the file's own pixels (no mush) */
  function fit() {
    var img = list[idx];
    if (!img) return;
    var nw = +img.getAttribute("width") || img.naturalWidth, nh = +img.getAttribute("height") || img.naturalHeight;
    if (!nw || !nh) { view.style.width = ""; return; }
    var st = box.querySelector(".lb__stage"), cs = getComputedStyle(st);
    var aw = st.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    var ah = st.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    /* very tall screenshots: fit the width and scroll inside the viewer */
    var tall = nh / nw > 2 * ah / aw;
    box.classList.toggle("is-tall", tall);
    var k = tall ? Math.min(aw / nw, 1.6) : Math.min(aw / nw, ah / nh, 1.6);
    view.style.width = Math.round(nw * k) + "px";
    if (tall) box.querySelector(".lb__stage").scrollTop = 0;
  }
  window.addEventListener("resize", function () { if (open) fit(); });

  function openAt(img) {
    if (!box) build();
    var g = img._lbGroup;
    list = imgs.filter(function (x) { return x._lbGroup === g && x.offsetParent !== null; });
    if (list.indexOf(img) < 0) list = [img];
    btnClose.setAttribute("aria-label", en() ? "Close" : "Закрыть");
    btnPrev.setAttribute("aria-label", en() ? "Previous image" : "Предыдущая картинка");
    btnNext.setAttribute("aria-label", en() ? "Next image" : "Следующая картинка");
    box.setAttribute("aria-label", en() ? "Image viewer" : "Просмотр картинки");
    opener = img;
    open = true;
    box.classList.add("is-open");
    show(list.indexOf(img));
    document.documentElement.classList.add("lb-on");
    btnClose.focus({ preventScroll: true });
  }

  function close() {
    if (!open) return;
    open = false;
    cancel();
    box.classList.remove("is-open");
    document.documentElement.classList.remove("lb-on");
    if (opener) opener.focus({ preventScroll: true });
  }

  function go(d) { if (list.length > 1) show(idx + d); }

  /* open: click / tap, but not after a drag or a scroll gesture */
  var down = null;
  document.addEventListener("pointerdown", function (e) { down = { x: e.clientX, y: e.clientY, t: Date.now() }; }, true);
  document.addEventListener("click", function (e) {
    var d = down; down = null;
    var img = e.target.closest && e.target.closest(".lb-zoomable");
    if (!img || open || e.defaultPrevented || e.button) return;
    /* a drag (pointer moved between press and release) is not a click */
    if (d && e.detail && Date.now() - d.t < 2000 && (Math.abs(e.clientX - d.x) > 8 || Math.abs(e.clientY - d.y) > 8)) return;
    if (img.closest("a[href]")) return;
    e.preventDefault();
    openAt(img);
  });
  document.addEventListener("keydown", function (e) {
    if (!open) {
      if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("lb-zoomable")) {
        e.preventDefault(); openAt(e.target);
      }
      return;
    }
    if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
    else if (e.key === "Tab") { /* keep focus inside the dialog */
      var f = [btnClose, btnPrev, btnNext].filter(function (b) { return !b.hidden; });
      var i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });
  window.addEventListener("pagehide", function () { if (open) close(); });

  /* touch: swipe left/right = next/prev, swipe down = close */
  var swiped = false;
  function touch() {
    var sx, sy, dx, dy, active = false;
    box.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1) { active = false; return; }
      active = true; swiped = false; sx = e.touches[0].clientX; sy = e.touches[0].clientY; dx = dy = 0;
    }, { passive: true });
    box.addEventListener("touchmove", function (e) {
      if (!active) return;
      dx = e.touches[0].clientX - sx; dy = e.touches[0].clientY - sy;
      if (box.classList.contains("is-tall") && Math.abs(dy) >= Math.abs(dx)) { dy = 0; swiped = true; return; } /* let it scroll */
      e.preventDefault();
      if (Math.abs(dx) > 10 || Math.abs(dy) > 10) swiped = true;
      if (!reduce) view.style.transform = Math.abs(dy) > Math.abs(dx) && dy > 0
        ? "translateY(" + dy + "px) scale(" + Math.max(0.85, 1 - dy / 1200) + ")"
        : "translateX(" + dx + "px)";
      box.style.setProperty("--lb-fade", Math.abs(dy) > Math.abs(dx) && dy > 0 ? Math.max(0.3, 1 - dy / 400) : 1);
    }, { passive: false });
    box.addEventListener("touchend", function () {
      if (!active) return;
      active = false;
      box.style.removeProperty("--lb-fade");
      if (Math.abs(dy) > Math.abs(dx) && dy > 90) close();
      else if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
      else view.style.transform = "";
      setTimeout(function () { swiped = false; }, 50);
    });
  }
})();
