#!/usr/bin/env bash
# Ek hi command: bash dev.sh
# 1) files copy karta hai  2) har 5 second mein GitHub ke naye badlav kheench kar copy karta hai
# 3) Expo chalata hai (QR code aata hai). GitHub par file commit karte hi phone par apne-aap badal jaati hai.
cd "$(dirname "$0")"
trap 'kill 0' EXIT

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

