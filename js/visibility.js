(function () {
  function tr(text){ return window.GFC && window.GFC.t ? window.GFC.t(text) : text; }
  var ROUTES = {
    sedes: "/sedes",
    plantilla: "/plantilla",
    nosotras: "/nosotras",
    patrocinadores: "/patrocinadores",
    beneficios: "/beneficios",
    eventos: "/eventos",
    torneos: "/torneos",
    members: "/members",
    tienda: "/tienda"
  };

  function normalizePath(href) {
    var path = String(href || "").split("#")[0].split("?")[0].trim();
    if (!path || path === "/" || path === "/index.html" || path === "index.html") return "/";
    if (path.charAt(0) !== "/") path = "/" + path.replace(/^\.\//, "");
    if (path.toLowerCase().slice(-5) === ".html") path = path.slice(0, -5);
    if (path.toLowerCase() === "/gfccaliadmin") return "/GFCCaliAdmin";
    return path;
  }

  function currentPath() {
    return normalizePath(location.pathname);
  }

  function hideLink(anchor) {
    var shop = anchor.closest(".nav-shop");
    if (shop) {
      shop.hidden = true;
      return;
    }
    var item = anchor.closest("li");
    if (item) {
      item.hidden = true;
      return;
    }
    anchor.hidden = true;
  }

  function showMaintenancePreviewBanner() {
    if (document.querySelector("[data-maintenance-preview]")) return;
    document.body.classList.add("is-maintenance-preview");
    var banner = document.createElement("div");
    banner.className = "maintenance-preview-banner";
    banner.setAttribute("data-maintenance-preview", "");
    banner.setAttribute("role", "status");
    banner.innerHTML = "<strong>" + tr("Sitio en mantenimiento") + "</strong><span>" + tr("Vista de administración") + "</span>";
    document.body.insertBefore(banner, document.body.firstChild);
  }

  function apply(settings) {
    if (settings && settings.maintenance === true) showMaintenancePreviewBanner();
    var pages = settings && settings.pages;
    if (!pages) return;
    var hidden = {};
    Object.keys(ROUTES).forEach(function (key) {
      if (pages[key] && pages[key].visible === false) hidden[ROUTES[key]] = true;
    });
    document.querySelectorAll("a[href]").forEach(function (anchor) {
      var path = normalizePath(anchor.getAttribute("href") || "");
      if (hidden[path]) hideLink(anchor);
    });
    var here = currentPath();
    if (!hidden[here]) return;
    var main = document.querySelector("main");
    if (!main) return;
    main.innerHTML = '<div class="wrap"><p class="index">Guerreras FC</p><h1>' + tr("Esta sección no está disponible") + '</h1><p>' + tr("El club ocultó esta parte del sitio.") + '</p><p><a class="btn" href="/">' + tr("Volver al inicio") + '</a></p></div>';
  }

  fetch("/data/site-settings.json", { cache: "no-store" })
    .then(function (response) { return response.ok ? response.json() : null; })
    .then(function (settings) {
      apply(settings);
      installAnalytics(settings);
    })
    .catch(function () {});

  function validGoogleId(value) {
    return /^G-[A-Z0-9]{4,16}$/.test(String(value || "").trim().toUpperCase());
  }

  function validPixelId(value) {
    return /^\d{5,20}$/.test(String(value || "").replace(/\s+/g, ""));
  }

  function installGoogle(measurementId) {
    if (window.gtag) return;
    var id = String(measurementId).trim().toUpperCase();
    var script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
    document.head.appendChild(script);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", id);
  }

  function installFacebook(pixelId) {
    if (window.fbq) return;
    var pixel = String(pixelId).replace(/\s+/g, "");
    var queue = function () {
      if (queue.callMethod) queue.callMethod.apply(queue, arguments);
      else queue.queue.push(arguments);
    };
    queue.push = queue;
    queue.loaded = true;
    queue.version = "2.0";
    queue.queue = [];
    window.fbq = queue;
    if (!window._fbq) window._fbq = queue;
    var script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    var first = document.getElementsByTagName("script")[0];
    if (first && first.parentNode) first.parentNode.insertBefore(script, first);
    else document.head.appendChild(script);
    window.fbq("init", pixel);
    window.fbq("track", "PageView");
  }

  function installAnalytics(settings) {
    var analytics = settings && settings.analytics;
    if (!analytics) return;
    if (analytics.googleOn === true && validGoogleId(analytics.googleId)) installGoogle(analytics.googleId);
    if (analytics.facebookOn === true && validPixelId(analytics.facebookId)) installFacebook(analytics.facebookId);
  }
})();
