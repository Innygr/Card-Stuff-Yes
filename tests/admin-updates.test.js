"use strict";

const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const root = path.resolve(__dirname, "..");
const read = name => fs.readFileSync(path.join(root, name), "utf8");
const updates = fs.mkdtempSync(path.join(os.tmpdir(), "csy-updates-"));
const requestFile = path.join(updates, "request", "update");
const statusFile = path.join(updates, "status", "status.json");
const revision = "abcdef0123456789abcdef0123456789abcdef01";

process.env.CSY_ACCOUNT_STORAGE = "postgres";
process.env.CSY_UPDATE_DIR = updates;
process.env.CSY_VERSION = "server-v1.0.9";
process.env.CSY_REVISION = revision;

const tokens = { owner: "a".repeat(64), admin: "c".repeat(64), player: "b".repeat(64) };
const ranks = new Map(Object.entries(tokens).map(([rank, token]) =>
    [crypto.createHash("sha256").update(token).digest("hex"), rank]));
require("../db").getPool = () => ({
    async query(sql, params = []) {
        const rank = sql.includes("FROM csy_private.account_sessions s") && ranks.get(params[0]);
        return rank ? { rowCount: 1, rows: [{
            id: "acct_" + "1".repeat(32), player_id: "a".repeat(48), username: "test-" + rank,
            password_hash: "hash", rank, created_at: new Date(), display_name: "", bio: "",
            expires_at: new Date(Date.now() + 60000)
        }] } : { rows: [], rowCount: 0 };
    }
});

// A stand-in for GitHub Packages. "server" is server-v1.0.10; this server runs server-v1.0.9.
const digests = { server: "sha256:new", "server-v1.0.10": "sha256:new", "server-v1.0.9": "sha256:old", "sha-abcdef0": "sha256:old" };
const registry = http.createServer((req, res) => {
    if (req.url.startsWith("/token")) return res.end(JSON.stringify({ token: "anonymous" }));
    if (req.headers.authorization !== "Bearer anonymous") { res.writeHead(401); return res.end(); }
    if (req.url.includes("/tags/list")) return res.end(JSON.stringify({ tags: Object.keys(digests) }));
    const digest = digests[req.url.split("/").pop()];
    res.writeHead(digest ? 200 : 404, digest ? { "Docker-Content-Digest": digest } : {});
    res.end();
});

let server, base;
test.before(async () => {
    fs.mkdirSync(path.join(updates, "request"));
    fs.mkdirSync(path.join(updates, "status"));
    await new Promise(resolve => registry.listen(0, "127.0.0.1", resolve));
    process.env.CSY_UPDATE_REGISTRY = "http://127.0.0.1:" + registry.address().port;
    const { handleAdminUpdate } = require("../admin-update-service");
    server = http.createServer(async (req, res) => {
        if (!await handleAdminUpdate(req, res, new URL(req.url, "http://localhost"))) { res.writeHead(418); res.end(); }
    });
    await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
    base = "http://127.0.0.1:" + server.address().port;
});
test.after(async () => {
    server.closeAllConnections();
    registry.closeAllConnections();
    await Promise.all([new Promise(resolve => server.close(resolve)), new Promise(resolve => registry.close(resolve))]);
    fs.rmSync(updates, { recursive: true, force: true });
});
test.beforeEach(() => {
    fs.rmSync(requestFile, { force: true });
    fs.writeFileSync(statusFile, JSON.stringify({ state: "ready" }));
});

const call = (rank, options = {}) => fetch(base + "/api/admin/update", {
    ...options,
    headers: { ...(rank ? { Cookie: "csyAccountSession=" + tokens[rank] } : {}), ...options.headers }
});
const ask = (rank, headers = {}) => call(rank, {
    method: "POST", body: "{}", headers: { "Content-Type": "application/json", Origin: base, ...headers }
});
const requested = () => fs.existsSync(requestFile);

test("only the owner can start an update", async () => {
    for (const [rank, status] of [[null, 401], ["player", 403], ["admin", 403]]) {
        assert.equal((await ask(rank)).status, status, String(rank));
        assert.equal(requested(), false, String(rank));
    }
    assert.equal((await ask("owner")).status, 202);
    assert.equal(requested(), true);
    assert.equal(fs.readFileSync(requestFile, "utf8"), "", "nothing from the browser is passed on");
});

test("an update can't be started from another site", async () => {
    assert.equal((await ask("owner", { Origin: "https://evil.example" })).status, 403);
    assert.equal((await ask("owner", { "Content-Type": "text/plain" })).status, 415);
    assert.equal((await call("owner", { method: "DELETE" })).status, 405);
    assert.equal(requested(), false);
});

test("a second update waits for the first", async () => {
    assert.equal((await ask("owner")).status, 202);
    assert.equal((await ask("owner")).status, 409);
    fs.rmSync(requestFile);
    fs.writeFileSync(statusFile, JSON.stringify({ state: "updating", step: "download", startedAt: new Date().toISOString() }));
    assert.equal((await ask("owner")).status, 409);
    fs.writeFileSync(statusFile, JSON.stringify({ state: "updating", step: "download", startedAt: "2026-01-01T00:00:00Z" }));
    assert.equal((await ask("owner")).status, 202, "an update that died doesn't block the next one");
});

test("the button is refused until the host is set up", async () => {
    for (const content of [null, "not json", JSON.stringify({ state: "<b>odd</b>" })]) {
        if (content === null) fs.rmSync(statusFile); else fs.writeFileSync(statusFile, content);
        assert.equal((await ask("owner")).status, 503);
        assert.equal((await (await call("owner")).json()).updater, null);
    }
    assert.equal(requested(), false);
});

test("owners and admins see the versions, and nobody else does", async () => {
    assert.equal((await call(null)).status, 401);
    assert.equal((await call("player")).status, 403);
    const admin = await (await call("admin")).json();
    assert.equal(admin.canUpdate, false);
    const data = await (await call("owner")).json();
    assert.equal(data.canUpdate, true);
    assert.deepEqual(data.installed, { version: "server-v1.0.9", revision });
    assert.deepEqual(data.latest, { version: "server-v1.0.10", upToDate: false });
});

test("the container gets no Docker access and the host script never reads the request", () => {
    const override = read("deploy/admin-updates/compose.override.yaml");
    assert.doesNotMatch(override + read("compose.yaml"), /docker\.sock|privileged:/);
    assert.match(override, /private-updates\/status:\/app\/private-updates\/status:ro/);
    const uses = read("deploy/admin-updates/card-stuff-yes-admin-update").split("\n").filter(line => line.includes('"$REQUEST"'));
    assert.deepEqual(uses, ['rm -rf -- "$REQUEST"']);
    assert.match(read("server.js"), /"admin-update-service\.js"/);
    assert.match(read(".dockerignore"), /^private-updates$/m);
});
