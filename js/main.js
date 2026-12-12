/* Portfolio · interazioni leggere, nessuna dipendenza esterna. */
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Header al passaggio dello scroll ---------- */
  var header = document.querySelector("[data-header]");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Barra di avanzamento della lettura ---------- */
  var progress = document.querySelector("[data-progress]");
  if (progress) {
    var ticking = false;
    var updateProgress = function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
      progress.style.transform = "scaleX(" + ratio + ")";
      ticking = false;
    };
    var requestProgress = function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(updateProgress); }
    };
    updateProgress();
    window.addEventListener("scroll", requestProgress, { passive: true });
    window.addEventListener("resize", requestProgress);
    window.addEventListener("load", requestProgress);
  }

  /* ---------- Menu mobile ---------- */
  var toggle = document.querySelector("[data-nav-toggle]");
  var nav = document.querySelector("[data-nav]");
  if (toggle && nav) {
    var label = toggle.querySelector(".visually-hidden");
    var setOpen = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
      if (label) label.textContent = open ? "Chiudi il menu" : "Apri il menu";
    };
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });
    document.addEventListener("click", function (e) {
      if (nav.classList.contains("is-open") && !nav.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
    });
  }

  /* ---------- Tabs accessibili (competenze) ---------- */
  document.querySelectorAll("[data-tabs]").forEach(function (group) {
    var tabs = Array.prototype.slice.call(group.querySelectorAll('[role="tab"]'));

    var select = function (tab, focus) {
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.setAttribute("aria-selected", String(selected));
        t.tabIndex = selected ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !selected;
      });
      if (focus) tab.focus();
    };

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { select(tab, false); });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
        else if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === "Home") next = tabs[0];
        else if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); select(next, true); }
      });
    });
  });

  /* ---------- Comparsa progressiva degli elementi ---------- */
  var revealables = document.querySelectorAll(".reveal, .motto");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealables.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.1 });

    revealables.forEach(function (el) {
      // piccolo sfasamento per gli elementi fratelli in griglia
      var siblings = el.parentElement ? el.parentElement.querySelectorAll(":scope > .reveal") : [];
      var index = Array.prototype.indexOf.call(siblings, el);
      if (index > 0 && siblings.length > 1 && el.parentElement.matches("ul, ol")) {
        el.style.transitionDelay = Math.min(index, 4) * 90 + "ms";
      }
      io.observe(el);
    });
  }

  /* ---------- Voce di menu attiva in base alla sezione ----------
     È attiva la voce della sezione che occupa la metà superiore dello schermo;
     sull'hero (che non ha una voce di menu) nessuna voce è attiva. */
  var links = Array.prototype.slice.call(document.querySelectorAll('.site-nav a[href^="#"]'));
  var sections = links.map(function (a) { return document.getElementById(a.getAttribute("href").slice(1)); });
  if (links.length) {
    var spyTicking = false;
    var updateActive = function () {
      var line = window.innerHeight * 0.45;
      var current = -1, best = -Infinity;
      // la sezione più in basso già arrivata alla linea (il menu non segue l'ordine della pagina)
      sections.forEach(function (section, i) {
        if (!section) return;
        var top = section.getBoundingClientRect().top;
        if (top <= line && top > best) { best = top; current = i; }
      });
      links.forEach(function (a, i) {
        if (i === current) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      });
      spyTicking = false;
    };
    var requestActive = function () {
      if (!spyTicking) { spyTicking = true; window.requestAnimationFrame(updateActive); }
    };
    updateActive();
    window.addEventListener("scroll", requestActive, { passive: true });
    window.addEventListener("resize", requestActive);
  }

  /* ---------- Anno corrente nel footer ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
