#!/bin/bash
set -e

export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
REPO_DIR="/Users/fady/Desktop/NEXO"
REPO_NAME="nexo-sports"

cd "$REPO_DIR"

echo "=== [1/4] GitHub Login ==="
if ! gh auth status >/dev/null 2>&1; then
  gh auth login --web --git-protocol https
fi

echo "=== [2/4] GitHub Repo & Push ==="
if git remote get-url origin >/dev/null 2>&1; then
  git push -u origin main
else
  gh repo create "$REPO_NAME" --public --source=. --remote=origin --push
fi

echo "=== [3/4] Firebase Login ==="
cd "$REPO_DIR/site"
npx --yes firebase-tools login

echo "=== [4/4] Deploy to Firebase Hosting ==="
if [ ! -f ".firebaserc" ]; then
  npx --yes firebase-tools init hosting:github
fi
npx --yes firebase-tools deploy --only hosting

echo ""
echo "=== DONE! Check the Hosting URL printed above. ==="
read -p "Press Enter to close..."
