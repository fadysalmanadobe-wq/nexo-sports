# NEXO — GitHub + Firebase Hosting Deploy Guide

Your local Git repository is already initialized and committed. Run these commands once in macOS Terminal:

```bash
cd /Users/fady/Desktop/NEXO

# 1. Sign in to GitHub (opens browser once)
/usr/local/bin/gh auth login

# 2. Create public repo under your GitHub account and push
/usr/local/bin/gh repo create nexo-sports --public --source=. --remote=origin --push

# 3. Deploy to Firebase Hosting (free Spark plan)
cd /Users/fady/Desktop/NEXO/site
/usr/local/bin/npx firebase-tools login
/usr/local/bin/npx firebase-tools init hosting:github
/usr/local/bin/npx firebase-tools deploy --only hosting
```

## Enable Automatic 10-Minute Live Scores
1. Get a free API key from https://www.football-data.org/client/register
2. Open your GitHub repo: **Settings → Secrets and variables → Actions → New repository secret**
3. Add secret name `FOOTBALL_DATA_API_KEY` with your key.
4. Go to the **Actions** tab and run **NEXO Live Feed Update** once (after that, it runs automatically every 10 minutes).
