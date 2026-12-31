# Client release policy service

The Server branch exposes a public, read-only release policy endpoint:

`GET /api/releases/policy?track=web&platform=browser&version=1.0.0`

The `track` and `platform` values identify one independently versioned client target. The `version` value must be a stable semantic version in `X.Y.Z` form.

## Server configuration

Set `CSY_RELEASE_POLICIES` in the Server process environment to a JSON array. Keep this configuration outside Git and do not put secrets in it.

```json
[
  {
    "track": "web",
    "platform": "browser",
    "latestVersion": "1.2.0",
    "minimumRequiredVersion": "1.0.0",
    "releaseNotes": "Compatibility and security improvements.",
    "updateUrl": "https://cardstuffyes.ca/"
  },
  {
    "track": "desktop",
    "platform": "windows-x64",
    "latestVersion": "1.0.0",
    "minimumRequiredVersion": "1.0.0",
    "releaseNotes": "Initial desktop release.",
    "updateUrl": "https://cardstuffyes.ca/"
  }
]
```

Each `track`/`platform` pair must be unique. Versions must be stable `X.Y.Z` values, and the minimum-required version cannot exceed the latest version. Update destinations, when provided, must use HTTPS.

## Response and client behavior

A successful response includes `latestVersion`, `minimumRequiredVersion`, `updateAvailable`, `updateRequired`, `releaseNotes`, and `updateUrl`, along with the requested track, platform, and installed version.

- An optional update is available when the installed version is below `latestVersion`.
- An update is mandatory only when the installed version is below `minimumRequiredVersion`.
- A missing policy returns 404. Missing or invalid server configuration returns 503. Invalid query parameters return 400.
- Clients must not treat a failed policy check as permission to bypass an already-known mandatory update.
- This endpoint communicates release policy; it does not download, install, or execute client binaries. Use each platform's trusted update/distribution mechanism.
- The policy API is not a substitute for server-side API/protocol compatibility enforcement.

The endpoint is implemented on the `Server` branch. Browser, desktop, and future native/embedded clients still need to call it and present the appropriate update experience before this policy is operational end-to-end.
