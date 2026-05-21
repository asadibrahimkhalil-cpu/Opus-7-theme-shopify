#!/usr/bin/env bash
# Build an upload-ready Shopify theme zip
set -euo pipefail
cd "$(dirname "$0")/.."

OUT_DIR="dist"
OUT_NAME="pellair-oils-theme.zip"
mkdir -p "$OUT_DIR"
rm -f "$OUT_DIR/$OUT_NAME"

# Only ship the actual theme directories
zip -r "$OUT_DIR/$OUT_NAME" \
  assets config layout locales sections snippets templates \
  -x "*.DS_Store" -x "*/.gitkeep"

echo "Built $OUT_DIR/$OUT_NAME"
ls -lh "$OUT_DIR/$OUT_NAME"
