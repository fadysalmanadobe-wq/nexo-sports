/**
 * NEXO Tactics Lab — Interactive Transition Steps, Bigger Pitch, Lineup Polls & Fan Predictions
 */

(function () {
  const VOTES_KEY = "nexo_tactics_votes_v1";

  function safeGet(key, fallback) {
    try {
      const val = window.localStorage && window.localStorage.getItem(key);
      return val !== null && val !== undefined ? val : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function safeSet(key, val) {
    try {
      if (window.localStorage) window.localStorage.setItem(key, val);
    } catch (e) {}
  }
  function safeRemove(key) {
    try {
      if (window.localStorage) window.localStorage.removeItem(key);
    } catch (e) {}
  }

  function loadVotes() {
    try {
      const raw = safeGet(VOTES_KEY, "");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") return parsed;
      }
    } catch (e) {}
    return { outcomes: {}, scorers: {}, exact: {}, lineups: {} };
  }

  const state = {
    lang: safeGet("nexo_lang", "ar"),
    team: "arsenal",
    phase: "base",
    step: 0,
    playTimer: null,
    votes: loadVotes(),
    draftScores: {
      "ars-mun": [2, 1],
      "dep-rma": [1, 3],
      "ata-nap": [2, 1]
    }
  };

  function persistVotes() {
    safeSet(VOTES_KEY, JSON.stringify(state.votes));
  }

  function cloudCount(docId, fieldKey) {
    if (window.nexoVotesCloud && typeof window.nexoVotesCloud.getCount === "function") {
      return window.nexoVotesCloud.getCount(docId, fieldKey);
    }
    return 0;
  }

  function cloudDelta(docId, deltas) {
    if (window.nexoVotesCloud && typeof window.nexoVotesCloud.applyDelta === "function") {
      window.nexoVotesCloud.applyDelta(docId, deltas);
    }
  }

  function updateSyncBadge() {
    const el = document.getElementById("voteSyncNote");
    if (!el) return;
    const isAr = state.lang === "ar";
    const st = (window.nexoVotesCloud && window.nexoVotesCloud.getStatus()) || "local";
    if (st === "live") {
      el.textContent = isAr
        ? "تصويت مباشر مشترك عبر Firebase Firestore"
        : "Live crowd voting via Firebase Firestore";
      el.style.borderColor = "rgba(34, 197, 94, 0.55)";
      el.style.color = "#86efac";
    } else {
      el.textContent = isAr
        ? "حفظ محلي • فعّل Firestore لجمع أصوات كل الزوار"
        : "Local mode • Enable Firestore for live crowd totals";
      el.style.borderColor = "rgba(245, 158, 11, 0.42)";
      el.style.color = "";
    }
  }


  // Interactive Juventus 3-0 Roma (79') Transition Steps
  const JUVE_STEPS = [
    {
      ball: [122, 252],
      ar: "الخطوة 1: افتكاك بريمر النظيف على حافة منطقة جزاء يوفنتوس أنهى ضغط روما وفتح مساحة التحول فوراً.",
      en: "Step 1: Bremer's clean recovery on the edge of Juventus' box breaks Roma's attack and triggers the transition."
    },
    {
      ball: [488, 190],
      ar: "الخطوة 2: تمريرة طولية سريعة تجاوزت خط وسط روما نحو نيك فولتماده الذي هيأ الكرة بلمسة واحدة للمساحة الفاضية.",
      en: "Step 2: A direct long ball bypasses Roma's midfield to Nick Woltemade, who lays it off into open space."
    },
    {
      ball: [705, 198],
      ar: "الخطوة 3 (79'): فرانسيسكو كونسيساو انطلق بسرعة، تصدى سفيلار لتسديدته الأولى ثم تابعها كونسيساو بالشباك (3-0).",
      en: "Step 3 (79'): Francisco Conceição bursts through; Svilar parries the first effort before Conceição buries the rebound (3-0)."
    }
  ];

  // Head-to-head Lineup Battles linked directly to the pitch!
  const LINEUP_DUELS = [
    {
      id: "ars-rb",
      team: "arsenal",
      playerSlot: 1,
      labelAr: "أرسنال • الظهير الأيمن الأساسي",
      labelEn: "Arsenal • Starting Right-Back",
      a: { id: "timber", num: "12", name: "Timber", ar: "تيمبر", en: "Timber", subAr: "انضمام دفاعي", subEn: "Inverted CB" },
      b: { id: "white", num: "4", name: "White", ar: "بن وايت", en: "Ben White", subAr: "عرض هجومي", subEn: "Overlapping RB" }
    },
    {
      id: "utd-cm",
      team: "utd",
      playerSlot: 5,
      labelAr: "مانشستر يونايتد • محور الوسط",
      labelEn: "Man United • Midfield Pivot",
      a: { id: "mainoo", num: "37", name: "Mainoo", ar: "ماينو", en: "Mainoo", subAr: "مراوغة وضغط", subEn: "Press resistant" },
      b: { id: "tielemans", num: "8", name: "Tielemans", ar: "تيليمانس", en: "Tielemans", subAr: "تمريرات طولية", subEn: "Long passer" }
    },
    {
      id: "utd-rw",
      team: "utd",
      playerSlot: 7,
      labelAr: "مانشستر يونايتد • الجناح الأيمن",
      labelEn: "Man United • Right Winger",
      a: { id: "mount", num: "7", name: "Mount", ar: "ماونت", en: "Mount", subAr: "ضغط عكسي", subEn: "Counter-press" },
      b: { id: "rashford", num: "10", name: "Rashford", ar: "راشفورد", en: "Rashford", subAr: "سرعة بالمرتدات", subEn: "Pace in behind" }
    }
  ];

  const LINEUPS = {
    arsenal: {
      isUtd: false,
      labelAr: "أرسنال — تشكيلة متوقعة 4-2-3-1 (المتصدر)",
      labelEn: "Arsenal — Projected 4-2-3-1 (Leaders)",
      players: [
        { num: "22", name: "Raya", roleAr: "حارس مرمى • بناء من الخلف", roleEn: "GK • Build-up", base: [8, 50], atk: [12, 50] },
        { num: "12", name: "Timber", roleAr: "ظهير أيمن ينضم كمدافع ثالث", roleEn: "RB • Tucks into back 3", base: [24, 18], atk: [28, 25] },
        { num: "2", name: "Saliba", roleAr: "قلب دفاع مركزي", roleEn: "CB • Central anchor", base: [22, 38], atk: [28, 50] },
        { num: "6", name: "Gabriel", roleAr: "قلب دفاع • تهديد بالكرات الثابتة", roleEn: "CB • Set-piece threat", base: [22, 62], atk: [28, 75] },
        { num: "33", name: "Calafiori", roleAr: "ظهير متقدم يعطي عرض هجومي", roleEn: "LB • Overlapping width", base: [24, 82], atk: [48, 86] },
        { num: "41", name: "Rice", roleAr: "ارتكاز • 4 صناعات بآخر 10 مباريات", roleEn: "CM • 4 assists in last 10", key: true, base: [42, 38], atk: [47, 38] },
        { num: "39", name: "Guimarães", roleAr: "محور وسط متقدم وضبط إيقاع", roleEn: "CM • Tempo controller", base: [42, 62], atk: [47, 62] },
        { num: "20", name: "Madueke", roleAr: "جناح أيمن بديل ساكا المصاب", roleEn: "RW • Covers injured Saka", key: true, base: [65, 16], atk: [76, 14] },
        { num: "8", name: "Ødegaard", roleAr: "صانع ألعاب • مفتاح التمرير بالعمق", roleEn: "CAM • Half-space creator", key: true, base: [62, 50], atk: [70, 34] },
        { num: "11", name: "Tzolis", roleAr: "جناح أيسر يقطع للداخل", roleEn: "LW • Inside forward", base: [65, 84], atk: [72, 67] },
        { num: "29", name: "Havertz", roleAr: "مهاجم متكامل يسحب قلبي الدفاع", roleEn: "ST • Drops & links play", key: true, base: [82, 50], atk: [85, 48] }
      ]
    },
    utd: {
      isUtd: true,
      labelAr: "مانشستر يونايتد — تشكيلة متوقعة 4-2-3-1 (المركز 19)",
      labelEn: "Man United — Projected 4-2-3-1 (19th)",
      players: [
        { num: "1", name: "Lammens", roleAr: "حارس مرمى", roleEn: "GK", base: [8, 50], atk: [12, 50] },
        { num: "20", name: "Dalot", roleAr: "ظهير أيمن يندفع للهجوم", roleEn: "RB • Attacking outlet", base: [24, 18], atk: [44, 14] },
        { num: "5", name: "Maguire", roleAr: "قائد خط الدفاع", roleEn: "CB • Aerial leader", base: [22, 38], atk: [27, 38] },
        { num: "26", name: "Heaven", roleAr: "مدافع شاب لتعويض غياب يورو", roleEn: "CB • Covers injured Yoro", base: [22, 62], atk: [27, 62] },
        { num: "23", name: "Shaw", roleAr: "ظهير أيسر دفاعي متوازن", roleEn: "LB • Balanced defender", base: [24, 82], atk: [33, 80] },
        { num: "37", name: "Mainoo", roleAr: "ارتكاز • خروج بالكرة تحت الضغط", roleEn: "CM • Press resistance", key: true, base: [42, 40], atk: [46, 40] },
        { num: "18", name: "Santos", roleAr: "لاعب وسط دفاعي • تغطية المساحات", roleEn: "CM • Shielding defense", base: [42, 60], atk: [46, 60] },
        { num: "7", name: "Mount", roleAr: "وسط هجومي يضغط على الارتكاز", roleEn: "RW/AM • Pressing trigger", base: [62, 18], atk: [72, 28] },
        { num: "8", name: "Fernandes", roleAr: "صانع ألعاب • أهم مصدر فرص ليونايتد", roleEn: "CAM • Primary creator", key: true, base: [60, 50], atk: [68, 52] },
        { num: "13", name: "Dorgu", roleAr: "جناح أيسر سريع للمرتدات", roleEn: "LW • Transition runner", base: [62, 82], atk: [74, 84] },
        { num: "19", name: "Mbeumo", roleAr: "مهاجم متقدم • أخطر مسدد في يونايتد", roleEn: "ST • Top shot threat", key: true, base: [82, 50], atk: [85, 46] }
      ]
    }
  };

  const PREDICTIONS = [
    {
      id: "ars-mun",
      pillAr: "الدوري الإنجليزي • 16:30 UTC",
      pillEn: "Premier League • 16:30 UTC",
      homeAr: "أرسنال",
      homeEn: "Arsenal",
      awayAr: "مانشستر يونايتد",
      awayEn: "Man United",
      nexoHome: 3,
      nexoAway: 1,
      noteAr: "أرسنال المتصدر (9 انتصارات بآخر 10 مباريات على ملعبه) ضد يونايتد في المركز 19 مع غيابات دفاعية وهزائم متتالية خارج أرضه.",
      noteEn: "Leaders Arsenal (9 wins in last 10 home games) vs 19th-placed Man United struggling with away losses and defensive injuries.",
      scorers: [
        { id: "havertz", ar: "هافيرتز", en: "Havertz" },
        { id: "odegaard", ar: "أوديغارد", en: "Ødegaard" },
        { id: "madueke", ar: "مادويكي", en: "Madueke" },
        { id: "rice", ar: "رايس", en: "Rice" },
        { id: "mbeumo", ar: "مبيومو", en: "Mbeumo" },
        { id: "bruno", ar: "فيرنانديز", en: "Fernandes" }
      ]
    },
    {
      id: "dep-rma",
      pillAr: "الدوري الإسباني • 20:00 UTC",
      pillEn: "La Liga • 20:00 UTC",
      homeAr: "ديبورتيفو لاكورونيا",
      homeEn: "Deportivo",
      awayAr: "ريال مدريد",
      awayEn: "Real Madrid",
      nexoHome: 1,
      nexoAway: 3,
      noteAr: "توقّع فوز ريال مدريد 3 مقابل 1 لديبورتيفو: فريق مورينيو فاز بآخر 10 مواجهات بينهما، بينما يشكّل أوباميانغ تهديداً وحيداً على المرتدات.",
      noteEn: "Projected Real Madrid win (3-1): Mourinho's side have won the last 10 meetings; Aubameyang leads Deportivo's counter threat.",
      scorers: [
        { id: "mbappe", ar: "مبابي (15 هدف)", en: "Mbappé (15 goals)" },
        { id: "aubameyang", ar: "أوباميانغ", en: "Aubameyang" },
        { id: "rma-mid", ar: "وسط / هجوم آخر للريال", en: "Other Real Madrid player" },
        { id: "dep-other", ar: "لاعب آخر لديبورتيفو", en: "Other Deportivo player" }
      ]
    },
    {
      id: "ata-nap",
      pillAr: "الدوري الإيطالي • 19:45 UTC",
      pillEn: "Serie A • 19:45 UTC",
      homeAr: "أتالانتا",
      homeEn: "Atalanta",
      awayAr: "نابولي",
      awayEn: "Napoli",
      nexoHome: 2,
      nexoAway: 1,
      noteAr: "أتالانتا (ساري، 22 نقطة) يدخل بزخم أفضل من نابولي (أليغري، 20 نقطة) الخارج للتو من كأس إيطاليا بركلات الترجيح.",
      noteEn: "Atalanta (Sarri, 22 pts) carry fresher momentum than Napoli (Allegri, 20 pts) after Coppa Italia elimination on penalties.",
      scorers: [
        { id: "ata-fw", ar: "مهاجم أتالانتا", en: "Atalanta forward" },
        { id: "ata-mid", ar: "وسط / جناح أتالانتا", en: "Atalanta winger/mid" },
        { id: "nap-fw", ar: "مهاجم نابولي", en: "Napoli forward" },
        { id: "set-piece", ar: "كرة ثابتة / مدافع", en: "Set-piece / defender" }
      ]
    }
  ];

  const MOMENTUM = [
    {
      matchAr: "روما × يوفنتوس",
      matchEn: "AS Roma vs Juventus",
      scoreAr: "روما 0 - 3 يوفنتوس",
      scoreEn: "Roma 0 - 3 Juventus",
      events: [
        { min: 18, type: "goal", ar: "18' هدف كولو مواني — تقدم مبكر ليوفنتوس في الأوليمبيكو", en: "18' Kolo Muani opens scoring for Juventus" },
        { min: 42, type: "goal", ar: "42' هدف فولتماده من ركلة جزاء قبل الاستراحة", en: "42' Woltemade converts penalty" },
        { min: 79, type: "goal", ar: "79' هدف كونسيساو بعد افتكاك بريمر ومرتدة مباشرة", en: "79' Conceição finishes direct counter sparked by Bremer" }
      ]
    },
    {
      matchAr: "القادسية × الأهلي السعودي",
      matchEn: "Al Qadsiah vs Al Ahli Saudi",
      scoreAr: "القادسية 0 - 2 الأهلي",
      scoreEn: "Al Qadsiah 0 - 2 Al Ahli",
      events: [
        { min: 35, type: "goal", ar: "أبو بكر سيدي كينتيه (20 عاماً) — أصغر هداف وأول غامبي يسجل بتاريخ السوبر السعودي", en: "Abubakar Sidi Kinteh (20) becomes youngest scorer in Saudi Super Cup history" },
        { min: 89, type: "red", ar: "89' بطاقة حمراء لكريستوفر بونسو باه لاعب القادسية", en: "89' Red card for Al Qadsiah's Christopher Bonsu Baah" }
      ]
    },
    {
      matchAr: "ليفربول × توتنهام هوتسبير",
      matchEn: "Liverpool vs Tottenham",
      scoreAr: "ليفربول 2 - 1 توتنهام",
      scoreEn: "Liverpool 2 - 1 Tottenham",
      events: [
        { min: 30, type: "goal", ar: "ثنائية كودي غاكبو حسمت الكفة لصالح ليفربول في أنفيلد", en: "Cody Gakpo double powers Liverpool at Anfield" },
        { min: 88, type: "goal", ar: "تصديات حاسمة من أليسون في الدقائق الأخيرة تؤمن الفوز", en: "Crucial late saves from Alisson preserve 2-1 victory" }
      ]
    }
  ];

  function setJuveStep(idx) {
    state.step = idx;
    const info = JUVE_STEPS[idx];
    const seg1 = document.getElementById("seg1");
    const seg2 = document.getElementById("seg2");
    const ball = document.getElementById("ballMarker");
    const cap = document.getElementById("juveCaption");

    if (seg1) {
      seg1.classList.remove("is-active");
      if (idx >= 1) {
        if (typeof seg1.getBoundingClientRect === "function") void seg1.getBoundingClientRect();
        seg1.classList.add("is-active");
      }
    }
    if (seg2) {
      seg2.classList.remove("is-active");
      if (idx >= 2) {
        if (typeof seg2.getBoundingClientRect === "function") void seg2.getBoundingClientRect();
        seg2.classList.add("is-active");
      }
    }
    if (ball) {
      ball.setAttribute("transform", `translate(${info.ball[0]}, ${info.ball[1]})`);
    }
    if (cap) {
      cap.textContent = state.lang === "ar" ? info.ar : info.en;
    }

    document.querySelectorAll("[data-step]").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.getAttribute("data-step")) === idx);
    });
  }

  function playAllJuve() {
    if (state.playTimer) clearInterval(state.playTimer);
    setJuveStep(0);
    let current = 0;
    state.playTimer = setInterval(() => {
      current += 1;
      if (current >= JUVE_STEPS.length) {
        clearInterval(state.playTimer);
        state.playTimer = null;
        return;
      }
      setJuveStep(current);
    }, 1450);
  }

  function getActivePlayersForTeam(teamKey) {
    const baseList = LINEUPS[teamKey].players.map((p) => Object.assign({}, p));
    LINEUP_DUELS.forEach((duel) => {
      if (duel.team !== teamKey) return;
      const pick = state.votes.lineups[duel.id];
      if (!pick) return;
      const chosen = pick === "b" ? duel.b : duel.a;
      if (baseList[duel.playerSlot]) {
        baseList[duel.playerSlot].num = chosen.num;
        baseList[duel.playerSlot].name = chosen.name;
        baseList[duel.playerSlot].roleAr = `${chosen.ar} — اختيارك بالتصويت (${chosen.subAr})`;
        baseList[duel.playerSlot].roleEn = `${chosen.en} — Your poll pick (${chosen.subEn})`;
        baseList[duel.playerSlot].key = true;
      }
    });
    return baseList;
  }

  function renderPitch() {
    const pitch = document.getElementById("splitPitch");
    const label = document.getElementById("pitchLabel");
    const roleBar = document.getElementById("roleBar");
    if (!pitch) return;
    const data = LINEUPS[state.team];
    const players = getActivePlayersForTeam(state.team);
    if (label) label.textContent = state.lang === "ar" ? data.labelAr : data.labelEn;
    if (roleBar) {
      roleBar.textContent =
        state.lang === "ar"
          ? "مرّر أو اضغط على أي لاعب لمعرفة دوره التكتيكي — تصويتك بالأسفل يحدث التشكيلة مباشرة!"
          : "Hover or tap any player for tactical role — your poll votes below update the XI live!";
    }

    const linesHtml = `
      <div class="tac-pitch-line-mid"></div>
      <div class="tac-pitch-circle"></div>
      <div class="tac-pitch-box-l"></div>
      <div class="tac-pitch-box-r"></div>
    `;

    const playersHtml = players
      .map((p, i) => {
        const coords = state.phase === "base" ? p.base : p.atk;
        return `
          <div class="tac-player${data.isUtd ? " is-utd" : ""}${p.key ? " is-key" : ""}" data-pidx="${i}" style="left:${coords[0]}%;top:${coords[1]}%;">
            <span class="tac-player-dot">${p.num}</span>
            <span class="tac-player-name">${p.name}</span>
          </div>`;
      })
      .join("");

    pitch.innerHTML = linesHtml + playersHtml;

    pitch.querySelectorAll(".tac-player").forEach((el) => {
      const showRole = () => {
        const p = players[Number(el.getAttribute("data-pidx"))];
        if (roleBar && p) {
          roleBar.textContent = `${p.name} (#${p.num}) — ${state.lang === "ar" ? p.roleAr : p.roleEn}`;
        }
      };
      el.addEventListener("mouseenter", showRole);
      el.addEventListener("click", showRole);
    });
  }

  function renderLineupPolls() {
    const wrap = document.getElementById("lineupPolls");
    if (!wrap) return;
    const isAr = state.lang === "ar";
    wrap.innerHTML = LINEUP_DUELS.map((d) => {
      const pick = state.votes.lineups[d.id] || null;
      const cA = cloudCount("lineup_" + d.id, "a");
      const cB = cloudCount("lineup_" + d.id, "b");
      const total = cA + cB;
      const pctA = total > 0 ? Math.round((cA / total) * 100) : (pick === "a" ? 100 : pick === "b" ? 0 : 50);
      const pctB = total > 0 ? 100 - pctA : (pick === "b" ? 100 : pick === "a" ? 0 : 50);
      const statusText = pick
        ? isAr
          ? `صوتك: ${pick === "a" ? d.a.ar : d.b.ar} (تحدثت بالملعب)`
          : `Voted: ${pick === "a" ? d.a.en : d.b.en} (live on pitch)`
        : isAr
          ? "اختر مين يبدأ أساسياً"
          : "Pick who starts";

      return `
        <div class="tac-duel-card">
          <div class="tac-duel-label">${isAr ? d.labelAr : d.labelEn}</div>
          <div class="tac-duel-btns">
            <button type="button" class="tac-duel-btn${pick === "a" ? " is-voted" : ""}" data-duel="${d.id}" data-pick="a">
              ${isAr ? d.a.ar : d.a.en}
              <span>${isAr ? d.a.subAr : d.a.subEn}</span>
            </button>
            <button type="button" class="tac-duel-btn${pick === "b" ? " is-voted" : ""}" data-duel="${d.id}" data-pick="b">
              ${isAr ? d.b.ar : d.b.en}
              <span>${isAr ? d.b.subAr : d.b.subEn}</span>
            </button>
          </div>
          <div class="tac-duel-bar">
            <div class="tac-duel-bar-a" style="width:${pctA}%"></div>
            <div class="tac-duel-bar-b" style="width:${pctB}%"></div>
          </div>
          <div class="tac-duel-meta">
            <span>${statusText}</span>
            <span>${total > 0 ? (cA + " / " + cB) : (pick ? "100%" : "0 / 0")}</span>
          </div>
        </div>
      `;
    }).join("");

    wrap.querySelectorAll("[data-duel]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const duelId = btn.getAttribute("data-duel");
        const pick = btn.getAttribute("data-pick");
        const prev = state.votes.lineups[duelId] || null;
        if (prev !== pick) {
          const deltas = {};
          if (prev) deltas[prev] = -1;
          deltas[pick] = 1;
          state.votes.lineups[duelId] = pick;
          persistVotes();
          cloudDelta("lineup_" + duelId, deltas);
        }
        const duelObj = LINEUP_DUELS.find((x) => x.id === duelId);
        if (duelObj && state.team !== duelObj.team) {
          state.team = duelObj.team;
          document.querySelectorAll("[data-team]").forEach((b) => {
            b.classList.toggle("active", b.getAttribute("data-team") === state.team);
          });
        }
        renderLineupPolls();
        renderPitch();
      });
    });
  }

  function renderPredictions() {
    const grid = document.getElementById("predGrid");
    if (!grid) return;
    const isAr = state.lang === "ar";

    grid.innerHTML = PREDICTIONS.map((m) => {
      const home = isAr ? m.homeAr : m.homeEn;
      const away = isAr ? m.awayAr : m.awayEn;
      const outPick = state.votes.outcomes[m.id] || null;
      const cH = cloudCount("match_" + m.id, "home");
      const cD = cloudCount("match_" + m.id, "draw");
      const cA = cloudCount("match_" + m.id, "away");
      const totalOut = cH + cD + cA;
      const homePct = totalOut > 0 ? Math.round((cH / totalOut) * 100) : (outPick === "home" ? 100 : 0);
      const drawPct = totalOut > 0 ? Math.round((cD / totalOut) * 100) : (outPick === "draw" ? 100 : 0);
      const awayPct = totalOut > 0 ? Math.max(0, 100 - homePct - drawPct) : (outPick === "away" ? 100 : 0);
      const barH = (totalOut > 0 || outPick) ? homePct : 33.3;
      const barD = (totalOut > 0 || outPick) ? drawPct : 33.4;
      const barA = (totalOut > 0 || outPick) ? awayPct : 33.3;

      const pickedScorers = Array.isArray(state.votes.scorers[m.id]) ? state.votes.scorers[m.id] : [];
      const savedExact = state.votes.exact[m.id] || null;
      const draft = state.draftScores[m.id] || [m.nexoHome, m.nexoAway];

      const scorersHtml = m.scorers
        .map((s) => {
          const picked = pickedScorers.includes(s.id);
          return `<button type="button" class="tac-scorer-chip${picked ? " is-picked" : ""}" data-mid="${m.id}" data-sid="${s.id}">
            <span>${isAr ? s.ar : s.en}</span>
            <small>${cloudCount("scorers_" + m.id, s.id) > 0 ? cloudCount("scorers_" + m.id, s.id) : (picked ? "✓" : "+")}</small>
          </button>`;
        })
        .join("");

      const savedMsg = savedExact
        ? isAr
          ? `تم حفظ توقعك: ${home} ${savedExact[0]} ضد ${savedExact[1]} ${away}`
          : `Saved: ${home} ${savedExact[0]} - ${savedExact[1]} ${away}`
        : "";

      return `
        <article class="tac-pred-card">
          <span class="nexo-pill">${isAr ? m.pillAr : m.pillEn}</span>
          <div class="tac-scoreboard">
            <div class="tac-sb-team">
              <span class="tac-sb-name">${home}</span>
              <span class="tac-sb-score">${m.nexoHome}</span>
            </div>
            <span class="tac-sb-vs">${isAr ? "ضد" : "vs"}</span>
            <div class="tac-sb-team">
              <span class="tac-sb-name">${away}</span>
              <span class="tac-sb-score">${m.nexoAway}</span>
            </div>
          </div>
          <p style="margin:0;color:var(--nexo-text-secondary);font-size:0.84rem;">${isAr ? m.noteAr : m.noteEn}</p>

          <!-- 1. Outcome Vote -->
          <div class="tac-vote-block">
            <div class="tac-vote-title">
              <span>${isAr ? "مين بتتوقع يفوز؟" : "Who wins?"}</span>
              <span class="tac-vote-count">${totalOut > 0 ? (totalOut + (isAr ? " صوت" : " votes")) : (outPick ? (isAr ? "تم تسجيل صوتك" : "Vote recorded") : (isAr ? "صوّت الآن" : "Vote now"))}</span>
            </div>
            <div class="tac-outcome-opts">
              <button type="button" class="tac-outcome-btn${outPick === "home" ? " is-voted" : ""}" data-out-match="${m.id}" data-out-pick="home">
                <span>${home}</span>
                <span class="tac-outcome-pct">${(totalOut > 0 || outPick) ? homePct + "%" : "—"}</span>
              </button>
              <button type="button" class="tac-outcome-btn${outPick === "draw" ? " is-voted" : ""}" data-out-match="${m.id}" data-out-pick="draw">
                <span>${isAr ? "تعادل" : "Draw"}</span>
                <span class="tac-outcome-pct">${(totalOut > 0 || outPick) ? drawPct + "%" : "—"}</span>
              </button>
              <button type="button" class="tac-outcome-btn${outPick === "away" ? " is-voted" : ""}" data-out-match="${m.id}" data-out-pick="away">
                <span>${away}</span>
                <span class="tac-outcome-pct">${(totalOut > 0 || outPick) ? awayPct + "%" : "—"}</span>
              </button>
            </div>
            <div class="tac-mini-bar">
              <div class="tac-mini-seg-home" style="width:${barH}%"></div>
              <div class="tac-mini-seg-draw" style="width:${barD}%"></div>
              <div class="tac-mini-seg-away" style="width:${barA}%"></div>
            </div>
          </div>

          <!-- 2. Exact Score Picker -->
          <div class="tac-vote-block">
            <div class="tac-vote-title">
              <span>${isAr ? "توقّع النتيجة الدقيقة" : "Pick exact score"}</span>
            </div>
            <div class="tac-picker-row">
              <div class="tac-picker-team">
                <span class="tac-picker-name">${home}</span>
                <div class="tac-stepper">
                  <button type="button" data-score-adj="${m.id}" data-side="0" data-delta="-1" aria-label="-">-</button>
                  <span>${draft[0]}</span>
                  <button type="button" data-score-adj="${m.id}" data-side="0" data-delta="1" aria-label="+">+</button>
                </div>
              </div>
              <span class="tac-sb-vs">${isAr ? "ضد" : "vs"}</span>
              <div class="tac-picker-team">
                <span class="tac-picker-name">${away}</span>
                <div class="tac-stepper">
                  <button type="button" data-score-adj="${m.id}" data-side="1" data-delta="-1" aria-label="-">-</button>
                  <span>${draft[1]}</span>
                  <button type="button" data-score-adj="${m.id}" data-side="1" data-delta="1" aria-label="+">+</button>
                </div>
              </div>
            </div>
            <button type="button" class="tac-score-submit${savedExact ? " is-saved" : ""}" data-score-save="${m.id}">
              ${savedExact ? (isAr ? "تحديث توقع النتيجة" : "Update exact score") : (isAr ? "سجّل توقعك" : "Submit score")}
            </button>
            <div class="tac-score-saved">${savedMsg}</div>
          </div>

          <!-- 3. Expected Goalscorers Vote -->
          <div class="tac-vote-block">
            <div class="tac-vote-title">
              <span>${isAr ? "مين بتتوقع يسجل؟" : "Expected goalscorers"}</span>
              <span class="tac-vote-count">${pickedScorers.length} ${isAr ? "مختار" : "picked"}</span>
            </div>
            <div class="tac-scorer-grid">${scorersHtml}</div>
          </div>
        </article>
      `;
    }).join("");

    grid.querySelectorAll("[data-out-match]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mid = btn.getAttribute("data-out-match");
        const pick = btn.getAttribute("data-out-pick");
        const prev = state.votes.outcomes[mid] || null;
        if (prev !== pick) {
          const deltas = {};
          if (prev) deltas[prev] = -1;
          deltas[pick] = 1;
          state.votes.outcomes[mid] = pick;
          persistVotes();
          cloudDelta("match_" + mid, deltas);
        }
        renderPredictions();
      });
    });

    grid.querySelectorAll("[data-score-adj]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mid = btn.getAttribute("data-score-adj");
        const side = Number(btn.getAttribute("data-side"));
        const delta = Number(btn.getAttribute("data-delta"));
        const cur = state.draftScores[mid] ? state.draftScores[mid].slice() : [0, 0];
        cur[side] = Math.max(0, Math.min(9, cur[side] + delta));
        state.draftScores[mid] = cur;
        renderPredictions();
      });
    });

    grid.querySelectorAll("[data-score-save]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mid = btn.getAttribute("data-score-save");
        state.votes.exact[mid] = (state.draftScores[mid] || [0, 0]).slice();
        persistVotes();
        renderPredictions();
      });
    });

    grid.querySelectorAll("[data-sid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mid = btn.getAttribute("data-mid");
        const sid = btn.getAttribute("data-sid");
        const list = Array.isArray(state.votes.scorers[mid]) ? state.votes.scorers[mid].slice() : [];
        const idx = list.indexOf(sid);
        const deltas = {};
        if (idx >= 0) { list.splice(idx, 1); deltas[sid] = -1; }
        else { list.push(sid); deltas[sid] = 1; }
        state.votes.scorers[mid] = list;
        persistVotes();
        cloudDelta("scorers_" + mid, deltas);
        renderPredictions();
      });
    });
  }

  function renderMomentum() {
    const wrap = document.getElementById("momentumList");
    if (!wrap) return;
    wrap.innerHTML = MOMENTUM.map((m, i) => {
      const pins = m.events
        .map(
          (ev, j) =>
            `<button type="button" class="tac-event-pin${ev.type === "red" ? " is-red" : ""}" style="left:${Math.min(96, Math.max(4, (ev.min / 90) * 100))}%;" data-mi="${i}" data-ei="${j}" title="${ev.min}'"></button>`
        )
        .join("");
      const firstNote = state.lang === "ar" ? m.events[0].ar : m.events[0].en;
      return `
        <div class="tac-momentum-row">
          <div class="tac-momentum-top">
            <span>${state.lang === "ar" ? m.matchAr : m.matchEn}</span>
            <span class="nexo-pill">${state.lang === "ar" ? m.scoreAr : m.scoreEn}</span>
          </div>
          <div class="tac-timeline-bar">
            <div class="tac-timeline-fill"></div>
            ${pins}
          </div>
          <div id="momNote-${i}" class="tac-event-note">${firstNote}</div>
        </div>`;
    }).join("");

    wrap.querySelectorAll(".tac-event-pin").forEach((pin) => {
      const show = () => {
        const mi = Number(pin.getAttribute("data-mi"));
        const ei = Number(pin.getAttribute("data-ei"));
        const noteEl = document.getElementById("momNote-" + mi);
        if (noteEl) {
          const ev = MOMENTUM[mi].events[ei];
          noteEl.textContent = state.lang === "ar" ? ev.ar : ev.en;
        }
      };
      pin.addEventListener("mouseenter", show);
      pin.addEventListener("click", show);
    });
  }


  const TAC_I18N = {
    ar: {
      pageTitle: "NEXO | لوحة التكتيك التفاعلية وتوقعات وتصويت الجمهور",
      navNews: "الأخبار",
      navRomano: "مكتب رومانو",
      navMatches: "المباريات",
      navTactics: "لوحة التكتيك",
      heroTitle: "لوحة التكتيك التفاعلية وتصويت الجمهور",
      heroSub: "تحكم خطوة بخطوة في مرتدة يوفنتوس الحاسمة، صوّت على التشكيلة الأساسية وتابع التغيير فوراً على الملعب، وشارك توقعاتك للنتائج والهدافين.",
      backHome: "رجوع للرئيسية",
      juveTitle: "مختبر المرتدات التفاعلي: يوفنتوس 3 - 0 روما (79')",
      autoPlay: "تشغيل تلقائي",
      step0Title: "1. افتكاك بريمر",
      step0Sub: "حافة منطقة الجزاء",
      step1Title: "2. تمهيد فولتماده",
      step1Sub: "كسر خط الوسط",
      step2Title: "3. هدف كونسيساو",
      step2Sub: "الدقيقة 79' (3-0)",
      momTitle: "نبض لحظات أمس الحاسمة",
      momHint: "اضغط على النقطة",
      pitchTitle: "ملعب التشكيلة التفاعلي — قمة أرسنال × مانشستر يونايتد",
      teamArsenal: "أرسنال",
      teamUtd: "مانشستر يونايتد",
      phaseBase: "تنظيم 4-2-3-1",
      phaseAtk: "تحوّل هجومي 3-2-5",
      arsIntelTitle: "تشكيلة أرسنال المتوقعة قبل الإعلان الرسمي",
      arsIntelBadge: "غيابات مؤثرة",
      arsIntelText: "<strong>ساكا</strong> مصاب (خارج القائمة) • <strong>زوبيمندي</strong> محل شك — مادويكي ورايس وغيماريش يعوّضون الأدوار.",
      utdIntelTitle: "تشكيلة مانشستر يونايتد المتوقعة",
      utdIntelBadge: "أزمة إصابات",
      utdIntelText: "<strong>يورو، أوغارتي، باليبا، شيشكو</strong> خارج القائمة • شكوك حول دي ليخت وليساندرو وكونيا.",
      lineupPollTitle: "صوّت على التشكيلة الأساسية — مين لازم يبدأ؟",
      lineupPollHint: "اختيارك يحدّث الملعب مباشرة",
      predHeading: "توقعات قمم اليوم وتصويت الجمهور (20 ديسمبر 2026)",
      predSub: "توقّع الفائز، سجّل النتيجة الدقيقة، واختر مسجلي الأهداف المحتملين",
      resetVotes: "تصفير أصواتي"
    },
    en: {
      pageTitle: "NEXO | Interactive Tactics Lab & Fan Polls",
      navNews: "News",
      navRomano: "Romano Desk",
      navMatches: "Matches",
      navTactics: "Tactics Lab",
      heroTitle: "Interactive Tactics Lab & Fan Polls",
      heroSub: "Step through Juventus' decisive counter-attack, vote on the starting XI and watch the pitch update live, and submit your score & goalscorer picks.",
      backHome: "Back to Home",
      juveTitle: "Counter-Attack Lab: Juventus 3 - 0 AS Roma (79')",
      autoPlay: "Auto Play",
      step0Title: "1. Bremer Recovery",
      step0Sub: "Edge of penalty box",
      step1Title: "2. Woltemade Layoff",
      step1Sub: "Midfield bypass",
      step2Title: "3. Conceição Goal",
      step2Sub: "79th min (3-0)",
      momTitle: "Yesterday's Key Moments",
      momHint: "Tap any pin",
      pitchTitle: "Interactive Lineup Pitch — Arsenal vs Man United",
      teamArsenal: "Arsenal",
      teamUtd: "Man United",
      phaseBase: "Shape 4-2-3-1",
      phaseAtk: "Attacking 3-2-5",
      arsIntelTitle: "Arsenal Projected XI (Pre-Official)",
      arsIntelBadge: "Key Absences",
      arsIntelText: "<strong>Saka</strong> injured (out) • <strong>Zubimendi</strong> doubtful — Madueke, Rice & Guimarães cover key roles.",
      utdIntelTitle: "Man United Projected XI",
      utdIntelBadge: "Injury Crisis",
      utdIntelText: "<strong>Yoro, Ugarte, Baleba, Šeško</strong> out • De Ligt, Lisandro Martínez & Cunha doubtful.",
      lineupPollTitle: "Vote on the Starting XI — Who Should Start?",
      lineupPollHint: "Your vote updates the pitch live",
      predHeading: "Today's Marquee Predictions & Fan Polls (20 Dec 2026)",
      predSub: "Pick the winner, submit your exact score, and vote on expected goalscorers",
      resetVotes: "Reset My Votes"
    }
  };

  function applyStaticI18n() {
    const t = TAC_I18N[state.lang] || TAC_I18N.ar;
    document.title = t.pageTitle;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      if (t[k] !== undefined) el.textContent = t[k];
    });
    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const k = el.getAttribute("data-i18n-html");
      if (t[k] !== undefined) el.innerHTML = t[k];
    });
  }

  function applyLang() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
    const btn = document.getElementById("langToggle");
    if (btn) btn.textContent = state.lang === "ar" ? "EN" : "عربي";
    applyStaticI18n();
    renderPitch();
    renderLineupPolls();
    renderPredictions();
    renderMomentum();
    setJuveStep(state.step);
    updateSyncBadge();
  }

  function bind() {
    document.getElementById("langToggle")?.addEventListener("click", () => {
      state.lang = state.lang === "ar" ? "en" : "ar";
      safeSet("nexo_lang", state.lang);
      applyLang();
    });

    document.getElementById("replayPathBtn")?.addEventListener("click", playAllJuve);

    document.getElementById("resetVotesBtn")?.addEventListener("click", () => {
      state.votes = { outcomes: {}, scorers: {}, exact: {}, lineups: {} };
      state.draftScores = { "ars-mun": [2, 1], "dep-rma": [1, 3], "ata-nap": [2, 1] };
      safeRemove(VOTES_KEY);
      renderLineupPolls();
      renderPredictions();
      renderPitch();
    });

    document.querySelectorAll("[data-step]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.playTimer) {
          clearInterval(state.playTimer);
          state.playTimer = null;
        }
        setJuveStep(Number(btn.getAttribute("data-step")));
      });
    });

    document.querySelectorAll("[data-team]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.team = btn.getAttribute("data-team");
        document.querySelectorAll("[data-team]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderPitch();
      });
    });

    document.querySelectorAll("[data-phase]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.phase = btn.getAttribute("data-phase");
        document.querySelectorAll("[data-phase]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderPitch();
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      bind();
      applyLang();
      playAllJuve();
    });
  } else {
    bind();
    applyLang();
    playAllJuve();
    if (window.nexoVotesCloud && typeof window.nexoVotesCloud.init === "function") {
      window.nexoVotesCloud.init(function () {
        renderLineupPolls();
        renderPredictions();
        updateSyncBadge();
      });
    }
  }
})();
