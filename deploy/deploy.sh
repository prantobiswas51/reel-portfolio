#!/usr/bin/env bash
# Runs on the server. Usage: bash deploy/deploy.sh [commit]
set -euo pipefail

SERVICE=portfolio

# Wrapped in a function so bash reads the whole script before git changes this file.
main() {
  local target="${1:-origin/main}"
  cd "$(dirname "${BASH_SOURCE[0]}")/.."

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
  sudo -n /usr/bin/systemctl restart "$SERVICE"

  local port
  port="$(sed -n 's/^PORT=\([0-9]\+\).*/\1/p' .env | tail -n 1)"
  if ! curl --fail --silent --show-error --output /dev/null \
    --retry 15 --retry-delay 1 --retry-all-errors \
    "http://127.0.0.1:${port:-4000}/api/content"; then
    echo "The app did not respond. Check: journalctl -u $SERVICE -n 50" >&2
    exit 1
  fi

  echo "==> Deployed $(git rev-parse --short HEAD)"
}

main "$@"
