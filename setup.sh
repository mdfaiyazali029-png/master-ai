#!/usr/bin/env bash
# Naya Codespace banne par ek baar apne-aap chalta hai: expo-app banata hai aur packages lagata hai.
set -e
cd "$(dirname "$0")"

if [ ! -d expo-app ]; then
  npx --yes create-expo-app@latest expo-app --yes
fi

cd expo-app
npx expo install expo-notifications @react-native-async-storage/async-storage
# Tunnel ke liye zaroori. Fail ho to bhi aage badho.
npm install -g @expo/ngrok || true
cd ..
bash sync.sh
