#!/usr/bin/env bash
# Build a self-contained, signed release APK for the Amazing-B client demo.
# The JS bundle is embedded (no Metro needed at runtime), so the APK runs
# standalone on any Android phone that can reach the backend URL.
#
# Usage:
#   ./build-apk.sh https://your-backend.example.com
#
# The URL is baked in at build time via EXPO_PUBLIC_API_URL and must serve /api/*.
set -euo pipefail

API_URL="${1:-}"
if [ -z "$API_URL" ]; then
  echo "ERROR: pass the public backend URL as the first argument."
  echo "Usage: ./build-apk.sh https://your-backend.example.com"
  exit 1
fi

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
export ANDROID_HOME="${ANDROID_HOME:-$HOME/Android/Sdk}"
export PATH="$PATH:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator"

echo "==> Baking API URL: $API_URL"
cd "$HERE"

echo "==> Clearing stale JS bundle + Metro cache..."
echo "    (Gradle does NOT track EXPO_PUBLIC_* as a task input, so an env-only"
echo "     change would otherwise reuse the previous bundle with the OLD URL.)"
rm -rf node_modules/.cache
find android/app/build -name 'index.android.bundle' -delete 2>/dev/null || true

echo "==> Building release APK (embedded JS bundle)..."
cd android
EXPO_PUBLIC_API_URL="$API_URL" ./gradlew assembleRelease --no-daemon

APK="app/build/outputs/apk/release/app-release.apk"
if [ ! -f "$APK" ]; then
  echo "ERROR: expected APK not found at $APK"; exit 1
fi

OUT="$HERE/../dist"
mkdir -p "$OUT"
STAMP="$(date +%Y%m%d-%H%M%S)"
DEST="$OUT/Amazing-B-demo-$STAMP.apk"
cp "$APK" "$DEST"

echo "==> Verifying the backend URL is baked into the JS bundle..."
if unzip -p "$DEST" assets/index.android.bundle | grep -aqF "$API_URL"; then
  echo "    ✅ confirmed inside bundle: $API_URL"
else
  echo "    ❌ ERROR: '$API_URL' NOT found in bundle — the build is stale."
  echo "       Run: (cd android && ./gradlew clean) then re-run this script."
  rm -f "$DEST"; exit 1
fi

echo "==> APK ready:"
echo "    $DEST"
echo "    size: $(du -h "$DEST" | cut -f1)"
echo "    signed with: debug keystore (installable for demo; not for Play Store)"
echo ""
echo "Install on a device:"
echo "    adb install -r \"$DEST\""
echo "Or send the file to the client and open it on the phone (allow 'install unknown apps')."
