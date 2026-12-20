/**
 * NEXO Sports — Free Real-Time Live Feed Proxy (Cloudflare Worker)
 * Edge-caches responses for 60 seconds (100k req/day free tier, $0/month).
 *
 * Set these secrets via `wrangler secret put`:
 *   - FOOTBALL_DATA_API_KEY
 *   - API_FOOTBALL_KEY (optional, for Arab/African leagues)
 * Set allowed origin via wrangler.toml [vars] ALLOWED_ORIGIN if needed.
 */

const FD_LEAGUES = {
  PL: ["epl", "الدوري الإنجليزي", "Premier League", 76],
  PD: ["laliga", "الدوري الإسباني", "La Liga", 74],
  SA: ["seriea", "الدوري الإيطالي", "Serie A", 74],
  BL1: ["bundesliga", "الدوري الألماني", "Bundesliga", 72],
  CL: ["ucl", "دوري أبطال أوروبا", "Champions League", 92],
};

const AF_LEAGUES = {
  12: ["caf", "دوري أبطال أفريقيا", "CAF Champions League", 88],
  20: ["caf", "الكونفيدرالية الأفريقية", "CAF Confederation Cup", 84],
  514: ["saudisuper", "كأس السوبر السعودي", "Saudi Super Cup", 90],
  307: ["spl", "دوري روشن السعودي", "Saudi Pro League", 80],
};

const CLUB_AR = {
  Arsenal: "أرسنال", "Aston Villa": "أستون فيلا", Bournemouth: "بورنموث",
  Brentford: "برينتفورد", "Brighton Hove": "برايتون", Brighton: "برايتون",
  Chelsea: "تشيلسي", "Crystal Palace": "كريستال بالاس", Everton: "إيفرتون",
  Fulham: "فولهام", "Hull City": "هال سيتي", "Ipswich Town": "إيبسويتش تاون",
  "Leeds United": "ليدز يونايتد", Liverpool: "ليفربول", "Man City": "مانشستر سيتي",
  "Man United": "مانشستر يونايتد", Newcastle: "نيوكاسل يونايتد", Nottingham: "نوتنغهام فورست",
  "Nottm Forest": "نوتنغهام فورست", Sunderland: "سندرلاند", Tottenham: "توتنهام هوتسبير",
  Barça: "برشلونة", Barcelona: "برشلونة", "Real Madrid": "ريال مدريد",
  Atleti: "أتلتيكو مدريد", "Atlético Madrid": "أتلتيكو مدريد", Celta: "سيلتا فيغو",
  "Celta Vigo": "سيلتا فيغو", Deportivo: "ديبورتيفو لاكورونيا", "Sevilla FC": "إشبيلية",
  Sevilla: "إشبيلية", "Real Sociedad": "ريال سوسيداد", Valencia: "فالنسيا",
  Villarreal: "فياريال", Osasuna: "أوساسونا", Espanyol: "إسبانيول",
  Milan: "ميلان", "AC Milan": "ميلان", Inter: "إنتر ميلان", Juventus: "يوفنتوس",
  Roma: "روما", "AS Roma": "روما", Atalanta: "أتالانتا", Napoli: "نابولي",
  Fiorentina: "فيورنتينا", Bologna: "بولونيا", Genoa: "جنوى", Udinese: "أودينيزي",
  Bayern: "بايرن ميونخ", Dortmund: "بوروسيا دورتموند", "RB Leipzig": "لايبزيغ",
  Leverkusen: "باير ليفركوزن", Frankfurt: "آينتراخت فرانكفورت", Freiburg: "فرايبورغ",
  Stuttgart: "شتوتغارت", "Union Berlin": "أونيون برلين", Hoffenheim: "هوفنهايم",
  Schalke: "شالكه 04", "Schalke 04": "شالكه 04", "M'gladbach": "بوروسيا مونشنغلادباخ",
  "Al Ahly": "الأهلي المصري", "Al-Ahly": "الأهلي المصري", "Al Ahly SC": "الأهلي المصري",
  "Raja Casablanca": "الرجاء البيضاوي", "Raja Club Athletic": "الرجاء البيضاوي",
  "Raja CA": "الرجاء البيضاوي", Zamalek: "الزمالك", "USM Alger": "اتحاد العاصمة",
  "CS Sfaxien": "الصفاقسي التونسي", "Al-Ahli Jeddah": "الأهلي السعودي",
  "Al Ahli Saudi": "الأهلي السعودي", "Al-Nassr": "النصر السعودي", "Al Nassr": "النصر السعودي",
  "Al-Kholood": "الخلود", "Al Kholood": "الخلود", "Al-Qadisiyah": "القادسية",
  "Al Qadsiah": "القادسية", "Al-Hilal Saudi FC": "الهلال السعودي",
  "Al-Ittihad FC": "الاتحاد السعودي", "MC Alger": "مولودية الجزائر",
  "Club Africain": "الإفريقي التونسي", "RS Berkane": "نهضة بركان",
};

const TIER_1 = new Set([
  "Arsenal", "Liverpool", "Man City", "Man United", "Chelsea", "Tottenham",
  "Real Madrid", "Barça", "Barcelona", "Atleti", "Atlético Madrid",
  "Juventus", "Inter", "Milan", "AC Milan", "Napoli", "Roma", "AS Roma", "Atalanta",
  "Bayern", "Dortmund", "Leverkusen", "RB Leipzig",
]);

function classifyDay(utcIso, todayIso) {
  const d = String(utcIso || "").slice(0, 10);
  if (!d) return "today";
  if (d < todayIso) return "yesterday";
  if (d > todayIso) return "tomorrow";
  return "today";
}

