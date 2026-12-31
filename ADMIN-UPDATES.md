# Updating the game from the admin page

The owner can install the newest Card Stuff Yes package from GitHub on
`https://admin.cardstuffyes.ca/admin-updates.html`. Admins can see the page but
can't start an update.

## Set it up once, on the Ubuntu host

From an up-to-date copy of the `Server` branch:

```bash
sudo bash deploy/admin-updates/install.sh
cd /opt/Card-Stuff-Yes
sudo docker compose pull
sudo docker compose up -d
```

The installed package has to be a version that includes this page, so publish
one first (see below). The script expects `compose.yaml` in
`/opt/Card-Stuff-Yes`. If you already have a `compose.override.yaml` there, it
leaves that file alone and prints the two lines to add.

## Getting a change onto the server

1. Merge the pull request into `Server`.
2. Publish a release from `Server` with a new tag such as `server-v1.0.4`. The
   workflow then builds the package. Merging alone doesn't publish anything.
3. If the release has new files in `migrations/`, back up the database, then run
   them before updating. An update never changes the database.

   ```bash
   cd /opt/Card-Stuff-Yes
   sudo docker compose pull
   sudo docker compose run --rm card-stuff-yes node scripts/migrate.js
   ```
4. Press **Update now** on the page.

The update replaces the app's package only. `compose.yaml` and the scripts on
the host stay as they are.

## How it works

The button makes the server create an empty file in
`private-updates/request`. A systemd path unit on the host sees it and runs
`/usr/local/sbin/card-stuff-yes-admin-update`, which:

1. deletes the request without reading it,
2. pulls the image that the container already uses,
3. restarts the app and waits for it to be healthy,
4. puts the previous image back if it isn't, and
5. writes the result to `private-updates/status/status.json`.

The container has no access to Docker, can't choose what gets installed, and
can only read the status. The previous image keeps the local tag
`card-stuff-yes:previous`.

## If something goes wrong

```bash
systemctl status card-stuff-yes-admin-update.path
sudo journalctl -u card-stuff-yes-admin-update.service -n 80
```

To turn the feature off:
`sudo systemctl disable --now card-stuff-yes-admin-update.path`
