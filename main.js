/* Halcyon Systems — JavaScript mínimo de la web */

/* Mail de contacto que se muestra en las páginas.
   Cambiándolo acá se actualizan todos los enlaces. En el HTML queda escrito
   hola@halcyon.com.ar para quien navega sin JavaScript: si lo cambiás, cambialo también ahí. */
const EMAIL = "hola@halcyon.com.ar";

/* Dirección del portal de clientes.
   Mientras esté vacía, la sección "Ya sos cliente" muestra el texto de transición y lleva a WhatsApp.
   Cuando el portal esté listo, poné acá la dirección, por ejemplo:
   const PORTAL_URL = "https://portal.halcyon.com.ar"; */
const PORTAL_URL = "";

/* Medición de visitas con Cloudflare Web Analytics (sin cookies).
   Pegá acá el token que te da Cloudflare (Analytics & Logs > Web Analytics > Add a site >
   "Manage site" > el valor de "token" del fragmento JavaScript). Vacío = no se mide nada. */
const CF_ANALYTICS_TOKEN = "";

/* Envío del formulario de presupuesto: lo recibe server/index.mjs,
   que lo guarda en la base y manda el mail con Resend. */
const FORM_ENDPOINT = "/api/presupuesto";
/* Lo que la persona va escribiendo se guarda también en el servidor, aunque no envíe */
const DRAFT_ENDPOINT = "/api/borrador";

