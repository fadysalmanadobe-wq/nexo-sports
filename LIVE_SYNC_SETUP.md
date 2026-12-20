# NEXO Live Sync — Two-Layer Plan ($0/month)

## 1. GitHub Actions (Backup — already fixed in .github/workflows/nexo-live-update.yml)
- Runs every 5 minutes + manual workflow_dispatch.
- Fixed HAS_FB_SECRET (moved to job-level env) and added git pull --rebase origin main before bot push.
- Uses FOOTBALL_DATA_API_KEY (already set) + optional API_FOOTBALL_KEY for Arab & African competitions.

## 2. Cloudflare Worker Real-Time Proxy (Zero cron lag — 60s edge cache)
- Free tier: 100,000 requests/day ($0/month).
- Keeps both API keys strictly hidden inside Cloudflare Secrets.
- Eliminates the 15-45 min GitHub Actions cron delay during live matches.

### Quick Deploy Steps
1. Open Terminal in /Users/fady/Desktop/NEXO/cloudflare-worker
2. Run:
   npx wrangler login
   npx wrangler secret put FOOTBALL_DATA_API_KEY
   npx wrangler secret put API_FOOTBALL_KEY
   npx wrangler deploy
3. Update feedUrl in site/public/js/live-sync.js with the deployed Worker URL ending in /live-feed.json.
4. Push & deploy Hosting:
   cd /Users/fady/Desktop/NEXO && git pull --rebase origin main && git push origin main && cd site && /usr/local/bin/npx firebase-tools deploy --only hosting
