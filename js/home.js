(function () {
  var band = document.querySelector("[data-sponsor-marquee]");
  var track = band && band.querySelector(".sponsor-track");

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function logo(sponsor) {
    var src = "/api/sponsors/media?id=" + encodeURIComponent(sponsor.id) + "&file=" + encodeURIComponent(sponsor.photo);
    var name = sponsor.name || "Patrocinador";
    return "<a href=\"patrocinadores.html\" aria-label=\"" + escapeHtml(name) + ", ver patrocinadores\"><img src=\"" + escapeHtml(src) + "\" alt=\"\"></a>";
  }

  if (band && track) {
    fetch("/api/sponsors", { cache: "no-store" })
      .then(function (response) { return response.ok ? response.json() : null; })
      .then(function (data) {
        var list = data && Array.isArray(data.sponsors) ? data.sponsors.filter(function (item) { return item && item.photo; }) : [];
        if (!list.length) return;
        var row = list.map(logo).join("");
        track.innerHTML = row + row;
        track.style.animationDuration = Math.max(80, list.length * 6) + "s";
        band.hidden = false;
      })
      .catch(function () {});
  }

  var aboutPhotos = document.querySelectorAll("[data-about-photo]");
  if (aboutPhotos.length) {
    fetch("/api/nosotras-photos", { cache: "no-store" })
      .then(function (response) { return response.ok ? response.json() : null; })
      .then(function (data) {
        var photos = data && data.photos ? data.photos : {};
        aboutPhotos.forEach(function (img) {
          var slot = img.getAttribute("data-about-photo");
          if (!photos[slot]) return;
          img.src = "/api/nosotras-photos/media?slot=" + encodeURIComponent(slot) + "&file=" + encodeURIComponent(photos[slot]);
        });
      })
      .catch(function () {});
  }

  var historyTimeline = document.querySelector("[data-history-timeline]");
  if (historyTimeline) {
    fetch("/api/history", { cache: "no-store" })
      .then(function (response) { return response.ok ? response.json() : null; })
      .then(function (data) {
        var list = data && Array.isArray(data.events) ? data.events : [];
        if (!list.length) {
          historyTimeline.innerHTML = "";
          return;
        }
        historyTimeline.innerHTML = list.map(function (item) {
          var year = String(item.date || "").slice(0, 4);
          if (!/^\d{4}$/.test(year)) return "";
          return "<li><button type=\"button\" class=\"year\" aria-pressed=\"false\">" + escapeHtml(year) + "</button><button type=\"button\" class=\"timeline-dot\" aria-label=\"Marcar " + escapeHtml(year) + "\" aria-pressed=\"false\"></button><p>" + escapeHtml(item.description || "") + "</p></li>";
        }).join("");
      })
      .catch(function () {});
  }

  fetch("/api/home-photos", { cache: "no-store" })
    .then(function (response) { return response.ok ? response.json() : null; })
    .then(function (data) {
      var photos = data && data.photos ? data.photos : {};
      Object.keys(photos).forEach(function (slot) {
        if (!photos[slot]) return;
        var img = document.querySelector("[data-home-photo=\"" + slot + "\"]");
        if (!img) return;
        img.src = "/api/home-photos/media?slot=" + encodeURIComponent(slot) + "&file=" + encodeURIComponent(photos[slot]);
        if (slot === "hero") img.style.objectPosition = "center center";
      });
    })
    .catch(function () {});
})();