(function () {
  "use strict";

  var reduceMotion = !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 0. Medición de visitas (Cloudflare Web Analytics) */
  if (CF_ANALYTICS_TOKEN) {
    var beacon = document.createElement("script");
    beacon.defer = true;
    beacon.src = "https://static.cloudflareinsights.com/beacon.min.js";
    beacon.setAttribute("data-cf-beacon", JSON.stringify({ token: CF_ANALYTICS_TOKEN }));
    document.head.appendChild(beacon);
  }

  /* 1. Portal de clientes: alterna entre la versión actual y la futura */
  if (PORTAL_URL) {
    var off = document.querySelector('[data-portal="off"]');
    var on = document.querySelector('[data-portal="on"]');
    var link = document.getElementById("portal-link");
    if (off && on && link) {
      link.href = PORTAL_URL;
      off.hidden = true;
      on.hidden = false;
    }
  }

  /* 2. Mail de contacto */
  document.querySelectorAll("[data-email]").forEach(function (a) {
    a.href = "mailto:" + EMAIL;
    a.textContent = EMAIL;
  });

  /* 3. El formulario vive en /presupuesto.html */
  var QUOTE_URL = "/presupuesto.html";
  var form = document.getElementById("quote-form");
  if (!form) {
    /* Enlaces viejos a /#presupuesto que ya circulan */
    if (location.hash === "#presupuesto") { location.replace(QUOTE_URL + location.search); return; }
    /* Si la visita llegó con utm_… (una campaña), se conserva al pasar al formulario:
       la dirección de la página se guarda con el pedido */
    var utm = [];
    new URLSearchParams(location.search).forEach(function (v, k) { if (k.indexOf("utm_") === 0) utm.push([k, v]); });
    if (utm.length) {
      document.querySelectorAll('a[href^="' + QUOTE_URL + '"]').forEach(function (a) {
        var u = new URL(a.href);
        utm.forEach(function (p) { u.searchParams.set(p[0], p[1]); });
        a.href = u.pathname + u.search;
      });
    }
  }

  /* 4. Menú en celular: índice a pantalla completa */
  var toggle = document.querySelector(".menu-toggle");
  var menu = document.getElementById("menu");
  if (toggle && menu) {
    var closeBtn = menu.querySelector(".menu__close");
    toggle.hidden = false;

    var closing = null;
    var setOpen = function (open) {
      clearTimeout(closing);
      menu.classList.remove("is-closing");
      if (open || reduceMotion) menu.hidden = !open;
      else {
        /* El telón sube y recién ahí se oculta */
        menu.classList.add("is-closing");
        closing = setTimeout(function () { menu.hidden = true; menu.classList.remove("is-closing"); }, 370);
      }
      document.body.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      if (open) closeBtn.focus();
      else toggle.focus({ preventScroll: true });
    };

    toggle.addEventListener("click", function () { setOpen(true); });
    closeBtn.addEventListener("click", function () { setOpen(false); });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (menu.hidden || menu.classList.contains("is-closing")) return;
      if (e.key === "Escape") { setOpen(false); return; }
      /* El foco queda dentro del menú mientras está abierto */
      if (e.key === "Tab") {
        var items = menu.querySelectorAll("a, button");
        var first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    /* Si la pantalla se agranda con el menú abierto (giro del celular), se cierra */
    window.matchMedia("(min-width: 900px)").addEventListener("change", function (mq) {
      if (mq.matches && !menu.hidden) setOpen(false);
    });
  }

  /* Deja que :active responda al toque en iPhone */
  document.addEventListener("touchstart", function () {}, { passive: true });

  var hasIO = "IntersectionObserver" in window;

  /* Encabezado: subraya la sección en la que está la visita */
  var links = {};
  document.querySelectorAll('.nav a[href^="#"]').forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
  var sections = document.querySelectorAll("main > section");
  if (hasIO && Object.keys(links).length) {
    /* Franja fina a un tercio de la pantalla: siempre la cruza una sola sección */
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var a = links[e.target.id];
        if (!a) return;
        if (e.isIntersecting) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      });
    }, { rootMargin: "-35% 0px -64% 0px" });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* Movimiento al llegar a cada sección (los estilos, en "Movimiento" de styles.css).
     Solo se prepara lo que todavía no se ve: lo que ya está en pantalla no parpadea. */
  if (hasIO && !reduceMotion) {
    var later = function (fn, ms) { setTimeout(fn, ms); };
    var below = function (el) { return el.getBoundingClientRect().top > window.innerHeight * 0.92; };
    var plans = new Map(); /* elemento → qué hacer cuando aparece */
    var plan = function (sel, prepare, play) {
      document.querySelectorAll(sel).forEach(function (el) {
        if (!below(el)) return;
        prepare(el);
        plans.set(el, play);
      });
    };
    /* Reparte en el tiempo lo que aparece junto: cada uno espera al anterior */
    var queue = function (gap) {
      var next = 0;
      return function () {
        var now = Date.now();
        var wait = Math.max(0, next - now);
        next = now + wait + gap;
        return wait;
      };
    };

    plan(".line", function (el) { el.classList.add("is-line"); }, function (el) {
      el.classList.add("is-line-in");
      later(function () { el.classList.remove("is-line", "is-line-in"); }, 1200);
    });

    /* Títulos: se parten en palabras solo mientras dura la animación, para que cada renglón
       suba con su propio retraso; después queda el HTML original */
    var rise = function (el) {
      var html = el.innerHTML;
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      var texts = [];
      while (walker.nextNode()) texts.push(walker.currentNode);
      /* Dónde está cada palabra antes de partir el título: al separarlas se pierde el ajuste fino
         entre letras y sin corregirlo se verían correr unos píxeles al final */
      var spots = [];
      var range = document.createRange();
      texts.forEach(function (t) {
        t.nodeValue.replace(/\S+/g, function (w, at) {
          range.setStart(t, at);
          range.setEnd(t, at + w.length);
          spots.push(range.getBoundingClientRect().left);
        });
      });
      texts.forEach(function (t) {
        var frag = document.createDocumentFragment();
        t.nodeValue.split(/(\s+)/).forEach(function (w) {
          if (!w) return;
          if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
          var outer = document.createElement("span");
          var inner = document.createElement("span");
          outer.className = "wd";
          inner.textContent = w;
          outer.appendChild(inner);
          frag.appendChild(outer);
        });
        t.parentNode.replaceChild(frag, t);
      });
      var line = -1, top = null;
      el.querySelectorAll(".wd").forEach(function (w, i) {
        var off = spots[i] - w.getBoundingClientRect().left;
        if (off && Math.abs(off) < 12) w.style.marginLeft = off + "px";
        var y = w.getBoundingClientRect().bottom;
        if (top === null || y - top > w.offsetHeight * 0.5) { line += 1; top = y; }
        w.firstChild.style.transitionDelay = 150 + line * 130 + "ms";
      });
      el.classList.remove("is-wait");
      void el.offsetWidth; /* fija el punto de partida antes de animar */
      el.classList.add("is-title-in");
      later(function () { el.innerHTML = html; el.classList.remove("is-title-in"); }, 1500 + line * 130);
    };
    plan("main .band h2, main blockquote", function (el) { el.classList.add("is-wait"); }, rise);

    var enter = function (next) {
      return function (el) {
        var wait = next();
        el.style.transitionDelay = wait + "ms";
        el.classList.add("is-rise-in");
        later(function () { el.classList.remove("is-rise", "is-rise-in"); el.style.transitionDelay = ""; }, wait + 1200);
      };
    };
    var hold = function (el) { el.classList.add("is-rise"); };
    plan(".row, .steps li, .faq > div, .covered__list li, .covered__tips, .about__grid p, .closing__go", hold, enter(queue(90)));
    plan(".signals__list li, .compare article, .price article, .price__note, .story__facts > div", hold, enter(queue(90)));

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        plans.get(e.target)(e.target);
      });
    }, { rootMargin: "0px 0px -10% 0px" });
    plans.forEach(function (play, el) { io.observe(el); });
  }

  /* Botones de mail del portal */
  document.querySelectorAll("[data-email-btn]").forEach(function (a) { a.href = "mailto:" + EMAIL; });

  /* 5. Portada: elegir el rubro. Son enlaces a #para-comercio, #para-taller, etc.: al tocarlos se abre esa
     sección y la página baja hasta ahí. También sirve entrar directo, por ejemplo a /#para-taller */
  var puertas = Array.prototype.slice.call(document.querySelectorAll(".puertas a"));
  if (puertas.length) {
    var palabra = document.getElementById("rubro-palabra");
    var abrir = function (hash) {
      var elegida = puertas.find(function (a) { return a.hash === hash; });
      if (!elegida || elegida.hasAttribute("aria-current")) return;
      puertas.forEach(function (a) {
        var on = a === elegida;
        if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
        document.getElementById(a.hash.slice(1)).classList.toggle("is-open", on);
      });
      /* Se reemplaza el elemento para que la animación arranque de nuevo cada vez */
      var nueva = palabra.cloneNode(false);
      nueva.textContent = elegida.dataset.palabra;
      nueva.classList.add("is-new");
      palabra.replaceWith(nueva);
      palabra = nueva;
    };
    /* Baja despacio, acompañando a la sección que se despliega. Si la persona toca la pantalla,
       usa la rueda o el teclado, la página se queda donde está */
    var bajar = function (el) {
      var desde = window.scrollY;
      var bar = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      var tramo = el.getBoundingClientRect().top - bar;
      if (reduceMotion) { window.scrollTo({ top: desde + tramo, behavior: "instant" }); return; }
      var inicio = null, cortado = false;
      var cortar = function () { cortado = true; };
      var gestos = ["wheel", "touchstart", "keydown", "mousedown"];
      gestos.forEach(function (g) { window.addEventListener(g, cortar, { passive: true }); });
      var paso = function (ahora) {
        if (inicio === null) inicio = ahora;
        var p = Math.min((ahora - inicio) / 1100, 1);
        var e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        if (!cortado) window.scrollTo({ top: desde + tramo * e, behavior: "instant" });
        if (p < 1 && !cortado) requestAnimationFrame(paso);
        else gestos.forEach(function (g) { window.removeEventListener(g, cortar); });
      };
      requestAnimationFrame(paso);
    };
    document.documentElement.classList.add("js-rubros");
    puertas.forEach(function (a) {
      a.addEventListener("click", function (ev) {
        if (ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
        ev.preventDefault();
        var seccion = document.getElementById(a.hash.slice(1));
        abrir(a.hash);
        if (location.hash !== a.hash) history.pushState(null, "", a.hash);
        seccion.querySelector("h2").focus({ preventScroll: true });
        bajar(seccion);
      });
    });
    window.addEventListener("hashchange", function () { abrir(location.hash); });
    abrir(location.hash);
    /* Las pantallas se bajan cuando la página ya cargó, así aparecen al instante */
    var traer = function () { document.querySelectorAll('.ayuda img[loading="lazy"]').forEach(function (img) { img.loading = "eager"; }); };
    if (document.readyState === "complete") traer(); else window.addEventListener("load", traer);
  }

  /* 6. Formulario de presupuesto: dos pasos, borrador guardado en este navegador
     y envío automático a FORM_ENDPOINT (sin abrir el programa de correo) */
  if (form) {
    var steps = Array.prototype.slice.call(form.querySelectorAll(".form__step"));
    var progress = form.querySelector(".form__progress");
    var stepLabel = document.getElementById("form-step-label");
    var stepNum = document.getElementById("form-step-num");
    var live = document.getElementById("form-live");
    var statusBox = document.getElementById("form-status");
    var statusText = document.getElementById("form-status-text");
    var doneBox = document.getElementById("form-done");
    var draftBox = document.getElementById("form-draft");
    var submitBtn = form.querySelector(".form__submit");
    var submitLabel = submitBtn.querySelector("span");
    var phoneField = form.querySelector('[data-contacto="telefono"]');
    var mailField = form.querySelector('[data-contacto="email"]');
    var phoneLabel = document.getElementById("lbl-telefono");
    var alertBox = document.getElementById("form-alert");
    var current = 0;
    var sent = false;
    var sending = false;
    var startedAt = Date.now();
    var DRAFT_KEY = "halcyon-presupuesto-borrador";
    var DRAFT_DAYS = 30;
    var FIELDS = ["problema", "nombre", "telefono", "email", "negocio"];
    var nuevoId = function () {
      if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
      return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
        var r = Math.random() * 16 | 0;
        return (c === "x" ? r : (r & 3 | 8)).toString(16);
      });
    };
    var draftId = nuevoId();

    form.classList.add("is-enhanced");
    form.querySelectorAll("[data-nojs]").forEach(function (el) { el.hidden = true; });

    var preferencia = function () {
      var r = form.querySelector('[name="preferencia"]:checked');
      return r ? r.value : "WhatsApp";
    };

    /* Según cómo prefiera el contacto, se pide teléfono o mail (uno solo) */
    var syncContact = function () {
      var byMail = preferencia() === "Mail";
      mailField.hidden = !byMail;
      phoneField.hidden = byMail;
      phoneLabel.textContent = preferencia() === "Llamada" ? "Tu teléfono" : "Tu número de WhatsApp";
      setError(byMail ? "telefono" : "email", "");
    };

    var setError = function (name, msg) {
      var el = document.getElementById("err-" + name);
      if (el) el.textContent = msg || "";
      var target = name === "necesidad" ? form.querySelector('.form__step[data-step="1"] .chips') : form.elements[name];
      if (target && target.nodeType === 1) {
        if (msg) target.setAttribute("aria-invalid", "true");
        else target.removeAttribute("aria-invalid");
      }
      return !msg;
    };

    var showStep = function (i, moveFocus) {
      steps.forEach(function (s, n) { s.hidden = n !== i; });
      current = i;
      progress.setAttribute("data-step", String(i + 1));
      stepNum.textContent = String(i + 1);
      stepLabel.textContent = "Paso " + (i + 1) + " de " + steps.length;
      if (moveFocus) {
        live.textContent = stepLabel.textContent + ". " + steps[i].querySelector("legend").textContent;
        if (form.getBoundingClientRect().top < 0) form.scrollIntoView({ block: "start", behavior: reduceMotion ? "auto" : "smooth" });
        var first = steps[i].querySelector("input:not([type=checkbox]):not([type=radio]), textarea") || steps[i].querySelector("input");
        if (first) first.focus({ preventScroll: true });
      }
    };

    var validate = function (i) {
      var ok;
      if (i === 0) {
        ok = setError("necesidad", form.querySelector('[name="necesidad"]:checked') ? "" : "Marcá al menos una opción.");
      } else {
        var a = setError("nombre", form.elements.nombre.value.trim() ? "" : "Escribí tu nombre.");
        var b = preferencia() === "Mail"
          ? setError("email", /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.elements.email.value.trim()) ? "" : "Revisá el mail: parece incompleto.")
          : setError("telefono", form.elements.telefono.value.replace(/\D/g, "").length >= 8 ? "" : "Dejanos un número con código de área, por ejemplo 341 555 1234.");
        ok = a && b;
        var faltan = (a ? 0 : 1) + (b ? 0 : 1);
        if (alertBox) {
          alertBox.textContent = faltan === 2 ? "Faltan 2 datos para poder responderte." : "Falta 1 dato para poder responderte.";
          alertBox.hidden = ok;
        }
      }
      if (!ok) {
        var bad = steps[i].querySelector('input[aria-invalid="true"], textarea[aria-invalid="true"]') || steps[i].querySelector('[name="necesidad"]');
        if (bad) bad.focus();
      }
      return ok;
    };

    /* Datos que se envían (solo el contacto que corresponde a la preferencia) */
    var collect = function () {
      var data = {
        necesidad: Array.prototype.map.call(form.querySelectorAll('[name="necesidad"]:checked'), function (c) { return c.value; }),
        problema: form.elements.problema.value.trim(),
        nombre: form.elements.nombre.value.trim(),
        preferencia: preferencia(),
        negocio: form.elements.negocio.value.trim()
      };
      if (data.preferencia === "Mail") data.email = form.elements.email.value.trim();
      else data.telefono = form.elements.telefono.value.trim();
      return data;
    };

    /* Borrador: se guarda en este navegador mientras escribe y se borra al enviar */
    var storage = {
      get: function () { try { return JSON.parse(localStorage.getItem(DRAFT_KEY)); } catch (e) { return null; } },
      set: function (v) { try { localStorage.setItem(DRAFT_KEY, JSON.stringify(v)); } catch (e) { /* sin almacenamiento: no pasa nada */ } },
      clear: function () { try { localStorage.removeItem(DRAFT_KEY); } catch (e) { /* idem */ } }
    };
    /* Se guarda en el navegador en cada cambio (al instante, para no perder nada si cierra)
       y se agenda la copia en el servidor */
    var saveDraft = function () {
      if (sent) return;
      var v = {
        necesidad: Array.prototype.map.call(form.querySelectorAll('[name="necesidad"]:checked'), function (c) { return c.value; }),
        preferencia: preferencia()
      };
      var hasContent = v.necesidad.length > 0;
      FIELDS.forEach(function (k) { v[k] = form.elements[k].value; if (v[k].trim()) hasContent = true; });
      if (hasContent) {
        storage.set({ v: v, t: Date.now(), id: draftId });
        scheduleServerSave();
      } else {
        storage.clear();
      }
    };

    /* Copia del borrador en el servidor: 1,5 s después de que deja de escribir,
       al cambiar de paso y al salir de la página */
    var serverTimer = null;
    var serverPending = false;
    var draftPayload = function () {
      var datos = collect();
      datos.telefono = form.elements.telefono.value.trim();
      datos.email = form.elements.email.value.trim();
      return JSON.stringify({ id: draftId, paso: current + 1, datos: datos });
    };
    var sendServerDraft = function (useBeacon) {
      clearTimeout(serverTimer);
      if (!serverPending || sent || sending) return;
      serverPending = false;
      var body = draftPayload();
      if (useBeacon && navigator.sendBeacon) {
        navigator.sendBeacon(DRAFT_ENDPOINT, new Blob([body], { type: "application/json" }));
        return;
      }
      fetch(DRAFT_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json" }, body: body, keepalive: true })
        .catch(function () { serverPending = true; }); /* se reintenta en el próximo cambio */
    };
    var scheduleServerSave = function () {
      serverPending = true;
      clearTimeout(serverTimer);
      serverTimer = setTimeout(sendServerDraft, 1500);
    };
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") sendServerDraft(true);
    });
    window.addEventListener("pagehide", function () { sendServerDraft(true); });
    var restoreDraft = function () {
      var d = storage.get();
      if (!d || !d.v) return false;
      if (Date.now() - d.t > DRAFT_DAYS * 864e5) { storage.clear(); return false; }
      if (d.id && /^[0-9a-f-]{36}$/i.test(d.id)) draftId = d.id;
      var restored = false;
      (d.v.necesidad || []).forEach(function (val) {
        var box = form.querySelector('[name="necesidad"][value="' + String(val).replace(/"/g, "") + '"]');
        if (box) { box.checked = true; restored = true; }
      });
      FIELDS.forEach(function (k) { if (d.v[k]) { form.elements[k].value = d.v[k]; restored = true; } });
      var radio = form.querySelector('[name="preferencia"][value="' + String(d.v.preferencia || "").replace(/"/g, "") + '"]');
      if (radio) radio.checked = true;
      return restored;
    };

    form.addEventListener("input", function (e) {
      var t = e.target;
      if (t.name === "necesidad") setError("necesidad", "");
      else if (t.name === "preferencia") syncContact();
      else if (t.getAttribute("aria-invalid") === "true") setError(t.name, "");
      if (alertBox && !alertBox.hidden && !form.querySelector('.form__step[data-step="2"] [aria-invalid="true"]')) alertBox.hidden = true;
      saveDraft();
    });

    form.addEventListener("click", function (e) {
      if (e.target.closest("[data-next]")) { if (validate(current)) { showStep(current + 1, true); sendServerDraft(false); } }
      else if (e.target.closest("[data-prev]")) showStep(current - 1, true);
    });

    document.getElementById("form-draft-clear").addEventListener("click", function () {
      form.reset();
      storage.clear();
      clearTimeout(serverTimer);
      serverPending = false;
      draftId = nuevoId();
      ["necesidad", "nombre", "telefono", "email"].forEach(function (n) { setError(n, ""); });
      if (alertBox) alertBox.hidden = true;
      draftBox.hidden = true;
      syncContact();
      showStep(0, false);
      form.querySelector('[name="necesidad"]').focus();
    });

    var setSending = function (on) {
      sending = on;
      submitBtn.disabled = on;
      submitBtn.classList.toggle("is-loading", on);
      submitLabel.textContent = on ? "Enviando…" : "Enviar pedido";
      if (on) form.setAttribute("aria-busy", "true");
      else form.removeAttribute("aria-busy");
    };

    var finish = function (data) {
      sent = true;
      storage.clear();
      steps.forEach(function (s) { s.hidden = true; });
      draftBox.hidden = true;
      var how = data.preferencia === "Mail" ? "Te escribimos por mail" : data.preferencia === "Llamada" ? "Te llamamos" : "Te escribimos por WhatsApp";
      document.getElementById("form-done-text").textContent = how + " en 1 día hábil";
      var nombre = (data.nombre || "").split(/\s+/)[0];
      document.getElementById("form-done-title").textContent = nombre ? "Gracias, " + nombre + "." : "Gracias.";
      doneBox.hidden = false;
      doneBox.focus();
      /* Medición de conversiones (Google Analytics 4 o Tag Manager, si están instalados) */
      var necesidad = (data.necesidad || []).join(", ");
      if (typeof window.gtag === "function") window.gtag("event", "generate_lead", { formulario: "presupuesto", necesidad: necesidad });
      else if (window.dataLayer && window.dataLayer.push) window.dataLayer.push({ event: "generate_lead", formulario: "presupuesto", necesidad: necesidad });
    };

    var fail = function (code) {
      setSending(false);
      statusText.textContent = code === "datos"
        ? "Revisá los datos e intentá de nuevo."
        : "Probá de nuevo en un momento.";
      statusBox.hidden = false;
    };

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (sent || sending) return;
      if (current < steps.length - 1) { if (validate(current)) showStep(current + 1, true); return; }
      if (!validate(0)) { showStep(0, true); validate(0); return; }
      if (!validate(current)) return;
      statusBox.hidden = true;

      var data = collect();
      if (form.elements.web.value) { finish(data); return; } /* trampa para bots: no se envía nada */

      setSending(true);
      clearTimeout(serverTimer);
      serverPending = false;
      var payload = Object.assign({ web: "", ms: Date.now() - startedAt, pagina: location.href, borrador_id: draftId }, data);
      var ctrl = "AbortController" in window ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);
      fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(payload),
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (!r.ok || !j.ok) throw j;
          finish(data);
        });
      }).catch(function (err) {
        fail(err && err.error);
      }).then(function () { clearTimeout(timer); });
    });

    if (restoreDraft()) draftBox.hidden = false;
    /* Los enlaces "Presupuestar" de cada servicio llegan con ?servicio=… y dejan marcada esa opción */
    var servicio = new URLSearchParams(location.search).get("servicio");
    form.querySelectorAll('[name="necesidad"]').forEach(function (box) {
      if (box.value === servicio) box.checked = true;
    });
    syncContact();
    showStep(0, false);
  }
})();
