#!/usr/bin/env bash
# Repo ki app/ aur lib/ ko expo-app ke ASLI folder mein copy karta hai.
# Naya Expo template src/app/ use karta hai, purana app/. Script khud pehchaan leti hai.
set -e
cd "$(dirname "$0")"
APP=expo-app

if [ ! -d "$APP" ]; then echo "expo-app folder nahi mila. Pehle: npx create-expo-app@latest expo-app"; exit 1; fi

if [ -d "$APP/src" ]; then
  DEST="$APP/src"
  # Pehle wale galat jagah rakhe hue folder hata do (warna do app/ ho jate hain)
  rm -rf "$APP/app" "$APP/lib"
else
  DEST="$APP"
fi

# Template ki apni screens hata kar sirf hamari screens rakho
rm -rf "$DEST/app" "$DEST/lib"
mkdir -p "$DEST/app" "$DEST/lib"
cp -r app/. "$DEST/app/"
cp -r lib/. "$DEST/lib/"
# Logo/icon wali images (repo ka assets/ folder)
if [ -d assets ]; then
  mkdir -p "$APP/assets/master-ai"
  cp -r assets/. "$APP/assets/master-ai/"
fi
echo "Synced -> $DEST/app aur $DEST/lib ($(date +%H:%M:%S))"
