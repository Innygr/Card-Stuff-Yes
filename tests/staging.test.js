"use strict";

const assert = require("node:assert/strict");
const { spawn, spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const staging = path.resolve(__dirname, "..", "deploy", "staging");
const temporary = t => {
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), "csy-staging-"));
    t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
    return folder;
};

test("staging pages never link to or call the live site", t => {
    const root = temporary(t), site = path.join(root, "site"), app = path.join(root, "app");
    fs.mkdirSync(site); fs.mkdirSync(app);
    const write = (folder, name, text) => fs.writeFileSync(path.join(folder, name), text);
    write(site, "index.html", '<script src="./page.js"></script><a href="https://play.cardstuffyes.ca/">Play</a><a href="https://account.cardstuffyes.ca/login.html?a=1">Sign in</a>');
    write(site, "page.js", 'location.href = "https://cardstuffyes.ca/";');
    write(site, "postgres-account-auth.js", "old copy");
    write(site, "runtime-config.js", '"https://api.cardstuffyes.ca"');
    write(app, "postgres-account-auth.js", "the server's own file");
    write(app, "reset.html", '<a href="https://account.cardstuffyes.ca/">Account</a>');
    const prepare = () => spawnSync(process.execPath, [path.join(staging, "prepare-site.js"), site, app, "Staging: test"], { encoding: "utf8" });

    assert.equal(prepare().status, 0);
    const read = name => fs.readFileSync(path.join(app, name), "utf8");
    assert.match(read("index.html"), /href="\/cardgame\.html".*href="\/login\.html\?a=1"/);
    assert.equal(read("page.js"), 'location.href = "/homepage.html";');
    assert.match(read("reset.html"), /href="\/account\.html"/);
    assert.equal(read("postgres-account-auth.js"), "the server's own file");
    assert.match(read("runtime-config.js"), /apiBaseUrl: window\.location\.origin/);
    assert.doesNotMatch(read("runtime-config.js"), /cardstuffyes\.ca/);

    write(site, "page.js", 'fetch("https://api.cardstuffyes.ca/api/cards");');
    const refused = prepare();
    assert.equal(refused.status, 1);
    assert.match(refused.stderr, /page\.js/);
});

test("staging asks for its password on every request", async t => {
    const folder = temporary(t), app = path.join(folder, "app.js");
    fs.writeFileSync(app, 'const s = require("node:http").createServer((q, r) => r.end("inside")).listen(0, "127.0.0.1", () => console.log(s.address().port));');
    const run = password => spawn(process.execPath, ["-r", path.join(staging, "gate.js"), app],
        { env: { ...process.env, CSY_STAGING_PASSWORD: password }, stdio: ["ignore", "pipe", "ignore"] });

    const unset = run("");
    assert.equal(await new Promise(resolve => unset.on("exit", resolve)), 1, "no password, no staging");

    const child = run("correct-horse-battery");
    t.after(() => child.kill());
    const base = "http://127.0.0.1:" + String(await new Promise(resolve => child.stdout.once("data", resolve))).trim();
    const get = (url, user) => fetch(base + url, { headers: user ? { Authorization: "Basic " + Buffer.from(user).toString("base64") } : {} });
    assert.equal((await get("/")).status, 401);
    assert.equal((await get("/api/me")).status, 401);
    assert.equal((await get("/", "staging:wrong")).status, 401);
    assert.equal((await get("/api/health")).status, 200, "the container's own health check");
    const inside = await get("/", "staging:correct-horse-battery");
    assert.equal(await inside.text(), "inside");
    assert.match(inside.headers.get("x-robots-tag"), /noindex/);
});

test("staging shares no name, port, volume or email key with the live game", () => {
    const compose = fs.readFileSync(path.join(staging, "compose.yaml"), "utf8");
    assert.match(compose, /^name: csy-staging$/m);
    assert.doesNotMatch(compose, /container_name|card-stuff-yes-data|RESEND|ghcr\.io|:6565:6565|docker\.sock/);
});
