#!/usr/bin/env python3
"""
NEXO Sports — Automated Zero-Cost Live Feed Updater
Runs on GitHub Actions cron (every 5 min) or locally.
Uses only Python stdlib (zero pip installs needed).

Features:
- Arabic club name dictionary (CLUB_NAMES_AR) so UI never falls back to English club names.
- Smart marquee importance scoring (calc_importance) so big clashes stand out visually.
- Preserves Arab/African matches when merged with NEXO_MATCHES_PREVIEW on the frontend.

Environment variables:
  FOOTBALL_DATA_API_KEY  (optional) Free key from https://www.football-data.org/
"""

from datetime import datetime, timedelta, timezone
import json
import os
import urllib.error
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FEED_PATH = os.path.join(ROOT, "site", "public", "data", "live-feed.json")

LEAGUE_MAP = {
    "PL": ("epl", "الدوري الإنجليزي", "Premier League", 76),
    "PD": ("laliga", "الدوري الإسباني", "La Liga", 74),
    "SA": ("seriea", "الدوري الإيطالي", "Serie A", 74),
    "BL1": ("bundesliga", "الدوري الألماني", "Bundesliga", 72),
    "CL": ("ucl", "دوري أبطال أوروبا", "Champions League", 92),
}

CLUB_NAMES_AR = {
    # Premier League
    "Arsenal": "أرسنال",
    "Aston Villa": "أستون فيلا",
    "Bournemouth": "بورنموث",
    "Brentford": "برينتفورد",
    "Brighton Hove": "برايتون",
    "Brighton": "برايتون",
    "Chelsea": "تشيلسي",
    "Coventry City": "كوفنتري سيتي",
    "Crystal Palace": "كريستال بالاس",
    "Everton": "إيفرتون",
    "Fulham": "فولهام",
    "Hull City": "هال سيتي",
    "Ipswich Town": "إيبسويتش تاون",
    "Leeds United": "ليدز يونايتد",
    "Liverpool": "ليفربول",
    "Man City": "مانشستر سيتي",
    "Man United": "مانشستر يونايتد",
    "Newcastle": "نيوكاسل يونايتد",
    "Nottingham": "نوتنغهام فورست",
    "Nottm Forest": "نوتنغهام فورست",
    "Sunderland": "سندرلاند",
    "Tottenham": "توتنهام هوتسبير",
    "West Ham": "وست هام يونايتد",
    "Wolverhampton": "وولفرهامبتون",
    # La Liga
    "Alavés": "ديبورتيفو ألافيس",
    "Athletic": "أتلتيك بيلباو",
    "Atleti": "أتلتيكو مدريد",
    "Atlético Madrid": "أتلتيكو مدريد",
    "Barça": "برشلونة",
    "Barcelona": "برشلونة",
    "Celta": "سيلتا فيغو",
    "Celta Vigo": "سيلتا فيغو",
    "Deportivo": "ديبورتيفو لاكورونيا",
    "Elche": "إلتشي",
    "Espanyol": "إسبانيول",
    "Getafe": "خيتافي",
    "Girona": "جيرونا",
    "Levante": "ليفانتي",
    "Málaga": "ملقا",
    "Osasuna": "أوساسونا",
    "Rayo Vallecano": "رايو فاليكانو",
    "Real Betis": "ريال بيتيس",
    "Real Madrid": "ريال مدريد",
    "Real Sociedad": "ريال سوسيداد",
    "Santander": "راسينغ سانتاندير",
    "Sevilla FC": "إشبيلية",
    "Sevilla": "إشبيلية",
    "Valencia": "فالنسيا",
    "Villarreal": "فياريال",
    # Serie A
    "AC Milan": "ميلان",
    "Milan": "ميلان",
    "Atalanta": "أتالانتا",
    "Bologna": "بولونيا",
    "Cagliari": "كالياري",
    "Como 1907": "كومو",
    "Como": "كومو",
    "Fiorentina": "فيورنتينا",
    "Genoa": "جنوى",
    "Inter": "إنتر ميلان",
    "Juventus": "يوفنتوس",
    "Lazio": "لاتسيو",
    "Monza": "مونزا",
    "Napoli": "نابولي",
    "Parma": "بارما",
    "AS Roma": "روما",
    "Roma": "روما",
    "Sassuolo": "ساسولو",
    "Torino": "تورينو",
    "Udinese": "أودينيزي",
    "Venezia FC": "فينيزيا",
    # Bundesliga
    "1. FC Köln": "كولن",
    "Augsburg": "أوغسبورغ",
    "Bayern": "بايرن ميونخ",
    "Dortmund": "بوروسيا دورتموند",
    "Elversberg": "إلفيرسبيرغ",
    "Frankfurt": "آينتراخت فرانكفورت",
    "Freiburg": "فرايبورغ",
    "HSV": "هامبورغ",
    "Hoffenheim": "هوفنهايم",
    "Leverkusen": "باير ليفركوزن",
    "M'gladbach": "بوروسيا مونشنغلادباخ",
    "Mainz": "ماينز",
    "RB Leipzig": "لايبزيغ",
    "SC Paderborn": "بادربورن",
    "Schalke": "شالكه 04",
    "Schalke 04": "شالكه 04",
    "Stuttgart": "شتوتغارت",
    "Union Berlin": "أونيون برلين",
    "Wolfsburg": "فولفسبورغ",
}

