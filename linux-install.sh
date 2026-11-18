#!/usr/bin/env bash
#
# For licensing see accompanying LICENSE file.
# Copyright (C) 2026 Apple Inc. All Rights Reserved.
#

# Sets up Flint on Debian or Ubuntu: `./linux-install.sh`. Safe to run again.
#
# Installs the system packages the scripts call (git, zip for releases, xdg-open for watch), Node 22 if the one on the
# PATH is missing or too old to run the .ts scripts directly, the npm packages, and Playwright's Chromium with the
# libraries it needs, which agent-demo.mjs and the harness drive headlessly.

set -euo pipefail
cd "$(dirname "$0")"

# Runs a command as root: directly when already root, else through sudo, keeping the environment.
as_root() { if [ "$(id -u)" -eq 0 ]; then "$@"; else sudo -E "$@"; fi; }
export DEBIAN_FRONTEND=noninteractive

as_root apt-get update
as_root apt-get install -y ca-certificates curl git zip xdg-utils

# Node 22.18 is the first 22.x to strip types without a flag (`node harness/play.ts ...`); vitest wants 22.12 or later.
required_node_major=22
required_node_minor=18
node_is_recent_enough() {
  command -v node >/dev/null 2>&1 || return 1
  local installed_version installed_major installed_minor
  installed_version="$(node --version | sed 's/^v//')"
  installed_major="${installed_version%%.*}"
  installed_minor="$(echo "$installed_version" | cut -d. -f2)"
  [ "$installed_major" -gt "$required_node_major" ] \
    || { [ "$installed_major" -eq "$required_node_major" ] && [ "$installed_minor" -ge "$required_node_minor" ]; }
}
if ! node_is_recent_enough; then
  curl -fsSL "https://deb.nodesource.com/setup_${required_node_major}.x" | as_root bash -
  as_root apt-get install -y nodejs
fi
echo "node $(node --version), npm $(npm --version)"

npm ci

# Chromium and the shared libraries it needs (Playwright installs those through apt-get).
npx playwright install --with-deps chromium

cat <<'EOF'

Done. Try:
  npm test                                   # replays every room's solution headlessly
  npm run dev -- --host                      # the game; --host to reach it from another machine
EOF
