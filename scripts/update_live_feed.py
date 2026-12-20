#!/usr/bin/env python3
"""
NEXO Sports — Automated Zero-Cost Live Feed Updater
Runs on GitHub Actions cron (every 10 min) or locally.
Uses only Python stdlib (zero pip installs needed).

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
    "PL": ("epl", "الدوري الإنجليزي", "Premier League", 95),
    "PD": ("laliga", "الدوري الإسباني", "La Liga", 92),
    "SA": ("seriea", "الدوري الإيطالي", "Serie A", 90),
    "BL1": ("bundesliga", "الدوري الألماني", "Bundesliga", 88),
    "CL": ("ucl", "دوري أبطال أوروبا", "Champions League", 99),
}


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
        league_id, league_ar, league_en, base_imp = LEAGUE_MAP[comp_code]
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
                "homeAr": home.get("shortName") or home.get("name") or "Home",
                "homeEn": home.get("shortName") or home.get("name") or "Home",
                "homeLogo": home.get("crest"),
                "awayAr": away.get("shortName") or away.get("name") or "Away",
                "awayEn": away.get("shortName") or away.get("name") or "Away",
                "awayLogo": away.get("crest"),
                "kickoffUtc": utc_iso,
                "status": status,
                "score": score,
                "importance": base_imp,
            }
        )
    return matches


def main():
    payload = load_existing()
    api_key = os.environ.get("FOOTBALL_DATA_API_KEY", "").strip()
    now_iso = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    if api_key:
        try:
            matches = fetch_football_data(api_key)
            if matches:
                payload["matches"] = matches
                payload["source"] = "football-data.org"
                payload["note"] = f"Fetched {len(matches)} matches via football-data.org free tier."
            else:
                payload["note"] = "API responded with 0 matches in window; kept previous feed."
        except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError) as exc:
            payload["note"] = f"API fetch skipped ({exc}); kept previous feed."
    else:
        payload["source"] = payload.get("source") or "nexo-baseline-static"
        payload["note"] = "Set FOOTBALL_DATA_API_KEY in GitHub Secrets to enable live match scores."

    payload["updatedAt"] = now_iso

    os.makedirs(os.path.dirname(FEED_PATH), exist_ok=True)
    with open(FEED_PATH, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
    print(f"Updated {FEED_PATH} at {now_iso} (source={payload['source']}, matches={len(payload.get('matches', []))})")


if __name__ == "__main__":
    main()