TIER_1_CLUBS = {
    "Arsenal", "Liverpool", "Man City", "Man United", "Chelsea", "Tottenham",
    "Real Madrid", "Barça", "Barcelona", "Atleti", "Atlético Madrid",
    "Juventus", "Inter", "Milan", "AC Milan", "Napoli", "Roma", "AS Roma", "Atalanta",
    "Bayern", "Dortmund", "Leverkusen", "RB Leipzig",
}

TIER_2_CLUBS = {
    "Aston Villa", "Newcastle", "Brighton Hove", "Brighton",
    "Sevilla FC", "Sevilla", "Real Sociedad", "Villarreal", "Valencia", "Athletic", "Real Betis", "Celta", "Deportivo",
    "Lazio", "Fiorentina", "Bologna", "Stuttgart", "Frankfurt", "Freiburg",
}


def translate_club_ar(name: str) -> str:
    return CLUB_NAMES_AR.get(name, name)


def calc_importance(comp_code: str, home_en: str, away_en: str) -> int:
    base = LEAGUE_MAP.get(comp_code, ("", "", "", 72))[3]
    score = base
    h1, a1 = home_en in TIER_1_CLUBS, away_en in TIER_1_CLUBS
    h2, a2 = home_en in TIER_2_CLUBS, away_en in TIER_2_CLUBS
    if h1 and a1:
        score = max(score + 22, 95)
    elif h1 or a1:
        score += 14
        if h2 or a2:
            score += 4
    elif h2 and a2:
        score += 8
    elif h2 or a2:
        score += 4
    return min(100, score)


