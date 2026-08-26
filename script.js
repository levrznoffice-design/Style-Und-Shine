/* =========================================================================
   Style und Shine — script.js
   Никаких библиотек и внешних запросов. Всё пишется руками.
   ========================================================================= */
(function () {
  "use strict";

  /* -----------------------------------------------------------------------
     Галерея. Порядок задан массивом — он же источник правды для лайтбокса.
     Alt-тексты выверены по самим фотографиям.
     --------------------------------------------------------------------- */
  var GALLERY = [
    { src: "gallery01.webp",  alt: "Pediküre im Studio Style und Shine" },
    { src: "gallery02.webp",  alt: "Gellack in Nude mit schimmernden Flakes" },
    { src: "gallery03.webp",  alt: "Gellack in Milchweiss mit Glitzer, Mandelform" },
    { src: "gallery04.webp",  alt: "Pediküre mit Gellack in Rot während der Behandlung" },
    { src: "gallery014.webp", alt: "Naturnägel mit Gellack in Milchweiss" },
    { src: "gallery07.webp",  alt: "Gellack in Orange mit dunkler French-Spitze" },
    { src: "gallery08.webp",  alt: "Gepflegte Naturnägel mit Gellack in Rosé" },
    { src: "gallery09.webp",  alt: "Gellack in Schwarz, kurze eckige Form" },
    { src: "gallery010.webp", alt: "Gellack in Hellblau, Detailaufnahme" },
    { src: "gallery06.webp",  alt: "Pediküre mit Gellack in Rosa" },
    { src: "gallery16.webp",  alt: "Pediküre mit Gellack in Rot" },
    { src: "gallery17.webp",  alt: "Pediküre mit Gellack in Nude" },
    { src: "gallery011.webp", alt: "Farbmuster für Gellack" },
    { src: "gallery05.webp",  alt: "Arbeitsplatz im Studio mit Instrumenten und Farbmustern" },
    { src: "gallery012.webp", alt: "Eingang zum Studio Style und Shine" },
    { src: "gallery013.webp", alt: "Behandlungsstuhl für die Pediküre im Studio" },
    { src: "gallery015.webp", alt: "Zertifikat für professionelle Maniküre und Pediküre" }
  ];

  /* -----------------------------------------------------------------------
     Услуги для WhatsApp-ссылок. URL строятся отсюда, а не пишутся руками.
     --------------------------------------------------------------------- */
  var WHATSAPP_NUMBER = "41797208324";

  var SERVICES = [
    { key: "manikuere-klassisch", name: "Klassische Maniküre (ohne Lack), für Damen und Herren" },
    { key: "manikuere-gellack",   name: "Kombinierte Maniküre mit Gellack" },
    { key: "nagelverstaerkung",   name: "Nagelverstärkung mit Gel" },
    { key: "pedikuere-apparativ", name: "Apparative Pediküre" },
    { key: "pedikuere-gellack",   name: "Apparative Pediküre mit Gellack" },
    { key: "pedikuere-herren",    name: "Pediküre für Herren" }
  ];

  function whatsappLink(text) {
    return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text);
  }

  var ARROW_SVG =
    '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">' +
    '<path d="M3 8h9.4M9 4.4 12.6 8 9 11.6"/></svg>';

  /* -----------------------------------------------------------------------
     Стрелки записи в прайс-листе
     --------------------------------------------------------------------- */
  function buildBookingLinks() {
    SERVICES.forEach(function (service) {
      var item = document.querySelector('[data-service="' + service.key + '"]');
      if (!item) return;
      var slot = item.querySelector(".js-book");
      if (!slot) return;

      var link = document.createElement("a");
      link.href = whatsappLink(
        "Guten Tag Yana, ich möchte gerne einen Termin für «" + service.name + "» vereinbaren."
      );
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.setAttribute("aria-label", "Termin für " + service.name + " via WhatsApp anfragen");
      link.innerHTML = ARROW_SVG;
      slot.appendChild(link);
    });
  }

  /* -----------------------------------------------------------------------
     Сетка галереи
     --------------------------------------------------------------------- */
  function buildGallery() {
    var grid = document.getElementById("gallery");
    if (!grid) return;

    var fragment = document.createDocumentFragment();

    GALLERY.forEach(function (photo, index) {
      var tile = document.createElement("button");
      tile.type = "button";
      tile.className = "tile";
      tile.dataset.index = String(index);
      tile.setAttribute(
        "aria-label",
        photo.alt + " – Bild " + (index + 1) + " von " + GALLERY.length + " vergrössern"
      );

      var img = document.createElement("img");
      img.src = "images/" + photo.src;
      img.alt = photo.alt;
      img.decoding = "async";
      // первые четыре видны сразу — их не откладываем
      img.loading = index < 4 ? "eager" : "lazy";

      tile.appendChild(img);
      fragment.appendChild(tile);
    });

    grid.appendChild(fragment);
    grid.addEventListener("click", function (event) {
      var tile = event.target.closest(".tile");
      if (tile) lightbox.open(Number(tile.dataset.index), tile);
    });
  }

  /* -----------------------------------------------------------------------
     Лайтбокс
     --------------------------------------------------------------------- */
  var lightbox = (function () {
    var root = document.getElementById("lightbox");
    if (!root) return { open: function () {} };

    var stage = document.getElementById("lbStage");
    var img = document.getElementById("lbImg");
    var counter = document.getElementById("lbCounter");
    var btnClose = document.getElementById("lbClose");
    var btnPrev = document.getElementById("lbPrev");
    var btnNext = document.getElementById("lbNext");
    var focusables = [btnClose, btnPrev, btnNext];

    var current = 0;
    var opener = null;
    var isOpen = false;
    var previousOverflow = "";

    var ZOOM = 2.4;
    var zoom = 1;
    var tx = 0;
    var ty = 0;
    var dragging = false;
    var startX = 0;
    var startY = 0;
    var startTx = 0;
    var startTy = 0;
    var moved = 0;
    var suppressClick = false;

    /* --- масштаб и панорамирование --- */
    function applyTransform() {
      img.style.transform = "translate(" + tx + "px, " + ty + "px) scale(" + zoom + ")";
    }

    function clampOffsets() {
      var box = stage.getBoundingClientRect();
      var w = img.offsetWidth * zoom;
      var h = img.offsetHeight * zoom;
      var maxX = Math.max(0, (w - box.width) / 2);
      var maxY = Math.max(0, (h - box.height) / 2);
      tx = Math.min(maxX, Math.max(-maxX, tx));
      ty = Math.min(maxY, Math.max(-maxY, ty));
    }

    function resetZoom() {
      zoom = 1;
      tx = 0;
      ty = 0;
      root.classList.remove("is-zoomed");
      applyTransform();
    }

    function toggleZoom(clientX, clientY) {
      if (zoom > 1) {
        resetZoom();
        return;
      }
      // точка под курсором должна остаться на месте
      var box = img.getBoundingClientRect();
      var dx = clientX - (box.left + box.width / 2);
      var dy = clientY - (box.top + box.height / 2);
      zoom = ZOOM;
      tx = -dx * (zoom - 1);
      ty = -dy * (zoom - 1);
      clampOffsets();
      root.classList.add("is-zoomed");
      applyTransform();
    }

    /* --- показ кадра --- */
    function show(index) {
      current = (index + GALLERY.length) % GALLERY.length;
      var photo = GALLERY[current];
      resetZoom();
      img.src = "images/" + photo.src;
      img.alt = photo.alt;
      counter.textContent = current + 1 + " / " + GALLERY.length;
      preload(current + 1);
      preload(current - 1);
    }

    function preload(index) {
      var photo = GALLERY[(index + GALLERY.length) % GALLERY.length];
      var ghost = new Image();
      ghost.src = "images/" + photo.src;
    }

    function open(index, trigger) {
      opener = trigger || null;
      isOpen = true;
      root.hidden = false;
      previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      show(index);
      btnClose.focus();
    }

    function close() {
      if (!isOpen) return;
      isOpen = false;
      root.hidden = true;
      document.body.style.overflow = previousOverflow;
      resetZoom();
      img.removeAttribute("src");
      if (opener && document.contains(opener)) opener.focus();
      opener = null;
    }

    /* --- управление --- */
    btnClose.addEventListener("click", close);
    btnPrev.addEventListener("click", function () { show(current - 1); });
    btnNext.addEventListener("click", function () { show(current + 1); });

    // клик по фону закрывает, клик по самому фото — нет
    root.addEventListener("click", function (event) {
      if (event.target === root || event.target === stage) close();
    });

    img.addEventListener("click", function (event) {
      event.stopPropagation();
      if (suppressClick) {
        suppressClick = false;
        return;
      }
      toggleZoom(event.clientX, event.clientY);
    });

    document.addEventListener("keydown", function (event) {
      if (!isOpen) return;

      if (event.key === "Escape") {
        event.preventDefault();
        close();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        show(current - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        show(current + 1);
      } else if (event.key === "Tab") {
        // фокус не должен уходить из лайтбокса
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        } else if (focusables.indexOf(document.activeElement) === -1) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    /* --- перетаскивание увеличенного кадра --- */
    img.addEventListener("pointerdown", function (event) {
      moved = 0;
      suppressClick = false; // каждый жест судим заново
      startX = event.clientX;
      startY = event.clientY;
      if (zoom === 1) return;
      dragging = true;
      startTx = tx;
      startTy = ty;
      root.classList.add("is-dragging");
      if (img.setPointerCapture) img.setPointerCapture(event.pointerId);
      event.preventDefault();
    });

    img.addEventListener("pointermove", function (event) {
      var dx = event.clientX - startX;
      var dy = event.clientY - startY;
      moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
      if (!dragging) return;
      tx = startTx + dx;
      ty = startTy + dy;
      clampOffsets();
      applyTransform();
    });

    function endDrag(event) {
      if (moved > 8) suppressClick = true;
      if (!dragging) return;
      dragging = false;
      root.classList.remove("is-dragging");
      if (img.releasePointerCapture && event.pointerId !== undefined) {
        try { img.releasePointerCapture(event.pointerId); } catch (e) { /* уже отпущен */ }
      }
    }

    img.addEventListener("pointerup", endDrag);
    img.addEventListener("pointercancel", endDrag);

    /* --- свайп пальцем --- */
    var touchStartX = 0;
    var touchStartY = 0;

    root.addEventListener("touchstart", function (event) {
      if (event.touches.length !== 1) return;
      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
    }, { passive: true });

    root.addEventListener("touchend", function (event) {
      if (zoom > 1) return; // в увеличенном виде палец панорамирует, а не листает
      if (!event.changedTouches || event.changedTouches.length !== 1) return;
      var dx = event.changedTouches[0].clientX - touchStartX;
      var dy = event.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) < 50 || Math.abs(dx) <= Math.abs(dy)) return;
      suppressClick = true;
      show(dx < 0 ? current + 1 : current - 1);
    }, { passive: true });

    window.addEventListener("resize", function () {
      if (!isOpen || zoom === 1) return;
      clampOffsets();
      applyTransform();
    });

    return { open: open };
  })();

  /* -----------------------------------------------------------------------
     Появление секций при скролле — единственное движение на странице
     --------------------------------------------------------------------- */
  function initReveal() {
    var targets = document.querySelectorAll(".reveal");
    if (!targets.length) return;

    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced || !("IntersectionObserver" in window)) {
      targets.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    function revealAll() {
      targets.forEach(function (el) { el.classList.add("is-visible"); });
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.06, rootMargin: "0px 0px -40px 0px" });

    targets.forEach(function (el) { observer.observe(el); });

    // Страховка: если наблюдатель почему-то не сработал ни разу,
    // текст всё равно должен быть виден. Пустая страница недопустима.
    window.setTimeout(function () {
      if (!document.querySelector(".reveal.is-visible")) revealAll();
    }, 1600);
  }

  /* --------------------------------------------------------------------- */
  buildBookingLinks();
  buildGallery();
  initReveal();
})();
