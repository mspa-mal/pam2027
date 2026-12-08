(function () {
  "use strict";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Navigation ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
  document.querySelectorAll(".menu-parent").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var li = btn.parentElement;
      var open = !li.classList.contains("open");
      document.querySelectorAll(".nav li.open").forEach(function (o) {
        if (o !== li) { o.classList.remove("open"); o.querySelector(".menu-parent").setAttribute("aria-expanded", "false"); }
      });
      li.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      document.querySelectorAll(".nav li.open").forEach(function (o) {
        o.classList.remove("open");
        var b = o.querySelector(".menu-parent");
        b.setAttribute("aria-expanded", "false");
        b.focus();
      });
    }
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest(".nav")) {
      document.querySelectorAll(".nav li.open").forEach(function (o) {
        o.classList.remove("open"); o.querySelector(".menu-parent").setAttribute("aria-expanded", "false");
      });
    }
  });

  /* ---------- Hero slider ---------- */
  var slider = document.querySelector("[data-slider]");
  if (slider) {
    var slides = slider.querySelectorAll(".slide");
    var dots = slider.querySelectorAll("[data-goto]");
    var pauseBtn = slider.querySelector(".pause");
    var current = 0, timer = null, playing = !reduceMotion;
    var show = function (i) {
      current = (i + slides.length) % slides.length;
      slides.forEach(function (s, n) {
        s.classList.toggle("is-active", n === current);
        s.setAttribute("aria-hidden", n === current ? "false" : "true");
        s.querySelectorAll("a,button").forEach(function (el) { el.tabIndex = n === current ? 0 : -1; });
      });
      dots.forEach(function (d, n) { d.setAttribute("aria-current", n === current ? "true" : "false"); });
      var disc = slider.querySelector(".logo-disc");
      if (disc && !reduceMotion && beatReady) { disc.classList.remove("beat"); void disc.offsetWidth; disc.classList.add("beat"); }
      beatReady = true;
    };
    var beatReady = false;
    var start = function () { stop(); timer = setInterval(function () { show(current + 1); }, 7000); };
    var stop = function () { if (timer) clearInterval(timer); timer = null; };
    dots.forEach(function (d) {
      d.addEventListener("click", function () { show(+d.getAttribute("data-goto")); if (playing) start(); });
    });
    if (pauseBtn) {
      pauseBtn.textContent = playing ? "Pause" : "Play";
      pauseBtn.addEventListener("click", function () {
        playing = !playing;
        pauseBtn.textContent = playing ? "Pause" : "Play";
        if (playing) start(); else stop();
      });
    }
    slider.addEventListener("focusin", stop);
    slider.addEventListener("focusout", function () { if (playing) start(); });
    show(0);
    if (playing) start();
  }

  /* ---------- Countdown ---------- */
  document.querySelectorAll("[data-countdown]").forEach(function (box) {
    var target = new Date(box.getAttribute("data-countdown")).getTime();
    var out = box.querySelector(".countdown");
    var closed = box.querySelector(".closed-note");
    var open = box.querySelector(".open-only");
    var units = { d: 86400000, h: 3600000, m: 60000, s: 1000 };
    var tick = function () {
      var diff = target - Date.now();
      if (diff <= 0) {
        if (out) out.hidden = true;
        if (open) open.hidden = true;
        if (closed) closed.hidden = false;
        return false;
      }
      ["d", "h", "m", "s"].forEach(function (k) {
        var v = Math.floor(diff / units[k]);
        diff -= v * units[k];
        var el = out.querySelector("[data-unit='" + k + "']");
        var txt = k === "d" ? String(v) : String(v).padStart(2, "0");
        if (el && el.textContent !== txt) {
          el.textContent = txt;
          if (!reduceMotion) { el.classList.remove("tick"); void el.offsetWidth; el.classList.add("tick"); }
        }
      });
      return true;
    };
    if (tick()) setInterval(tick, 1000);
  });

  /* ---------- Tabs (abstracts page) ---------- */
  var tabsRoot = document.querySelector("[data-tabs]");
  if (tabsRoot) {
    var tabs = Array.prototype.slice.call(tabsRoot.querySelectorAll("[role='tab']"));
    var select = function (tab, focus, updateHash) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      });
      if (focus) tab.focus();
      if (updateHash && history.replaceState) history.replaceState(null, "", "#" + tab.getAttribute("data-hash"));
    };
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(t, false, true); });
      t.addEventListener("keydown", function (e) {
        var n = null;
        if (e.key === "ArrowRight") n = tabs[(i + 1) % tabs.length];
        if (e.key === "ArrowLeft") n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === "Home") n = tabs[0];
        if (e.key === "End") n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true, true); }
      });
    });
    var fromHash = function () {
      var h = location.hash.replace("#", "");
      var match = tabs.filter(function (t) { return t.getAttribute("data-hash") === h; })[0];
      select(match || tabs[0], false, false);
      if (match) tabsRoot.scrollIntoView({ block: "start" });
    };
    window.addEventListener("hashchange", fromHash);
    fromHash();
  }


  /* ---------- Header shrink, reading progress, back to top ---------- */
  var header = document.querySelector(".site-header");
  var bar = document.querySelector(".progress span");
  var toTop = document.querySelector(".to-top");
  var ticking = false;
  var onScroll = function () {
    var y = window.scrollY || window.pageYOffset;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle("scrolled", y > 24);
    if (bar) bar.style.setProperty("--p", max > 0 ? Math.min(1, y / max) : 0);
    if (toTop) toTop.classList.toggle("show", y > 600);
    ticking = false;
  };
  window.addEventListener("scroll", function () {
    if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  /* ---------- Scroll reveals ---------- */
  var groups = [
    [".section h2, .section .lede, .section > .wrap > h3", ""],
    [".timeline li", ""],
    [".quick-links a", ""],
    [".stats-grid > div", ""],
    [".workshops li", "from-left"],
    [".facts .fact", ""],
    [".structure > div", ""],
    [".steps li", "from-left"],
    [".tick-list li", "from-left"],
    [".partner-group", ""],
    [".contact-list li", "from-left"],
    [".table-wrap, .download, .callout, .placeholder-box, .map", ""],
    [".flyer-preview, .qr", "from-right"],
    [".section-navy, .section aside", "from-right"],
    [".footer-partners > div, .footer-grid > div", ""]
  ];
  if (!reduceMotion && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    groups.forEach(function (g) {
      var seen = new Map();
      document.querySelectorAll(g[0]).forEach(function (el) {
        if (el.closest(".hero") || el.closest(".page-head") || el.classList.contains("reveal")) return;
        var parent = el.parentElement;
        var n = seen.get(parent) || 0;
        seen.set(parent, n + 1);
        el.classList.add("reveal");
        if (g[1]) el.classList.add(g[1]);
        el.style.setProperty("--d", Math.min(n, 6) * 90 + "ms");
        io.observe(el);
      });
    });
  }

  /* ---------- Count-up stats ---------- */
  var counters = document.querySelectorAll("[data-count]");
  if (counters.length && !reduceMotion && "IntersectionObserver" in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, end = +el.getAttribute("data-count"), t0 = null, dur = 1400;
        co.unobserve(el);
        var step = function (t) {
          if (!t0) t0 = t;
          var k = Math.min(1, (t - t0) / dur);
          el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
          if (k < 1) requestAnimationFrame(step);
        };
        el.textContent = "0";
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { co.observe(c); });
  }

  /* ---------- Logo tilt follows the pointer ---------- */
  if (!reduceMotion && window.matchMedia && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll("[data-logo]").forEach(function (stage) {
      var zone = stage.closest(".hero, .page-head") || stage;
      var tilt = stage.querySelector(".logo-tilt");
      zone.addEventListener("pointermove", function (e) {
        var r = stage.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / (zone.clientWidth / 2);
        var dy = (e.clientY - (r.top + r.height / 2)) / (zone.clientHeight / 2);
        dx = Math.max(-1, Math.min(1, dx)); dy = Math.max(-1, Math.min(1, dy));
        tilt.style.setProperty("--ry", (dx * 12).toFixed(2) + "deg");
        tilt.style.setProperty("--rx", (-dy * 12).toFixed(2) + "deg");
      });
      zone.addEventListener("pointerleave", function () {
        tilt.style.setProperty("--ry", "0deg"); tilt.style.setProperty("--rx", "0deg");
      });
    });
  }

  /* ---------- Year ---------- */
  var y = document.querySelector("[data-year]");
  if (y) y.textContent = new Date().getFullYear();
})();
