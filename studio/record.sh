#!/usr/bin/env bash
# One command for a native capture: build from benchyard-cn, run benchyard-server
# with domestic agents only (Kimi, GLM, DeepSeek), capture zh-Hans screenshots
# and content/demo.json, then stop the server and fixture server cleanly.
set -euo pipefail
cd "$(dirname "$0")/.."
export BENCHYARD_SOURCE="${BENCHYARD_SOURCE:-../benchyard-cn}"
export DEMO_PORT="${DEMO_PORT:-18080}"
export DEMO_URL="http://localhost:$DEMO_PORT"
export STUDIO_DATA_DIR="${STUDIO_DATA_DIR:-/tmp/benchyard-studio-data}"
export STUDIO_ROOT="$PWD/studio"

cleanup() {
  if [[ -z "${KEEP_DEMO:-}" ]]; then
    if [[ -f studio/output/server.pid ]]; then
      kill "$(cat studio/output/server.pid)" 2>/dev/null || true
      rm -f studio/output/server.pid
    fi
    pkill -f "server.mjs" 2>/dev/null || true
    rm -rf "$STUDIO_DATA_DIR"
  fi
}
trap cleanup EXIT

bash studio/start.sh
for _ in $(seq 1 60); do
  curl -fsS -o /dev/null "$DEMO_URL/" && break
  sleep 0.5
done
node studio/capture.mjs
