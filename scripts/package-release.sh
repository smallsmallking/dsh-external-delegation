#!/usr/bin/env bash
# Build the portable release archives and checksums.
set -euo pipefail
ROOT="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
VERSION="$(node -p "require('$ROOT/package.json').version")"
NAME="dsh-external-delegation-v$VERSION"
DIST="$ROOT/dist"
STAGE="$(mktemp -d)"
trap 'rm -rf "$STAGE"' EXIT

mkdir -p "$DIST"
rm -f "$DIST/$NAME.tar.gz" "$DIST/$NAME.zip" "$DIST/SHA256SUMS.txt"
cp -R "$ROOT/packages" "$ROOT/scripts" "$STAGE/"
for file in LICENSE README.md README.zh-CN.md CHANGELOG.md; do
  [[ -f "$ROOT/$file" ]] && cp "$ROOT/$file" "$STAGE/"
done

tar -czf "$DIST/$NAME.tar.gz" -C "$STAGE" .
if command -v zip >/dev/null 2>&1; then
  ( cd "$STAGE" && zip -qr "$DIST/$NAME.zip" . )
else
  printf '[pack] zip not installed; skipping %s.zip\n' "$NAME" >&2
fi

(
  cd "$DIST"
  sha256sum ./*.tar.gz > SHA256SUMS.txt
  if [ -f "$NAME.zip" ]; then sha256sum "$NAME.zip" >> SHA256SUMS.txt; fi
)
( cd "$DIST" && sha256sum -c SHA256SUMS.txt )
printf '[pack] wrote %s\n' "$DIST"
