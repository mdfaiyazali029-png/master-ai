#!/usr/bin/env bash
# Codespace khulte hi apne-aap chalta hai (.vscode/tasks.json se). Haath se bhi chala sakte ho: bash dev.sh
# 1) files copy  2) har 5 second mein GitHub ke naye badlav kheench kar copy  3) Expo tunnel + QR
cd "$(dirname "$0")"
trap 'kill 0' EXIT

if [ -z "$EXPO_TOKEN" ]; then
  echo "EXPO_TOKEN nahi mila. Tunnel login maangega. SETUP.md ka 'Tunnel login ka hal' hissa dekho."
fi

[ -d expo-app ] || bash setup.sh || exit 1
bash sync.sh || exit 1

(
  while true; do
    git fetch -q origin main 2>/dev/null
    if [ "$(git rev-parse HEAD)" != "$(git rev-parse origin/main 2>/dev/null)" ]; then
      if git pull --ff-only -q; then bash sync.sh; else echo "git pull nahi hua, terminal mein 'git status' dekho"; fi
    fi
    sleep 5
  done
) &

cd expo-app && npx expo start --tunnel
