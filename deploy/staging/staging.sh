#!/usr/bin/env bash
#
# The Card Stuff Yes test copy. See STAGING.md.
#
#   sudo bash staging.sh start [--server BRANCH] [--site BRANCH]
#   sudo bash staging.sh owner USERNAME   make a staging account the owner
#   sudo bash staging.sh password         show the sign-in for the site
#   sudo bash staging.sh logs | stop
#   sudo bash staging.sh reset            delete all staging accounts and games
#
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DIR="${CSY_STAGING_DIR:-/opt/Card-Stuff-Yes-staging}"
REPO="${CSY_STAGING_REPO:-https://github.com/Innygr/Card-Stuff-Yes.git}"

die() { echo "$*" >&2; exit 1; }
[ "$(id -u)" = 0 ] || die "Run this with sudo."
for tool in git openssl docker; do command -v "$tool" >/dev/null || die "$tool isn't installed."; done
compose() { docker compose --project-directory "$DIR" --env-file "$DIR/.env" -f "$DIR/compose.yaml" "$@"; }

setup() {
  install -d -m 0755 "$DIR"
  if [ ! -f "$DIR/.env" ]; then
    (umask 077; cat > "$DIR/.env" <<ENV
CSY_STAGING_DOMAIN=stg.cardstuffyes.ca
CSY_STAGING_BIND=127.0.0.1
CSY_STAGING_PORT=6575
CSY_STAGING_PASSWORD=$(openssl rand -hex 10)
CSY_STAGING_DB_PASSWORD=$(openssl rand -hex 24)
ENV
    )
  fi
  if [ ! -f "$DIR/tls/db.key" ]; then
    install -d -m 0755 "$DIR/tls"
    openssl req -x509 -newkey rsa:2048 -nodes -days 3650 -subj "/CN=db" -addext "subjectAltName=DNS:db" \
      -keyout "$DIR/tls/db.key" -out "$DIR/tls/db.crt" 2>/dev/null
    chmod 0644 "$DIR/tls/db.crt"
    chown 70:70 "$DIR/tls/db.key"   # the postgres user in the database image
    chmod 0600 "$DIR/tls/db.key"
  fi
  install -m 0644 "$HERE/compose.yaml" "$DIR/compose.yaml"
}

# Puts a branch, or a pull request as pull/50/head, in the build folder.
get_code() {
  local folder="$1" ref="$2"
  git -C "$DIR/repo" fetch -q --depth 1 origin "$ref" || die "Couldn't get \"$ref\" from GitHub."
  mkdir -p "$DIR/build/$folder"
  git -C "$DIR/repo" archive FETCH_HEAD | tar -x -C "$DIR/build/$folder"
  git -C "$DIR/repo" rev-parse --short=7 FETCH_HEAD
}

start() {
  local server="Server" site="main" server_at site_at
  while [ $# -gt 0 ]; do
    case "$1" in
      --server) server="${2:?--server needs a branch}"; shift 2 ;;
      --site) site="${2:?--site needs a branch}"; shift 2 ;;
      *) die "Unknown option: $1" ;;
    esac
  done
  setup
  [ -d "$DIR/repo" ] || { git init -q --bare "$DIR/repo"; git -C "$DIR/repo" remote add origin "$REPO"; }
  rm -rf "$DIR/build"; mkdir -p "$DIR/build/staging"
  server_at="$(get_code server "$server")"
  site_at="$(get_code site "$site")"
  cp "$HERE/gate.js" "$HERE/prepare-site.js" "$DIR/build/staging/"
  docker build -t card-stuff-yes:staging -f "$HERE/Dockerfile" \
    --build-arg "STAGING_LABEL=Staging: site $site_at, server $server_at" "$DIR/build"
  rm -rf "$DIR/build"
  compose up -d --wait || { compose logs --tail 40; die "Staging didn't start."; }
  echo
  echo "Staging is running: site $site ($site_at), server $server ($server_at)."
  echo "On this machine: http://localhost:$(sed -n 's/^CSY_STAGING_PORT=//p' "$DIR/.env")"
  show_password
}

show_password() {
  echo "User name: staging"
  echo "Password:  $(sed -n 's/^CSY_STAGING_PASSWORD=//p' "$DIR/.env")"
}

command="${1:-}"; [ $# -eq 0 ] || shift
[ "$command" = start ] || [ -f "$DIR/compose.yaml" ] || die "Staging isn't set up yet. Run: sudo bash staging.sh start"
case "$command" in
  start) start "$@" ;;
  owner)
    [[ "${1:-}" =~ ^[A-Za-z0-9_-]{1,40}$ ]] || die "Which staging account? staging.sh owner USERNAME"
    result="$(compose exec -T db psql -qtA -U csy -d csy -c \
      "UPDATE csy_private.accounts SET rank = 'owner' WHERE lower(username) = lower('$1') RETURNING username")"
    [ -n "$result" ] || die "There is no staging account called $1. Register it on the site first."
    echo "$result is now the owner on staging." ;;
  password) show_password ;;
  logs) compose logs --tail 100 app ;;
  stop) compose down ;;
  reset) compose down --volumes; echo "Staging is empty. Run start to bring it back." ;;
  *) sed -n '3,11p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,3\}//'; exit 1 ;;
esac
