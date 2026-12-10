#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
app="${BENCHYARD_SOURCE:-../benchyard-cn}"
case "$(uname -m)" in x86_64) arch=amd64 ;; *) arch=arm64 ;; esac
export DEMO_ARCH="${DEMO_ARCH:-$arch}"
export DEMO_PORT="${DEMO_PORT:-18080}"
export STUDIO_DATA_DIR="${STUDIO_DATA_DIR:-/tmp/benchyard-studio-data}"
export STUDIO_ROOT="$PWD/studio"

if [[ -z "${SKIP_BUILD:-}" ]]; then
  if [[ ! -f "$app/web/dist/index.html" ]]; then
    (cd "$app/web" && pnpm run build)
  fi
  mkdir -p studio/output/bin
  output_dir="$PWD/studio/output/bin/"
  (cd "$app" && GOOS=linux GOARCH="$DEMO_ARCH" CGO_ENABLED=0 go build -o "$output_dir" ./cmd/benchyard-server ./cmd/benchyardd ./internal/testutil/fakedsh)
  BENCHYARD_SOURCE="$app" node studio/prepare.mjs
else
  output_dir="$PWD/studio/output/bin/"
fi

rm -rf "$STUDIO_DATA_DIR"
mkdir -p "$STUDIO_DATA_DIR"
BENCHYARD_LOCAL_STOP_ON_EXIT=1 \
STUDIO_DATA_DIR="$STUDIO_DATA_DIR" \
STUDIO_ROOT="$STUDIO_ROOT" \
"$output_dir/benchyard-server" \
  --listen "127.0.0.1:${DEMO_PORT}" \
  --data "$STUDIO_DATA_DIR" \
  --users "studio-admin:demo-admin-password:admin@example.cn:Studio:Admin,linxiao:demo-password:linxiao@example.cn:林:晓" \
  --public-url "http://localhost:${DEMO_PORT}" \
  --preview-host '*.localhost' \
  --local-agents "kimi,glm,deepseek" \
  --benchyardd-bin "$output_dir/benchyardd" \
  --codex-bin "$output_dir/democodex" \
  --deepseek-bin "$output_dir/fakedsh" \
  > studio/output/server.log 2>&1 &
echo $! > studio/output/server.pid