def load_existing():
    if not os.path.exists(FEED_PATH):
        return {"updatedAt": None, "source": "nexo-baseline", "matches": [], "ticker": [], "news": [], "romano": []}
    with open(FEED_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def classify_day(utc_iso: str, today_date):
    try:
        dt = datetime.fromisoformat(utc_iso.replace("Z", "+00:00")).date()
    except ValueError:
        return "today"
    if dt < today_date:
        return "yesterday"
    if dt > today_date:
        return "tomorrow"
    return "today"


def fetch_football_data(api_key: str):
    now = datetime.now(timezone.utc)
    today = now.date()
    date_from = (today - timedelta(days=1)).isoformat()
    date_to = (today + timedelta(days=1)).isoformat()

    url = f"https://api.football-data.org/v4/matches?dateFrom={date_from}&dateTo={date_to}"
    req = urllib.request.Request(
        url,
        headers={
            "X-Auth-Token": api_key,
            "User-Agent": "NEXO-Sports-Updater/1.0",
        },
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    matches = []
    for m in data.get("matches", []):
        comp_code = (m.get("competition") or {}).get("code", "")
        if comp_code not in LEAGUE_MAP:
            continue
        league_id, league_ar, league_en, _ = LEAGUE_MAP[comp_code]
        home = m.get("homeTeam") or {}
        away = m.get("awayTeam") or {}
        ft = (m.get("score") or {}).get("fullTime") or {}
        raw_status = m.get("status", "TIMED")
        if raw_status == "FINISHED":
            status = "FT"
        elif raw_status in ("IN_PLAY", "PAUSED", "LIVE"):
            status = "LIVE"
        else:
            status = "UPCOMING"

        score = None
        if ft.get("home") is not None and ft.get("away") is not None:
            score = f"{ft['home']} - {ft['away']}"

        home_en = home.get("shortName") or home.get("name") or "Home"
        away_en = away.get("shortName") or away.get("name") or "Away"
        utc_iso = m.get("utcDate", now.isoformat().replace("+00:00", "Z"))
        md = m.get("matchday")
        round_ar = f"الجولة {md}" if md else league_ar
        round_en = f"MD{md}" if md else league_en

        matches.append(
            {
                "id": f"fd-{m.get('id')}",
                "day": classify_day(utc_iso, today),
                "leagueId": league_id,
                "leagueAr": league_ar,
                "leagueEn": league_en,
                "roundAr": round_ar,
                "roundEn": round_en,
                "homeAr": translate_club_ar(home_en),
                "homeEn": home_en,
                "homeLogo": home.get("crest"),
                "awayAr": translate_club_ar(away_en),
                "awayEn": away_en,
                "awayLogo": away.get("crest"),
                "kickoffUtc": utc_iso,
                "status": status,
                "score": score,
                "importance": calc_importance(comp_code, home_en, away_en),
            }
        )
    return matches


def enrich_existing_matches(matches):
    code_by_league = {v[0]: k for k, v in LEAGUE_MAP.items()}
    for m in matches:
        home_en = m.get("homeEn", "")
        away_en = m.get("awayEn", "")
        if home_en:
            m["homeAr"] = translate_club_ar(home_en)
        if away_en:
            m["awayAr"] = translate_club_ar(away_en)
        comp_code = code_by_league.get(m.get("leagueId", ""), "")
        if comp_code:
            m["importance"] = calc_importance(comp_code, home_en, away_en)
    return matches


# Complementary Arab & African leagues via API-Football free tier (100 req/day)
API_FOOTBALL_LEAGUES = {
    12: ("caf", "دوري أبطال أفريقيا", "CAF Champions League", 88),
    20: ("caf", "الكونفيدرالية الأفريقية", "CAF Confederation Cup", 84),
    514: ("saudisuper", "كأس السوبر السعودي", "Saudi Super Cup", 90),
    307: ("spl", "دوري روشن السعودي", "Saudi Pro League", 80),
}

ARAB_AFRICAN_NAMES_AR = {
    "Al Ahly": "الأهلي المصري",
    "Al-Ahly": "الأهلي المصري",
    "Al Ahly SC": "الأهلي المصري",
    "Raja Casablanca": "الرجاء البيضاوي",
    "Raja Club Athletic": "الرجاء البيضاوي",
    "Raja CA": "الرجاء البيضاوي",
    "Zamalek": "الزمالك",
    "Zamalek SC": "الزمالك",
    "USM Alger": "اتحاد العاصمة",
    "CS Sfaxien": "الصفاقسي التونسي",
    "Al-Ahli Jeddah": "الأهلي السعودي",
    "Al Ahli Saudi": "الأهلي السعودي",
    "Al-Qadisiyah": "القادسية",
    "Al Qadsiah": "القادسية",
    "Al-Hilal Saudi FC": "الهلال السعودي",
    "Al-Nassr": "النصر السعودي",
    "Al-Ittihad FC": "الاتحاد السعودي",
    "MC Alger": "مولودية الجزائر",
    "Club Africain": "الإفريقي التونسي",
    "RS Berkane": "نهضة بركان",
    "RSB Berkane": "نهضة بركان",
    "Simba": "سيمبا",
    "Young Africans": "يانغ أفريكانز",
    "Esperance Tunis": "الترجي التونسي",
    "Wydad AC": "الوداد البيضاوي",
    "Pyramids FC": "بيراميدز",
}


def translate_arab_african_ar(name: str) -> str:
    return ARAB_AFRICAN_NAMES_AR.get(name, CLUB_NAMES_AR.get(name, name))


def should_poll_api_football(last_iso: str, min_interval_minutes: int = 20) -> bool:
    if not last_iso:
        return True
    try:
        last_dt = datetime.fromisoformat(last_iso.replace("Z", "+00:00"))
        return (datetime.now(timezone.utc) - last_dt) >= timedelta(minutes=min_interval_minutes)
    except ValueError:
        return True


def fetch_api_football_arab_caf(api_key: str):
    """Fetches today's Arab & African fixtures in 1 single API call (throttled to <=72 calls/day)."""
    now = datetime.now(timezone.utc)
    today = now.date()
    url = f"https://v3.football.api-sports.io/fixtures?date={today.isoformat()}&timezone=UTC"
    req = urllib.request.Request(
        url,
        headers={
            "x-apisports-key": api_key,
            "User-Agent": "NEXO-Sports-Updater/1.0",
        },
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    matches = []
    for item in data.get("response", []):
        league = item.get("league") or {}
        lid = league.get("id")
        if lid not in API_FOOTBALL_LEAGUES:
            continue
        league_id, league_ar, league_en, base_imp = API_FOOTBALL_LEAGUES[lid]
        fixture = item.get("fixture") or {}
        teams = item.get("teams") or {}
        goals = item.get("goals") or {}
        status_short = (fixture.get("status") or {}).get("short", "NS")
        if status_short in ("FT", "AET", "PEN"):
            status = "FT"
        elif status_short in ("1H", "HT", "2H", "ET", "BT", "P", "LIVE"):
            status = "LIVE"
        else:
            status = "UPCOMING"

        gh, ga = goals.get("home"), goals.get("away")
        score = f"{gh} - {ga}" if (gh is not None and ga is not None) else None
        home = teams.get("home") or {}
        away = teams.get("away") or {}
        home_en = home.get("name") or "Home"
        away_en = away.get("name") or "Away"
        home_ar = translate_arab_african_ar(home_en)
        away_ar = translate_arab_african_ar(away_en)
        utc_iso = fixture.get("date") or now.isoformat().replace("+00:00", "Z")
        rnd = league.get("round") or ""
        is_big = any(k in (home_en + " " + away_en) for k in ("Al Ahly", "Raja", "Zamalek", "Al-Hilal", "Al-Nassr", "Al-Ahli", "USM Alger", "Sfaxien"))

        matches.append(
            {
                "id": f"af-{fixture.get('id')}",
                "day": classify_day(utc_iso, today),
                "leagueId": league_id,
                "leagueAr": league_ar,
                "leagueEn": league_en,
                "roundAr": rnd or league_ar,
                "roundEn": rnd or league_en,
                "homeAr": home_ar,
                "homeEn": home_en,
                "homeLogo": home.get("logo"),
                "awayAr": away_ar,
                "awayEn": away_en,
                "awayLogo": away.get("logo"),
                "kickoffUtc": utc_iso,
                "status": status,
                "score": score,
                "importance": min(100, base_imp + (12 if is_big else 0)),
            }
        )
    return matches


def main():
    payload = load_existing()
    old_matches_json = json.dumps(payload.get("matches", []), ensure_ascii=False, sort_keys=True)
    api_key = os.environ.get("FOOTBALL_DATA_API_KEY", "").strip()
    af_key = os.environ.get("API_FOOTBALL_KEY", "").strip()
    now_iso = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    eu_matches = None
    if api_key:
        try:
            fetched = fetch_football_data(api_key)
            if fetched:
                eu_matches = fetched
                payload["source"] = "football-data.org"
            else:
                print("football-data.org responded with 0 matches in window.")
        except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError) as exc:
            print(f"football-data.org fetch skipped ({exc}).")
    else:
        if payload.get("matches"):
            payload["matches"] = enrich_existing_matches(payload["matches"])
        payload["source"] = payload.get("source") or "nexo-baseline-static"

    # Keep previous API-Football Arab/CAF matches unless we refresh them this cycle
    caf_matches = [m for m in payload.get("matches", []) if str(m.get("id", "")).startswith("af-")]
    if af_key and should_poll_api_football(payload.get("_lastApiFootballAt", ""), min_interval_minutes=20):
        try:
            fetched_caf = fetch_api_football_arab_caf(af_key)
            payload["_lastApiFootballAt"] = now_iso
            if fetched_caf:
                caf_matches = fetched_caf
                payload["source"] = "football-data.org+api-football"
            print(f"API-Football returned {len(fetched_caf)} Arab/African matches.")
        except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError) as exc:
            print(f"API-Football fetch skipped ({exc}).")

    if eu_matches is not None:
        combined = list(eu_matches) + list(caf_matches)
        payload["matches"] = combined
        payload["note"] = f"Synced {len(eu_matches)} EU matches + {len(caf_matches)} Arab/CAF matches."

    new_matches_json = json.dumps(payload.get("matches", []), ensure_ascii=False, sort_keys=True)
    if os.path.exists(FEED_PATH) and new_matches_json == old_matches_json:
        print(f"No match changes detected ({len(payload.get('matches', []))} matches); skipping write to save Actions quota.")
        return

    payload["updatedAt"] = now_iso

    os.makedirs(os.path.dirname(FEED_PATH), exist_ok=True)
    with open(FEED_PATH, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
    print(f"Updated {FEED_PATH} at {now_iso} (source={payload['source']}, matches={len(payload.get('matches', []))})")


if __name__ == "__main__":
    main()
