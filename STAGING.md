# The staging copy

A private copy of Card Stuff Yes for testing merged work, or an open pull
request, before players see it. It runs the server from `Server` with the
website from `main`, so it also shows what the site looks like once hosting
moves to `main`.

It shares nothing with the live game: it has its own containers, database,
accounts and port, no email key, and every link and API call stays on staging.
The whole site is behind one shared password.

## Start it

On the Ubuntu host, from an up-to-date copy of the `Server` branch:

```bash
sudo bash deploy/staging/staging.sh start
```

This gets the newest code from GitHub, builds it and prints the sign-in for the
site. Run it again to update. The first start makes `/opt/Card-Stuff-Yes-staging`,
which holds the passwords, so keep that folder private.

To see it from another computer before the address works:
`ssh -L 6575:localhost:6575 YOUR-HOST`, then open <http://localhost:6575>.

| Command | What it does |
| --- | --- |
| `start --site BRANCH` | Test a website branch. A pull request works as `pull/50/head` |
| `start --server BRANCH` | Test a server branch |
| `owner USERNAME` | Make a staging account the owner, to test the admin pages |
| `password` | Show the site's sign-in again |
| `logs` | Show the server's last log lines |
| `stop` | Turn staging off and keep its data |
| `reset` | Delete all staging accounts and games |

New branches can hold untested code, so only start ones you trust.

## Put it on stg.cardstuffyes.ca

Staging listens on `127.0.0.1:6575`. Send the address there the same way the
live site gets to port 6565:

- **Cloudflare Tunnel:** add the public hostname `stg.cardstuffyes.ca` with the
  service `http://localhost:6575`.
- **Nginx:** copy the live site's `server` block, change `server_name` to
  `stg.cardstuffyes.ca` and `proxy_pass` to `http://127.0.0.1:6575`, and keep
  the `Host` and `X-Forwarded-Proto` headers. The `*` DNS record and wildcard
  certificate in [docs/DNS-MAP.md](docs/DNS-MAP.md) already cover the name, if
  you use them.

The pages need HTTPS on every address except localhost. For another name,
change `CSY_STAGING_DOMAIN` in `/opt/Card-Stuff-Yes-staging/.env` and run
`start` again.

## What staging can't test

- Email, because it has no key.
- The Game updates page, which stays in its "not set up" state.
- Live data. Migrations run on staging's own empty database only.