function calcImp(base, h, a) {
  let s = base;
  const h1 = TIER_1.has(h), a1 = TIER_1.has(a);
  if (h1 && a1) s = Math.max(s + 22, 95);
  else if (h1 || a1) s += 14;
  return Math.min(100, s);
}

async function fetchFootballData(env, today, dateFrom, dateTo) {
  if (!env.FOOTBALL_DATA_API_KEY) return [];
  const baseUrl = env.FD_API_BASE || "https://api.football-data.org/v4";
  const res = await fetch(`${baseUrl}/matches?dateFrom=${dateFrom}&dateTo=${dateTo}`, {
    headers: { "X-Auth-Token": env.FOOTBALL_DATA_API_KEY, "User-Agent": "NEXO-Live-Worker/1.0" },
  });
  if (!res.ok) return [];
  const data = await res.json();
  const out = [];
  for (const m of data.matches || []) {
    const code = m.competition?.code || "";
    if (!FD_LEAGUES[code]) continue;
    const [leagueId, leagueAr, leagueEn, base] = FD_LEAGUES[code];
    const raw = m.status || "TIMED";
    const status = raw === "FINISHED" ? "FT" : (raw === "IN_PLAY" || raw === "PAUSED" || raw === "LIVE") ? "LIVE" : "UPCOMING";
    const ft = m.score?.fullTime || {};
    const score = ft.home != null && ft.away != null ? `${ft.home} - ${ft.away}` : null;
    const homeEn = m.homeTeam?.shortName || m.homeTeam?.name || "Home";
    const awayEn = m.awayTeam?.shortName || m.awayTeam?.name || "Away";
    const md = m.matchday;
    out.push({
      id: `fd-${m.id}`,
      day: classifyDay(m.utcDate, today),
      leagueId, leagueAr, leagueEn,
      roundAr: md ? `الجولة ${md}` : leagueAr,
      roundEn: md ? `MD${md}` : leagueEn,
      homeAr: CLUB_AR[homeEn] || homeEn, homeEn, homeLogo: m.homeTeam?.crest || null,
      awayAr: CLUB_AR[awayEn] || awayEn, awayEn, awayLogo: m.awayTeam?.crest || null,
      kickoffUtc: m.utcDate, status, score,
      importance: calcImp(base, homeEn, awayEn),
    });
  }
  return out;
}

async function fetchApiFootball(env, today) {
  if (!env.API_FOOTBALL_KEY) return [];
  const baseUrl = env.AF_API_BASE || "https://v3.football.api-sports.io";
  const res = await fetch(`${baseUrl}/fixtures?date=${today}&timezone=UTC`, {
    headers: { "x-apisports-key": env.API_FOOTBALL_KEY, "User-Agent": "NEXO-Live-Worker/1.0" },
  });
  if (!res.ok) return [];
  const data = await res.json();
  const out = [];
  for (const item of data.response || []) {
    const lid = item.league?.id;
    if (!AF_LEAGUES[lid]) continue;
    const [leagueId, leagueAr, leagueEn, base] = AF_LEAGUES[lid];
    const st = item.fixture?.status?.short || "NS";
    const status = (st === "FT" || st === "AET" || st === "PEN") ? "FT" : (["1H", "HT", "2H", "ET", "BT", "P", "LIVE"].includes(st) ? "LIVE" : "UPCOMING");
    const gh = item.goals?.home, ga = item.goals?.away;
    const score = gh != null && ga != null ? `${gh} - ${ga}` : null;
    const homeEn = item.teams?.home?.name || "Home";
    const awayEn = item.teams?.away?.name || "Away";
    const big = /(Al Ahly|Raja|Zamalek|Al-Nassr|Al Nassr|Al-Hilal|Al-Ahli|USM Alger|Sfaxien)/i.test(homeEn + " " + awayEn);
    out.push({
      id: `af-${item.fixture?.id}`,
      day: classifyDay(item.fixture?.date, today),
      leagueId, leagueAr, leagueEn,
      roundAr: item.league?.round || leagueAr,
      roundEn: item.league?.round || leagueEn,
      homeAr: CLUB_AR[homeEn] || homeEn, homeEn, homeLogo: item.teams?.home?.logo || null,
      awayAr: CLUB_AR[awayEn] || awayEn, awayEn, awayLogo: item.teams?.away?.logo || null,
      kickoffUtc: item.fixture?.date, status, score,
      importance: Math.min(100, base + (big ? 12 : 0)),
    });
  }
  return out;
}

export default {
  async fetch(request, env, ctx) {
    const corsOrigin = env.ALLOWED_ORIGIN || "*";
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": corsOrigin,
          "Access-Control-Allow-Methods": "GET, OPTIONS",
          "Access-Control-Max-Age": "86400",
        },
      });
    }

    const cache = caches.default;
    const cacheKey = new Request(new URL("/live-feed.json", request.url).toString(), request);
    const cached = await cache.match(cacheKey);
    if (cached) return cached;

    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    const dateFrom = new Date(now.getTime() - 86400000).toISOString().slice(0, 10);
    const dateTo = new Date(now.getTime() + 86400000).toISOString().slice(0, 10);

    const [eu, caf] = await Promise.all([
      fetchFootballData(env, today, dateFrom, dateTo),
      fetchApiFootball(env, today),
    ]);

    const body = JSON.stringify({
      updatedAt: now.toISOString().replace(/\.\d{3}Z$/, "Z"),
      source: caf.length ? "cloudflare-worker:fd+af" : "cloudflare-worker:fd",
      matches: [...eu, ...caf],
    });

    const response = new Response(body, {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "public, max-age=60, s-maxage=60",
        "Access-Control-Allow-Origin": corsOrigin,
      },
    });
    ctx.waitUntil(cache.put(cacheKey, response.clone()));
    return response;
  },
};
