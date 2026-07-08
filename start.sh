#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
STATE_DIR="$ROOT_DIR/.dev-server"
BACKEND_PID_FILE="$STATE_DIR/backend.pid"
FRONTEND_PID_FILE="$STATE_DIR/frontend.pid"
BACKEND_LOG="$STATE_DIR/backend.log"
FRONTEND_LOG="$STATE_DIR/frontend.log"
#VIDEO_CREATOR_WORKSPACE_ROOT="${VIDEO_CREATOR_WORKSPACE_ROOT:-/mnt/f/video_creator}"
#export VIDEO_CREATOR_WORKSPACE_ROOT="/mnt/f/Video_Projects"

mkdir -p "$STATE_DIR"

if [[ -f "$ROOT_DIR/.env" ]]; then
  set -a
  # shellcheck source=/dev/null
  source "$ROOT_DIR/.env"
  set +a
fi

is_running() {
  local pid_file="$1"
  [[ -f "$pid_file" ]] && kill -0 "$(cat "$pid_file")" 2>/dev/null
}

start_server() {
  local name="$1"
  local pid_file="$2"
  local log_file="$3"
  shift 3

  if is_running "$pid_file"; then
    echo "$name already running with PID $(cat "$pid_file")."
    return
  fi

  if [[ -f "$pid_file" ]]; then
    echo "Removing stale $name PID file."
    rm -f "$pid_file"
  fi

  echo "Starting $name..."
  (
    cd "$ROOT_DIR"
    exec nohup setsid "$@" >"$log_file" 2>&1 < /dev/null
  ) &

  local pid=$!
  echo "$pid" >"$pid_file"
  echo "$name started with PID $pid. Logs: $log_file"
}

start_server "backend" "$BACKEND_PID_FILE" "$BACKEND_LOG" npm run dev:backend
start_server "frontend" "$FRONTEND_PID_FILE" "$FRONTEND_LOG" npm run dev:frontend

echo
echo "Video Creator dev servers are starting."
echo "Backend:  http://127.0.0.1:5174"
echo "Frontend: http://127.0.0.1:5173"
echo
echo "Use ./stop.sh to stop both servers."
