"use strict";

/*
 * Lets the owner ask this server to install the newest Card Stuff Yes
 * package from GitHub (ghcr.io/innygr/card-stuff-yes:server).
 *
 * This process never touches Docker. It only creates an empty request file.
 * A small service on the host sees it, does a fixed update, and reports back
 * in a status file this container can read but not write. Nothing sent by
 * the browser reaches the host. See ADMIN-UPDATES.md.
 */

const fs = require("node:fs");
const path = require("node:path");
const { adminFor, isAllowedOrigin } = require("./admin-logs");

const IMAGE = "innygr/card-stuff-yes";
const REGISTRY = String(process.env.CSY_UPDATE_REGISTRY || "https://ghcr.io").replace(/\/+$/, "");
const UPDATE_DIR = process.env.CSY_UPDATE_DIR || "/app/private-updates";
const REQUEST_FILE = path.join(UPDATE_DIR, "request", "update");
const STATUS_FILE = path.join(UPDATE_DIR, "status", "status.json");
const STATES = new Set(["ready", "updating", "updated", "current", "failed", "rolled-back"]);
const UPDATE_LIMIT_MS = 15 * 60 * 1000;
const MANIFEST_TYPES = [
    "application/vnd.oci.image.index.v1+json",
    "application/vnd.oci.image.manifest.v1+json",
    "application/vnd.docker.distribution.manifest.list.v2+json",
    "application/vnd.docker.distribution.manifest.v2+json"
].join(", ");

const installed = Object.freeze({
    version: /^server-v[\w.-]{1,60}$/.test(process.env.CSY_VERSION || "") ? process.env.CSY_VERSION : null,
    revision: /^[0-9a-f]{40}$/.test(process.env.CSY_REVISION || "") ? process.env.CSY_REVISION : null
});

function send(res, status, data, headers = {}) {
    res.writeHead(status, {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        ...headers
    });
    res.end(JSON.stringify(data));
}

/* ---------- The newest package on GitHub ---------- */

function compareVersions(left, right) {
    const numbers = tag => tag.slice("server-v".length).split(".").map(Number);
    const a = numbers(left), b = numbers(right);
    return a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
}

async function registry(url, options = {}) {
    const response = await fetch(REGISTRY + url, { ...options, signal: AbortSignal.timeout(5000) });
    if (!response.ok && response.status !== 404) throw new Error("GitHub Packages answered " + response.status + ".");
    return response;
}

async function lookUpLatest() {
    const access = await registry("/token?scope=repository:" + IMAGE + ":pull");
    const headers = { Authorization: "Bearer " + (await access.json()).token };
    const digest = async tag => {
        const response = await registry("/v2/" + IMAGE + "/manifests/" + tag,
            { method: "HEAD", headers: { ...headers, Accept: MANIFEST_TYPES } });
        return response.ok ? response.headers.get("docker-content-digest") : null;
    };
    const list = await registry("/v2/" + IMAGE + "/tags/list?n=1000", { headers });
    const tags = list.ok ? (await list.json()).tags || [] : [];
    const newestTag = tags.filter(tag => /^server-v\d+\.\d+\.\d+$/.test(tag)).sort(compareVersions).pop() || null;
    const [latest, tagged, running] = await Promise.all([
        digest("server"),
        newestTag ? digest(newestTag) : null,
        installed.revision ? digest("sha-" + installed.revision.slice(0, 7)) : null
    ]);
    if (!latest) throw new Error("GitHub Packages has no \"server\" package.");
    return {
        // "server" is what gets installed, so only name a version if it is that version.
        version: tagged === latest ? newestTag : null,
        upToDate: running ? running === latest : null
    };
}

let cached = { at: 0, promise: null };
function latestPackage() {
    if (!cached.promise || Date.now() - cached.at > 60 * 1000) {
        cached = {
            at: Date.now(),
            promise: lookUpLatest().catch(error => {
                console.warn("Could not check GitHub for a newer package:", error.message);
                return { version: null, upToDate: null, error: "Could not check GitHub for the newest version." };
            })
        };
    }
    return cached.promise;
}

/* ---------- The updater on the host ---------- */

function readHostStatus() {
    let data;
    try {
        if (fs.statSync(STATUS_FILE).size > 4096) return null;
        data = JSON.parse(fs.readFileSync(STATUS_FILE, "utf8"));
    } catch { return null; }
    if (!data || !STATES.has(data.state)) return null;
    const time = value => typeof value === "string" && Number.isFinite(Date.parse(value)) ? value : null;
    return {
        state: data.state,
        step: typeof data.step === "string" ? data.step.slice(0, 40) : null,
        startedAt: time(data.startedAt),
        finishedAt: time(data.finishedAt)
    };
}

function requestedAt() {
    try { return fs.lstatSync(REQUEST_FILE).mtime.toISOString(); } catch { return null; }
}

function isUpdating(status) {
    return status.state === "updating" &&
        Date.now() - Date.parse(status.startedAt || 0) < UPDATE_LIMIT_MS;
}

/* ---------- Routes ---------- */

async function handleAdminUpdate(req, res, url) {
    if (url.pathname !== "/api/admin/update") return false;
    const admin = await adminFor(req);
    if (!admin) {
        send(res, 401, { error: "Sign in to your Card Stuff Yes account." });
        return true;
    }
    if (!["owner", "admin"].includes(admin.rank)) {
        send(res, 403, { error: "Owner or admin access required." });
        return true;
    }

    if (req.method === "GET") {
        const host = readHostStatus();
        send(res, 200, {
            canUpdate: admin.rank === "owner",
            installed,
            latest: await latestPackage(),
            updater: host,
            requestedAt: requestedAt()
        });
        return true;
    }

    if (req.method !== "POST") {
        send(res, 405, { error: "Method not allowed." }, { Allow: "GET, POST" });
        return true;
    }
    if (!isAllowedOrigin(req)) {
        send(res, 403, { error: "Cross-origin request rejected." });
        return true;
    }
    // A JSON content type forces a CORS preflight, so a plain form can't do this.
    if (!/^application\/json(?:;|$)/i.test(String(req.headers["content-type"] || ""))) {
        send(res, 415, { error: "Content-Type must be application/json." });
        return true;
    }
    if (admin.rank !== "owner") {
        send(res, 403, { error: "Only the owner can update the server." });
        return true;
    }
    const host = readHostStatus();
    if (!host) {
        send(res, 503, { error: "Updates aren't set up on this server yet." });
        return true;
    }
    if (isUpdating(host) || requestedAt()) {
        send(res, 409, { error: "An update is already on its way." });
        return true;
    }
    try {
        fs.writeFileSync(REQUEST_FILE, "", { flag: "wx", mode: 0o600 });
    } catch (error) {
        if (error.code === "EEXIST") send(res, 409, { error: "An update is already on its way." });
        else {
            console.error("Could not request an update:", error.message);
            send(res, 500, { error: "The update request could not be saved. Check the updater folder's permissions." });
        }
        return true;
    }
    cached = { at: 0, promise: null };
    console.log("Server update requested by " + JSON.stringify(admin.username) + ".");
    send(res, 202, { requested: true });
    return true;
}

module.exports = { handleAdminUpdate };
