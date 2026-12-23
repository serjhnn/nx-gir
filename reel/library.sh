#!/bin/sh
# The Library reel (reel/library.js): starts nxgir web
# on a free port with a throwaway state (your own
# stars and readings never show), records, stops it.
#
#   sh reel/library.sh [out-dir]
#
# Run from the repository root. The video goes to
# out-dir (default: a temporary folder), not in git.
set -e
out=${1:-$(mktemp -d)}
mkdir -p "$out"
state=$(mktemp -d)
port=$(python3 -c 'import socket; s=socket.socket()
s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
NXGIR_STATE=$state python3 scripts/nxgir-cli.py web \
  --port "$port" >/dev/null 2>&1 &
pid=$!
trap 'kill $pid 2>/dev/null; rm -rf "$state"' EXIT
until curl -sf -o /dev/null \
  "http://localhost:$port/api/library"; do
  sleep 1
done
: "${NODE_PATH:=/opt/node-tools/node_modules}"
export NODE_PATH
node reel/library.js "http://localhost:$port" "$out"
