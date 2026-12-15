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

  /* ---------- Tabs accessibili (competenze, schermate, carosello del customer journey) ---------- */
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
      // carosello: frecce disattivate alla prima e all'ultima fase
      var idx = tabs.indexOf(tab);
      if (prev) prev.disabled = idx === 0;
      if (next) next.disabled = idx === tabs.length - 1;
    };
    var prev = group.querySelector("[data-tabs-prev]");
    var next = group.querySelector("[data-tabs-next]");
    var step = function (d) {
      var cur = tabs.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0];
      var target = tabs[tabs.indexOf(cur) + d];
      if (target) select(target, false);
    };
    if (prev) prev.addEventListener("click", function () { step(-1); });
    if (next) next.addEventListener("click", function () { step(1); });
    if (prev || next) {
      // scorrimento orizzontale con il dito sui pannelli
      var x0 = null, y0 = null;
      group.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
      group.addEventListener("touchend", function (e) {
        if (x0 === null) return;
        var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
        x0 = null;
      }, { passive: true });
    }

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

    // senza JavaScript tutti i pannelli restano visibili; qui si mostra solo quello selezionato
    var current = tabs.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0] || tabs[0];
    if (current) select(current, false);
  });

  /* ---------- Tooltip dei grafici ----------
     Gli elementi con data-tip mostrano il proprio valore al passaggio del mouse.
     I valori sono comunque scritti nel grafico e nella tabella dati. */
  var tipTargets = document.querySelectorAll("[data-tip]");
  if (tipTargets.length) {
    var tip = document.createElement("div");
    tip.className = "chart-tip";
    tip.setAttribute("aria-hidden", "true");
    tip.hidden = true;
    document.body.appendChild(tip);
    tipTargets.forEach(function (el) {
      el.addEventListener("mouseenter", function () {
        var r = el.getBoundingClientRect();
        tip.textContent = el.getAttribute("data-tip");
        tip.style.left = r.left + r.width / 2 + "px";
        tip.style.top = r.top + "px";
        tip.hidden = false;
      });
      el.addEventListener("mouseleave", function () { tip.hidden = true; });
    });
    window.addEventListener("scroll", function () { tip.hidden = true; }, { passive: true });
  }

  /* ---------- Radar di posizionamento: scelta del concorrente ----------
     Nutella resta sempre in evidenza; il pulsante premuto porta in primo piano
     (in rosso) il concorrente da confrontare. Un secondo clic lo deseleziona. */
  document.querySelectorAll("[data-radar-compare]").forEach(function (wrap) {
    var figure = wrap.closest("figure");
    var buttons = Array.prototype.slice.call(figure.querySelectorAll("[data-compare]"));
    var main = wrap.querySelector(".radar-series--main");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var on = btn.getAttribute("aria-pressed") !== "true";
        buttons.forEach(function (b) { b.setAttribute("aria-pressed", String(on && b === btn)); });
        // linee e percentuali del concorrente condividono data-series
        wrap.querySelectorAll("[data-series]").forEach(function (el) {
          if (el === main) return;
          var active = on && el.getAttribute("data-series") === btn.getAttribute("data-compare");
          el.classList.toggle("is-active", active);
          // la serie scelta va sopra le grigie ma sotto Nutella
          if (active && el.tagName.toLowerCase() === "g") main.parentNode.insertBefore(el, main);
        });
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

  /* ---------- Marketing mix: collegamenti verso il cerchio centrale ----------
     Ogni card è unita al cerchio da una spezzata in due tratti: un primo tratto
     orizzontale che parte dal bordo interno della card, poi un tratto obliquo che
     scende (o sale, per le card in basso) verso il cerchio e termina con un punto sul
     suo bordo, a 30° dall'orizzontale. Il tratto obliquo prosegue la direzione del
     raggio, così la linea sembra puntare al centro dell'immagine. */
  document.querySelectorAll(".mix").forEach(function (mix) {
    var center = mix.querySelector(".mix-center");
    if (!center) return;
    var NS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "mix-links");
    svg.setAttribute("aria-hidden", "true");
    mix.insertBefore(svg, mix.firstChild);
    var links = [
      { sel: ".mix-card--product", side: -1, up: true },
      { sel: ".mix-card--price", side: 1, up: true },
      { sel: ".mix-card--place", side: -1, up: false },
      { sel: ".mix-card--promo", side: 1, up: false }
    ];
    var angle = Math.PI / 6;          // posizione del punto sul cerchio
    var obliqueAngle = Math.PI / 5;   // inclinazione del tratto obliquo (36°)

    function draw() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      if (getComputedStyle(svg).display === "none") return;
      var box = mix.getBoundingClientRect();
      var c = center.getBoundingClientRect();
      var cx = c.left + c.width / 2 - box.left;
      var cy = c.top + c.height / 2 - box.top;
      var r = c.width / 2 - 1; // sulla mezzeria del bordo di 2px
      links.forEach(function (l) {
        var card = mix.querySelector(l.sel);
        if (!card) return;
        var k = card.getBoundingClientRect();
        var v = l.up ? -1 : 1;                                  // verso verticale dal centro al punto
        var x1 = (l.side < 0 ? k.right : k.left) - box.left;    // bordo interno della card
        var x2 = cx + l.side * r * Math.cos(angle);             // punto sul bordo del cerchio
        var y2 = cy + v * r * Math.sin(angle);
        var gap = Math.abs(x2 - x1);
        // il tratto obliquo occupa circa metà dello spazio orizzontale tra card e cerchio
        var dx = gap * 0.5;
        var dy = dx * Math.tan(obliqueAngle);
        // quota del tratto orizzontale, tenuta dentro la card (con un margine dai bordi)
        var top = k.top - box.top + 24, bottom = k.bottom - box.top - 24;
        var y1 = Math.min(Math.max(y2 + v * dy, top), bottom);
        dy = Math.abs(y2 - y1);
        dx = Math.min(dy / Math.tan(obliqueAngle), gap * 0.85);
        var xm = x2 + l.side * dx;                              // gomito tra i due tratti
        var line = document.createElementNS(NS, "polyline");
        line.setAttribute("points", x1 + "," + y1 + " " + xm + "," + y1 + " " + x2 + "," + y2);
        var dot = document.createElementNS(NS, "circle");
        dot.setAttribute("cx", x2); dot.setAttribute("cy", y2); dot.setAttribute("r", 5);
        svg.appendChild(line); svg.appendChild(dot);
      });
    }
    draw();
    if ("ResizeObserver" in window) new ResizeObserver(draw).observe(mix);
    else window.addEventListener("resize", draw);
  });

  /* ---------- Carosello delle schermate (coverflow) ----------
     La schermata attiva sta al centro, le vicine ai lati, la quarta dietro.
     Frecce, puntini, clic su una schermata laterale e scorrimento col dito;
     il titolo e la descrizione in alto seguono la schermata attiva. */
  document.querySelectorAll("[data-coverflow]").forEach(function (cf) {
    var slides = Array.prototype.slice.call(cf.querySelectorAll(".cf-slide"));
    var dots = Array.prototype.slice.call(cf.querySelectorAll(".cf-dot"));
    var head = cf.querySelector(".cf-head");
    var title = cf.querySelector(".cf-title");
    var desc = cf.querySelector(".cf-desc");
    var n = slides.length, current = 0;

    function show(i) {
      current = (i + n) % n;
      slides.forEach(function (s, k) {
        var o = (k - current + n) % n; // 0 centro, 1 destra, n-1 sinistra, altre dietro
        var pos = o === 0 ? "center" : o === 1 ? "right" : o === n - 1 ? "left" : "back";
        s.setAttribute("data-pos", pos);
        s.setAttribute("aria-hidden", String(pos !== "center"));
      });
      dots.forEach(function (d, k) {
        if (k === current) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current");
      });
      var s = slides[current];
      if (title.textContent !== s.getAttribute("data-title")) {
        title.textContent = s.getAttribute("data-title");
        desc.textContent = s.getAttribute("data-desc");
        head.classList.remove("is-changing");
        void head.offsetWidth; // riavvia l'animazione
        head.classList.add("is-changing");
      }
    }

    cf.querySelector("[data-cf-prev]").addEventListener("click", function () { show(current - 1); });
    cf.querySelector("[data-cf-next]").addEventListener("click", function () { show(current + 1); });
    dots.forEach(function (d, k) { d.addEventListener("click", function () { show(k); }); });
    slides.forEach(function (s, k) {
      s.addEventListener("click", function () { if (k !== current) show(k); });
    });
    cf.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); show(current - 1); }
      else if (e.key === "ArrowRight") { e.preventDefault(); show(current + 1); }
    });
    var x0 = null, y0 = null;
    cf.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    cf.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(current + (dx < 0 ? 1 : -1));
      x0 = null;
    }, { passive: true });
    show(0);
  });

  /* ---------- Anno corrente nel footer ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
