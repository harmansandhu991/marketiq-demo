#!/usr/bin/env bash
# Builds the debug APK. Requires JDK 21 (Capacitor 7) and the Android SDK (platform 35, build-tools 35.0.0).
# Defaults match the layout used by the MarketIQ build box; override with JAVA_HOME / ANDROID_HOME.
set -euo pipefail
cd "$(dirname "$0")"
export JAVA_HOME="${MIQ_JAVA_HOME:-/workspace/android-sdk/jdk21}"
export ANDROID_HOME="${ANDROID_HOME:-/workspace/android-sdk/sdk}"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
export PATH="$JAVA_HOME/bin:$PATH"
[ -d node_modules ] || npm install --no-audit --no-fund
npx cap sync android
echo "sdk.dir=$ANDROID_HOME" > android/local.properties
(cd android && ./gradlew --no-daemon assembleDebug -Dorg.gradle.jvmargs="-Xmx1536m")
mkdir -p ../builds
cp android/app/build/outputs/apk/debug/app-debug.apk ../builds/MarketIQ-Studio-v0.1.0-debug.apk
ls -l ../builds/MarketIQ-Studio-v0.1.0-debug.apk
