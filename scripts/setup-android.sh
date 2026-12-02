#!/usr/bin/env bash
# Génère le projet Android (Capacitor) et y installe le plugin d'impression.
set -euo pipefail
cd "$(dirname "$0")/.."

npm install
[ -d android ] || npx cap add android
JAVA_DIR=android/app/src/main/java/com/ikiraro/recu
mkdir -p "$JAVA_DIR"
cp native/ReceiptPrintPlugin.java native/MainActivity.java "$JAVA_DIR/"
# Capacitor génère un MainActivity dans le même package : on le remplace
npx cap sync android
echo "OK : projet Android prêt (dossier android/)"
