#!/usr/bin/env bash
# Runs on the server. Usage: bash deploy/deploy.sh [commit]
#
# Restarts the app with PM2 if it is installed, otherwise with a systemd
# service called "portfolio" (see deploy/README.md).
set -euo pipefail

APP=portfolio

# A non-interactive SSH session, like GitHub's, does not load nvm. Load it so
# node, npm and pm2 can be found. (nvm's script is not written for `set -u`.)
load_nvm() {
  if command -v npm >/dev/null 2>&1; then return; fi
  if [[ -s "$HOME/.nvm/nvm.sh" ]]; then
    set +u
    # shellcheck disable=SC1091
    . "$HOME/.nvm/nvm.sh"
    set -u
  fi
  command -v npm >/dev/null 2>&1 || { echo "npm not found. Install Node.js first." >&2; exit 1; }
}

restart_app() {
  if command -v pm2 >/dev/null 2>&1; then
    if pm2 describe "$APP" >/dev/null 2>&1; then
      pm2 restart "$APP" --update-env
    else
      pm2 start deploy/ecosystem.config.cjs
    fi
    pm2 save >/dev/null
  else
    sudo -n /usr/bin/systemctl restart "$APP"
  fi
}

# Wrapped in a function so bash reads the whole script before git changes this file.
main() {
  local target="${1:-origin/main}"
  cd "$(dirname "${BASH_SOURCE[0]}")/.."
  load_nvm

  if [[ ! -f .env ]]; then
    echo "Missing .env in $(pwd). See deploy/README.md." >&2
    exit 1
  fi

  echo "==> Fetching"
  git fetch --prune origin
  git checkout --quiet main
  # Fails, without discarding anything, if the server's copy was edited by hand.
  git merge --ff-only "$target"

  echo "==> Installing"
  npm ci --include=dev

  echo "==> Building"
  npm run build

  echo "==> Updating the database"
  npm run db:setup

  echo "==> Restarting"
  restart_app

  local port
  port="$(sed -n 's/^PORT=\([0-9]\+\).*/\1/p' .env | tail -n 1)"
  if ! curl --fail --silent --show-error --output /dev/null \
    --retry 15 --retry-delay 1 --retry-all-errors \
    "http://127.0.0.1:${port:-4000}/api/content"; then
    echo "The app did not respond. Check: pm2 logs $APP --lines 50  (or: journalctl -u $APP -n 50)" >&2
    exit 1
  fi

  echo "==> Deployed $(git rev-parse --short HEAD)"
}

main "$@"
