/**
 * NEXO Sports — Live Auto-Sync Engine (HTTP/HTTPS + Graceful Safari file:// Fallback)
 * Fetches data/live-feed.json updated by GitHub Actions every 10 minutes (or any live endpoint).
 */
(function () {
  const DEFAULT_CONFIG = {
    feedUrl: "data/live-feed.json",
    pollSeconds: 60,
    enabled: true
  };

  window.NEXO_LIVE_CONFIG = Object.assign({}, DEFAULT_CONFIG, window.NEXO_LIVE_CONFIG || {});
  const cfg = window.NEXO_LIVE_CONFIG;

  let remaining = cfg.pollSeconds;
  let lastUpdated = null;
  let mode = "local"; // "live" | "local" | "syncing" | "error"
  let timerId = null;

  function getLang() {
    try {
      return (window.localStorage && window.localStorage.getItem("nexo_lang")) || "ar";
    } catch (e) {
      return "ar";
    }
  }

  function formatTime(iso) {
    if (!iso) return "";
    try {
      const d = new Date(iso);
      return new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false
      }).format(d);
    } catch (e) {
      return "";
    }
  }

  function renderStatus() {
    const badge = document.getElementById("nexoLiveBadge");
    const meta = document.getElementById("nexoLiveMeta");
    const btn = document.getElementById("nexoLiveRefreshBtn");
    if (!badge || !meta) return;

    const isAr = getLang() === "ar";
    badge.className = "nexo-live-badge is-" + mode;

    if (mode === "live") {
      badge.textContent = isAr ? "مباشر • محدّث" : "LIVE • SYNCED";
    } else if (mode === "syncing") {
      badge.textContent = isAr ? "جاري التحديث..." : "SYNCING...";
    } else if (mode === "error") {
      badge.textContent = isAr ? "وضع احتياطي" : "FALLBACK";
    } else {
      badge.textContent = isAr ? "وضع محلي" : "LOCAL MODE";
    }

    if (lastUpdated) {
      meta.textContent = isAr
        ? `آخر تحديث: ${formatTime(lastUpdated)} • التالي خلال ${remaining}ث`
        : `Updated: ${formatTime(lastUpdated)} • Next in ${remaining}s`;
    } else if (mode === "local") {
      meta.textContent = isAr
        ? "جاهز للتحديث التلقائي فور النشر على GitHub + Firebase"
        : "Auto-sync activates automatically once hosted on GitHub + Firebase";
    } else {
      meta.textContent = isAr ? `فحص تلقائي كل ${cfg.pollSeconds}ث` : `Auto-check every ${cfg.pollSeconds}s`;
    }

    if (btn) btn.textContent = isAr ? "تحديث الآن" : "Refresh";
  }

  function applyFeedPayload(payload) {
    if (!payload || typeof payload !== "object") return false;
    let changed = false;

    if (Array.isArray(payload.matches) && payload.matches.length > 0 && typeof window.nexoApplyLiveData === "function") {
      window.nexoApplyLiveData(payload);
      changed = true;
    }

    if (payload.updatedAt) {
      lastUpdated = payload.updatedAt;
    } else {
      lastUpdated = new Date().toISOString();
    }
    return changed;
  }

  function isHttpOrigin() {
    try {
      return window.location && (window.location.protocol === "http:" || window.location.protocol === "https:");
    } catch (e) {
      return false;
    }
  }

  function fetchLiveFeed() {
    if (!cfg.enabled) return;
    if (!isHttpOrigin()) {
      mode = "local";
      renderStatus();
      return;
    }
    if (typeof fetch !== "function") {
      mode = "local";
      renderStatus();
      return;
    }

    mode = "syncing";
    renderStatus();

    const url = cfg.feedUrl + (cfg.feedUrl.indexOf("?") >= 0 ? "&" : "?") + "t=" + Date.now();
    fetch(url, { cache: "no-store" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        applyFeedPayload(data);
        mode = "live";
        remaining = cfg.pollSeconds;
        renderStatus();
      })
      .catch(function () {
        mode = "error";
        remaining = cfg.pollSeconds;
        renderStatus();
      });
  }

  function injectBar() {
    const tickerInner = document.querySelector(".nexo-ticker-inner");
    if (!tickerInner || document.getElementById("nexoLiveStrip")) return;

    const strip = document.createElement("div");
    strip.id = "nexoLiveStrip";
    strip.className = "nexo-live-strip";
    strip.innerHTML =
      '<span id="nexoLiveBadge" class="nexo-live-badge is-local">وضع محلي</span>' +
      '<span id="nexoLiveMeta" class="nexo-live-meta"></span>' +
      '<button id="nexoLiveRefreshBtn" class="nexo-live-refresh" type="button">تحديث الآن</button>';

    const parent = tickerInner.parentElement;
    if (parent && parent.parentElement) {
      const wrap = document.createElement("div");
      wrap.className = "nexo-container";
      wrap.appendChild(strip);
      parent.insertAdjacentElement("afterend", wrap);
    }

    document.getElementById("nexoLiveRefreshBtn")?.addEventListener("click", function () {
      remaining = cfg.pollSeconds;
      if (isHttpOrigin()) {
        fetchLiveFeed();
      } else {
        if (typeof window.nexoRefreshAll === "function") window.nexoRefreshAll();
        lastUpdated = new Date().toISOString();
        renderStatus();
      }
    });

    document.getElementById("langToggle")?.addEventListener("click", function () {
      setTimeout(renderStatus, 30);
    });
  }

  function startLoop() {
    if (timerId) clearInterval(timerId);
    timerId = setInterval(function () {
      if (!isHttpOrigin()) return;
      remaining -= 1;
      if (remaining <= 0) {
        fetchLiveFeed();
      } else {
        renderStatus();
      }
    }, 1000);
  }

  function init() {
    injectBar();
    renderStatus();
    if (isHttpOrigin()) {
      fetchLiveFeed();
    }
    startLoop();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.nexoLiveSync = {
    refreshNow: fetchLiveFeed,
    renderStatus: renderStatus
  };
})();
