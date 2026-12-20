/**
 * NEXO Sports — Editorial Newsroom, Romano Desk & Match Center Engine
 */

(function () {
  function safeGetLang() {
    try {
      return window.localStorage && window.localStorage.getItem("nexo_lang") || "ar";
    } catch (e) {
      return "ar";
    }
  }

  function safeSetLang(val) {
    try {
      if (window.localStorage) window.localStorage.setItem("nexo_lang", val);
    } catch (e) {}
  }

  let browserTz = "UTC";
  try {
    browserTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch (e) {
    browserTz = "UTC";
  }

  const state = {
    lang: safeGetLang(),
    day: "today",
    sort: "importance",
    league: "all",
    tz: browserTz
  };

  const I18N = {
    ar: {
      navNews: "الأخبار",
      navRomano: "مكتب رومانو",
      navMatches: "المباريات",
      navTactics: "لوحة التكتيك",
      romanoPill: "MARKET RADAR • فابريزيو رومانو",
      romanoBannerTitle: "مكتب رومانو — متابعة سوق الانتقالات",
      romanoBannerSub: "تمييز واضح بين الصفقة المؤكدة والاستفسارات الأولية بدون أخبار مزيّفة.",
      langBtn: "EN",
      tickerLabel: "آخر الأخبار",
      newsHeading: "أبرز الأخبار الرياضية",
      newsSub: "تغطية شاملة لنتائج أمس وأخبار اليوم في أوروبا والعرب وأفريقيا",
      readMore: "اقرأ الخبر",
      romanoHeading: "مكتب رومانو",
      romanoSub: "آخر تحديثات سوق الانتقالات من فابريزيو رومانو مع تمييز الرسمي عن المحادثات الأولية",
      matchesHeading: "جدول المباريات والنتائج",
      matchesSub: "نتائج أمس (19 ديسمبر)، مباريات اليوم (20 ديسمبر)، وغداً (21 ديسمبر) بتوقيت بلدك التلقائي",
      tabYesterday: "أمس — النتائج",
      tabToday: "اليوم",
      tabTomorrow: "غداً",
      sortImportance: "الأهم",
      sortTime: "الوقت",
      tzLabel: "توقيتك:",
      tzAuto: "تلقائي",
      tzBrazil: "البرازيل (ساو باولو)",
      tzLondon: "لندن",
      tzRiyadh: "الرياض",
      tzCairo: "القاهرة",
      tzTokyo: "طوكيو",
      statusFT: "انتهت",
      statusUPCOMING: "قادمة",
      hotMatch: "قمة",
      dayShiftNext: "اليوم التالي",
      dayShiftPrev: "اليوم السابق",
      showingMatches: (n, tz) => `عرض ${n} مباراة • بتوقيت ${tz}`,
      noMatches: "لا توجد مباريات مطابقة لهذا الدوري في اليوم المحدد.",
      footerNote: "جميع الحقوق محفوظة © 2026 NEXO — تغطية رياضية موثقة."
    },
    en: {
      navNews: "News",
      navRomano: "Romano Desk",
      navMatches: "Matches",
      navTactics: "Tactics Lab",
      romanoPill: "MARKET RADAR • FABRIZIO ROMANO",
      romanoBannerTitle: "Romano Desk — Transfer Market Radar",
      romanoBannerSub: "Clear distinction between confirmed deals and early exploratory talks.",
      langBtn: "عربي",
      tickerLabel: "LATEST",
      newsHeading: "Top Sports News",
      newsSub: "Verified headlines covering Europe, Arab, and African football",
      readMore: "Read story",
      romanoHeading: "Romano Desk",
      romanoSub: "Latest Fabrizio Romano market updates separating confirmed deals from early talks",
      matchesHeading: "Matches & Results",
      matchesSub: "Yesterday's results (Dec 19), today's slate (Dec 20), and tomorrow (Dec 21) in your local timezone",
      tabYesterday: "Yesterday (FT)",
      tabToday: "Today",
      tabTomorrow: "Tomorrow",
      sortImportance: "Importance",
      sortTime: "Time",
      tzLabel: "Timezone:",
      tzAuto: "Auto",
      tzBrazil: "Brazil (Sao Paulo)",
      tzLondon: "London",
      tzRiyadh: "Riyadh",
      tzCairo: "Cairo",
      tzTokyo: "Tokyo",
      statusFT: "FT",
      statusUPCOMING: "Upcoming",
      hotMatch: "Marquee",
      dayShiftNext: "+1 day",
      dayShiftPrev: "-1 day",
      showingMatches: (n, tz) => `Showing ${n} matches • Timezone: ${tz}`,
      noMatches: "No fixtures match this league on the selected day.",
      footerNote: "© 2026 NEXO Sports — Verified sports journalism."
    }
  };

  function getTzLabel(tz) {
    try {
      const timeStr = new Intl.DateTimeFormat("en-GB", {
        timeZone: tz,
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      }).format(new Date());
      return `${tz} (${timeStr})`;
    } catch {
      return tz;
    }
  }

  function formatKickoff(utcIso, tz) {
    const date = new Date(utcIso);
    const timeStr = new Intl.DateTimeFormat("en-GB", {
      timeZone: tz,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).format(date);

    const utcDay = date.getUTCDate();
    const localDay = Number(
      new Intl.DateTimeFormat("en-US", { timeZone: tz, day: "numeric" }).format(date)
    );
    let shiftLabel = "";
    if (localDay !== utcDay) {
      const diff = localDay - utcDay;
      if (diff === 1 || diff < -15) shiftLabel = I18N[state.lang].dayShiftNext;
      else if (diff === -1 || diff > 15) shiftLabel = I18N[state.lang].dayShiftPrev;
    }
    return { timeStr, shiftLabel };
  }

  function applyStaticTranslations() {
    const t = I18N[state.lang];
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (typeof t[key] === "string") el.textContent = t[key];
    });

    const tzSelect = document.getElementById("tzSelect");
    if (tzSelect) {
      tzSelect.options[0].textContent = `${t.tzAuto} — ${getTzLabel(browserTz)}`;
      tzSelect.options[1].textContent = t.tzBrazil;
      tzSelect.options[2].textContent = t.tzLondon;
      tzSelect.options[3].textContent = t.tzRiyadh;
      tzSelect.options[4].textContent = t.tzCairo;
      tzSelect.options[5].textContent = t.tzTokyo;
    }
  }

  function buildAutoResultTickerItems() {
    const all = window.NEXO_LIVE_MATCHES || [];
    const highlights = all
      .filter((m) => m.day === "today" && (m.status === "LIVE" || m.status === "FT") && m.score)
      .sort((a, b) => (a.status === "LIVE" ? -1 : 1) - (b.status === "LIVE" ? -1 : 1) || (b.importance || 0) - (a.importance || 0))
      .slice(0, 6);
    return highlights.map((m) => {
      const parts = String(m.score).split("-").map((s) => s.trim());
      const hS = parts[0] !== undefined ? parts[0] : "0";
      const aS = parts[1] !== undefined ? parts[1] : "0";
      const arLabel = m.status === "LIVE" ? "مباشر" : "انتهت";
      const enLabel = m.status === "LIVE" ? "LIVE" : "FT";
      return {
        ar: `${arLabel}: ${m.homeAr} ${hS} - ${aS} ${m.awayAr} (${m.leagueAr})`,
        en: `${enLabel}: ${m.homeEn} ${hS} - ${aS} ${m.awayEn} (${m.leagueEn})`
      };
    });
  }

  function renderTicker() {
    const el = document.getElementById("tickerTrack");
    if (!el) return;
    const autoItems = buildAutoResultTickerItems();
    const combined = autoItems.concat(NEXO_TICKER);
    el.innerHTML = combined.map(
      (item) => `<span class="nexo-ticker-item"><span class="nexo-ticker-dot"></span>${state.lang === "ar" ? item.ar : item.en}</span>`
    ).join("");
  }

  function openNewsModal(item) {
    const backdrop = document.getElementById("articleModal");
    if (!backdrop) return;
    document.getElementById("modalTag").textContent = state.lang === "ar" ? item.categoryAr : item.categoryEn;
    document.getElementById("modalTitle").textContent = state.lang === "ar" ? item.titleAr : item.titleEn;
    document.getElementById("modalDate").textContent = state.lang === "ar" ? item.timeAr : item.timeEn;
    document.getElementById("modalBody").textContent = state.lang === "ar" ? item.bodyAr : item.bodyEn;
    backdrop.classList.add("open");
  }

  function buildTodayResultsNewsCard() {
    const all = window.NEXO_LIVE_MATCHES || [];
    const results = all
      .filter((m) => m.day === "today" && (m.status === "LIVE" || m.status === "FT") && m.score)
      .sort((a, b) => (a.status === "LIVE" ? -1 : 1) - (b.status === "LIVE" ? -1 : 1) || (b.importance || 0) - (a.importance || 0))
      .slice(0, 6);
    if (!results.length) return null;

    const arLines = results.map((m) => {
      const tag = m.status === "LIVE" ? "مباشر" : "انتهت";
      return `${tag}: ${m.homeAr} ${m.score} ${m.awayAr} (${m.leagueAr})`;
    });
    const enLines = results.map((m) => {
      const tag = m.status === "LIVE" ? "LIVE" : "FT";
      return `${tag}: ${m.homeEn} ${m.score} ${m.awayEn} (${m.leagueEn})`;
    });
    return {
      id: "n-live-today",
      categoryAr: "تحديث تلقائي • اليوم",
      categoryEn: "Auto-Updated • Today",
      timeAr: "نتائج اليوم أولاً بأول",
      timeEn: "Today's Live & FT Scores",
      titleAr: "أحدث نتائج مباريات اليوم المباشرة والنهائية",
      titleEn: "Latest Live & Final Results Today",
      excerptAr: arLines.slice(0, 3).join(" • "),
      excerptEn: enLines.slice(0, 3).join(" • "),
      bodyAr: arLines.join("\n"),
      bodyEn: enLines.join("\n")
    };
  }

  function renderNews() {
    const heroGrid = document.getElementById("newsHeroGrid");
    const rowGrid = document.getElementById("newsRowGrid");
    if (!heroGrid || !rowGrid) return;
    const t = I18N[state.lang];

    const lead = NEXO_NEWS.find((n) => n.featured);
    const sides = NEXO_NEWS.filter((n) => n.side);
    const autoCard = buildTodayResultsNewsCard();
    const others = (autoCard ? [autoCard] : []).concat(NEXO_NEWS.filter((n) => !n.featured && !n.side));

    heroGrid.innerHTML = `
      <article class="nexo-lead-card" data-news-id="${lead.id}">
        <div class="nexo-lead-meta">
          <span class="nexo-pill">${state.lang === "ar" ? lead.categoryAr : lead.categoryEn}</span>
          <span class="nexo-news-date">${state.lang === "ar" ? lead.timeAr : lead.timeEn}</span>
        </div>
        <h1 class="nexo-lead-title">${state.lang === "ar" ? lead.titleAr : lead.titleEn}</h1>
        <p class="nexo-lead-excerpt">${state.lang === "ar" ? lead.excerptAr : lead.excerptEn}</p>
        <span class="nexo-read-link">${t.readMore}</span>
      </article>
      <div class="nexo-side-stack">
        ${sides
          .map(
            (s, idx) => `
          <article class="nexo-side-card${idx === 1 ? ' nexo-side-card-visual' : ''}" data-news-id="${s.id}">
            <div>
              <div class="nexo-lead-meta">
                <span class="nexo-pill">${state.lang === "ar" ? s.categoryAr : s.categoryEn}</span>
                <span class="nexo-news-date">${state.lang === "ar" ? s.timeAr : s.timeEn}</span>
              </div>
              <h3>${state.lang === "ar" ? s.titleAr : s.titleEn}</h3>
            </div>
            <p>${state.lang === "ar" ? s.excerptAr : s.excerptEn}</p>
          </article>`
          )
          .join("")}
      </div>
    `;

    rowGrid.innerHTML = others
      .map(
        (n) => `
        <article class="nexo-mini-news-card" data-news-id="${n.id}">
          <div class="nexo-lead-meta">
            <span class="nexo-pill">${state.lang === "ar" ? n.categoryAr : n.categoryEn}</span>
          </div>
          <h3>${state.lang === "ar" ? n.titleAr : n.titleEn}</h3>
          <p>${state.lang === "ar" ? n.excerptAr : n.excerptEn}</p>
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="nexo-news-date">${state.lang === "ar" ? n.timeAr : n.timeEn}</span>
            <span class="nexo-read-link">${t.readMore}</span>
          </div>
        </article>`
      )
      .join("");

    document.querySelectorAll("[data-news-id]").forEach((card) => {
      card.addEventListener("click", () => {
        const id = card.getAttribute("data-news-id");
        const found = id === "n-live-today" ? autoCard : NEXO_NEWS.find((x) => x.id === id);
        if (found) openNewsModal(found);
      });
    });
  }

  function renderRomanoDesk() {
    const grid = document.getElementById("romanoGrid");
    if (!grid) return;
    grid.innerHTML = NEXO_ROMANO_UPDATES.map(
      (item) => `
      <article class="nexo-romano-card">
        <div class="nexo-romano-top">
          <span class="nexo-pill">${state.lang === "ar" ? item.badgeAr : item.badgeEn}</span>
          <span class="nexo-romano-src" dir="ltr">${item.source}</span>
        </div>
        <h3>${state.lang === "ar" ? item.titleAr : item.titleEn}</h3>
        <p>${state.lang === "ar" ? item.summaryAr : item.summaryEn}</p>
      </article>`
    ).join("");
  }

  function renderLeagueFilters() {
    const container = document.getElementById("leagueFilters");
    if (!container) return;
    container.innerHTML = "";
    NEXO_LEAGUES.forEach((lg) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "nexo-league-pill" + (state.league === lg.id ? " active" : "");
      btn.textContent = state.lang === "ar" ? lg.ar : lg.en;
      btn.addEventListener("click", () => {
        state.league = lg.id;
        renderLeagueFilters();
        renderMatches();
      });
      container.appendChild(btn);
    });
  }

  const CLUB_BADGES = {
    "Liverpool": { code: "LIV", bg: "#c8102e" },
    "Tottenham": { code: "TOT", bg: "#132257" },
    "Arsenal": { code: "ARS", bg: "#ef0107" },
    "Man United": { code: "MUN", bg: "#da291c" },
    "Man City": { code: "MCI", bg: "#2b7fb8" },
    "Barcelona": { code: "BAR", bg: "#a50044" },
    "Real Madrid": { code: "RMA", bg: "#5b4b8a" },
    "Atlético Madrid": { code: "ATM", bg: "#cb3524" },
    "Juventus": { code: "JUV", bg: "#27272a" },
    "AS Roma": { code: "ROM", bg: "#8e1f2f" },
    "AC Milan": { code: "ACM", bg: "#b91c1c" },
    "Atalanta": { code: "ATA", bg: "#1e3a8a" },
    "Napoli": { code: "NAP", bg: "#0284c7" },
    "Leverkusen": { code: "B04", bg: "#b91c1c" },
    "RB Leipzig": { code: "RBL", bg: "#dc2626" },
    "Dortmund": { code: "BVB", bg: "#ca8a04" },
    "Al Ahli Saudi": { code: "AHL", bg: "#047857" },
    "Al Nassr": { code: "NSR", bg: "#ca8a04" },
    "Al Kholood": { code: "KHL", bg: "#991b1b" },
    "Al Qadsiah": { code: "QAD", bg: "#d97706" },
    "Al Ahly (EGY)": { code: "ASC", bg: "#dc2626" },
    "Raja Casablanca": { code: "RCA", bg: "#15803d" },
    "Zamalek": { code: "ZSC", bg: "#475569" },
    "USM Alger": { code: "USM", bg: "#b91c1c" },
    "CS Sfaxien": { code: "CSS", bg: "#3f3f46" },
    "MC Alger": { code: "MCA", bg: "#166534" },
    "Club Africain": { code: "CA", bg: "#dc2626" },
    "RS Berkane": { code: "RSB", bg: "#ea580c" },
    "Simba SC": { code: "SIM", bg: "#b91c1c" },
    "Young Africans": { code: "YNG", bg: "#15803d" },
    "Chelsea": { code: "CHE", bg: "#1d4ed8" },
    "Aston Villa": { code: "AVL", bg: "#7c2d12" }
  };

  function clubChip(teamEn, logoUrl) {
    const meta = CLUB_BADGES[teamEn] || {
      code: (teamEn || "FC").replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase() || "FC",
      bg: "#27272a"
    };
    if (logoUrl) {
      return `<img class="nexo-club-logo" src="${logoUrl}" alt="${teamEn}" loading="lazy" onerror="this.outerHTML='<span class=\'nexo-club-chip\' style=\'background:${meta.bg};\'>${meta.code}</span>'" />`;
    }
    return `<span class="nexo-club-chip" style="background:${meta.bg};">${meta.code}</span>`;
  }

  function renderMatches() {
    const list = document.getElementById("matchesList");
    const summary = document.getElementById("matchesSummary");
    if (!list || !summary) return;
    const t = I18N[state.lang];

    let items = (window.NEXO_LIVE_MATCHES || NEXO_MATCHES_PREVIEW).filter((m) => m.day === state.day);
    if (state.league !== "all") items = items.filter((m) => m.leagueId === state.league);

    if (state.sort === "importance") {
      items.sort((a, b) => b.importance - a.importance || new Date(a.kickoffUtc) - new Date(b.kickoffUtc));
    } else {
      items.sort((a, b) => new Date(a.kickoffUtc) - new Date(b.kickoffUtc) || b.importance - a.importance);
    }

    summary.textContent = t.showingMatches(items.length, state.tz);

    if (!items.length) {
      list.innerHTML = `<div class="nexo-empty-state">${t.noMatches}</div>`;
      return;
    }

    list.innerHTML = items
      .map((m) => {
        const { timeStr, shiftLabel } = formatKickoff(m.kickoffUtc, state.tz);
        const isFT = m.status === "FT";
        const isLive = m.status === "LIVE";
        const elapsedMin = (Date.now() - new Date(m.kickoffUtc).getTime()) / 60000;
        const isUnverifiedLive = !isFT && !isLive && elapsedMin >= 0 && elapsedMin <= 120;
        const isUnverifiedDone = !isFT && !isLive && elapsedMin > 120;
        const isHot = m.importance >= 94;
        let centerHtml;
        let centerDir = "";
        if (isFT || isLive) {
          const parts = String(m.score || "0 - 0").split("-").map((s) => s.trim());
          const homeScore = parts[0] !== undefined ? parts[0] : "0";
          const awayScore = parts[1] !== undefined ? parts[1] : "0";
          centerHtml = `<span class="nexo-score-num nexo-score-home">${homeScore}</span><span class="nexo-score-sep">-</span><span class="nexo-score-num nexo-score-away">${awayScore}</span>`;
        } else {
          centerDir = ' dir="ltr"';
          centerHtml = `${timeStr}${shiftLabel ? `<span class="nexo-day-shift">${shiftLabel}</span>` : ""}`;
        }
        const badgeText = isLive
          ? (state.lang === "ar" ? "مباشر الآن" : "LIVE")
          : isFT
            ? `${t.statusFT} • ${timeStr}`
            : isUnverifiedDone
              ? (state.lang === "ar" ? "انتهت • بانتظار النتيجة" : "FT • Pending")
              : isUnverifiedLive
                ? (state.lang === "ar" ? "جارية • بدون بث لحظي" : "In Play • No feed")
                : t.statusUPCOMING;
        const badgeClass = isLive
          ? "nexo-status-live"
          : (isFT || isUnverifiedDone)
            ? "nexo-status-ft"
            : isUnverifiedLive
              ? "nexo-status-live"
              : "nexo-status-upcoming";

        return `
          <article class="nexo-match-row${isHot ? " is-hot" : ""}${isLive ? " is-live" : ""}">
            <div>
              <span class="nexo-match-league-name">${state.lang === "ar" ? m.leagueAr : m.leagueEn}</span>
              <span class="nexo-match-round">${state.lang === "ar" ? m.roundAr : m.roundEn}</span>
            </div>
            <div class="nexo-match-fixture">
              <span class="nexo-team-wrap nexo-team-wrap-home"><span class="nexo-team nexo-team-home">${state.lang === "ar" ? m.homeAr : m.homeEn}</span>${clubChip(m.homeEn, m.homeLogo)}</span>
              <span class="nexo-score-box ${isFT || isLive ? "is-score" : "is-time"}"${centerDir}>${centerHtml}</span>
              <span class="nexo-team-wrap nexo-team-wrap-away">${clubChip(m.awayEn, m.awayLogo)}<span class="nexo-team nexo-team-away">${state.lang === "ar" ? m.awayAr : m.awayEn}</span></span>
            </div>
            <div class="nexo-match-status-col">
              <span class="nexo-status-badge ${badgeClass}">${badgeText}</span>
              <span class="nexo-importance-tag">${isHot ? `★ ${t.hotMatch}` : ""}</span>
            </div>
          </article>`;
      })
      .join("");
  }

  function bindEvents() {
    document.getElementById("langToggle")?.addEventListener("click", () => {
      state.lang = state.lang === "ar" ? "en" : "ar";
      safeSetLang(state.lang);
      refreshAll();
    });

    document.querySelectorAll(".nexo-day-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.day = btn.getAttribute("data-day");
        document.querySelectorAll(".nexo-day-tab").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderMatches();
      });
    });

    document.querySelectorAll(".nexo-sort-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.sort = btn.getAttribute("data-sort");
        document.querySelectorAll(".nexo-sort-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderMatches();
      });
    });

    document.getElementById("tzSelect")?.addEventListener("change", (e) => {
      state.tz = e.target.value === "auto" ? browserTz : e.target.value;
      renderMatches();
    });

    document.getElementById("modalCloseBtn")?.addEventListener("click", () => {
      document.getElementById("articleModal")?.classList.remove("open");
    });
    document.getElementById("articleModal")?.addEventListener("click", (e) => {
      if (e.target.id === "articleModal") e.currentTarget.classList.remove("open");
    });
  }

  function refreshAll() {
    applyStaticTranslations();
    renderTicker();
    renderNews();
    renderRomanoDesk();
    renderLeagueFilters();
    renderMatches();
  }


  window.nexoRefreshAll = refreshAll;
  function canonicalMatchKey(m) {
    // Use canonical Arabic team names (shared by both matches-data.js and update_live_feed.py)
    // so shortName differences like "Celta" vs "Celta Vigo" or "Atleti" vs "Atlético Madrid" NEVER duplicate.
    const h = String(m.homeAr || m.homeEn || "").replace(/\s+/g, "").toLowerCase();
    const a = String(m.awayAr || m.awayEn || "").replace(/\s+/g, "").toLowerCase();
    return (m.day || "") + "|" + h + "|" + a;
  }

  function mergeMatchLists(baseList, liveList) {
    const merged = [];
    const seen = {};

    // 1. Live matches always take highest priority (real scores, crests, LIVE/FT status)
    liveList.forEach((m) => {
      const key = canonicalMatchKey(m);
      if (!seen[key]) {
        merged.push(m);
        seen[key] = true;
      }
    });

    // 2. Add curated matches ONLY if not already present (preserves CAF / Saudi Super Cup & unmapped games)
    baseList.forEach((m) => {
      const key = canonicalMatchKey(m);
      if (!seen[key]) {
        merged.push(m);
        seen[key] = true;
      }
    });

    return merged;
  }

  window.nexoApplyLiveData = function (payload) {
    if (payload && Array.isArray(payload.matches) && payload.matches.length > 0) {
      window.NEXO_LIVE_MATCHES = mergeMatchLists(NEXO_MATCHES_PREVIEW, payload.matches);
    }
    refreshAll();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      bindEvents();
      refreshAll();
    });
  } else {
    bindEvents();
    refreshAll();
  }
})();
