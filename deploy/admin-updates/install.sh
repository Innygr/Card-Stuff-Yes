#!/usr/bin/env bash
#
# Sets up updates from the admin page on the host. Safe to run again.
#   sudo bash deploy/admin-updates/install.sh
#
set -euo pipefail
APP_DIR="/opt/Card-Stuff-Yes"
HERE="$(cd "$(dirname "$0")" && pwd)"

[ "$(id -u)" = 0 ] || { echo "Run this with sudo." >&2; exit 1; }
[ -f "$APP_DIR/compose.yaml" ] || { echo "$APP_DIR/compose.yaml is missing. Is the app installed there?" >&2; exit 1; }

# The container's user (1000) can ask for an update but can't touch the status.
install -d -m 0755 -o root -g root "$APP_DIR/private-updates" "$APP_DIR/private-updates/status"
install -d -m 0700 -o 1000 -g 1000 "$APP_DIR/private-updates/request"
if [ ! -f "$APP_DIR/private-updates/status/status.json" ]; then
  echo '{"state":"ready"}' > "$APP_DIR/private-updates/status/status.json"
  chmod 0644 "$APP_DIR/private-updates/status/status.json"
fi

install -m 0755 "$HERE/card-stuff-yes-admin-update" /usr/local/sbin/card-stuff-yes-admin-update
install -m 0644 "$HERE/card-stuff-yes-admin-update.path" "$HERE/card-stuff-yes-admin-update.service" /etc/systemd/system/

override="$APP_DIR/compose.override.yaml"
if [ ! -e "$override" ] && [ ! -e "$APP_DIR/compose.override.yml" ]; then
  install -m 0644 "$HERE/compose.override.yaml" "$override"
elif ! grep -qs "private-updates/request" "$APP_DIR"/compose.override.y*ml; then
  echo "You already have a compose override file. Add these two volumes to it:"
  grep -- "- ./private-updates" "$HERE/compose.override.yaml"
fi

systemctl daemon-reload
systemctl enable --now card-stuff-yes-admin-update.path
echo "Installed. To connect the app, run: cd $APP_DIR && docker compose pull && docker compose up -d"
