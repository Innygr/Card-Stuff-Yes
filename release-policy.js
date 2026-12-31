"use strict";

const VERSION_PATTERN = /^(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)$/;
const IDENTIFIER_PATTERN = /^[a-z0-9][a-z0-9._-]{0,31}$/;

function parseVersion(value) {
    if (typeof value !== "string" || !VERSION_PATTERN.test(value)) return null;
    return value.split(".").map(Number);
}

function compareVersions(left, right) {
    const a = parseVersion(left);
    const b = parseVersion(right);
    if (!a || !b) throw new TypeError("Versions must use stable semantic versioning (X.Y.Z).");
    for (let index = 0; index < 3; index += 1) {
        if (a[index] !== b[index]) return a[index] < b[index] ? -1 : 1;
    }
    return 0;
}

function validPolicy(item) {
    if (!item || typeof item !== "object" || Array.isArray(item)) return false;
    if (typeof item.track !== "string" || !IDENTIFIER_PATTERN.test(item.track)) return false;
    if (typeof item.platform !== "string" || !IDENTIFIER_PATTERN.test(item.platform)) return false;
    if (!parseVersion(item.latestVersion) || !parseVersion(item.minimumRequiredVersion)) return false;
    if (compareVersions(item.minimumRequiredVersion, item.latestVersion) > 0) return false;
    if (item.releaseNotes !== undefined &&
        (typeof item.releaseNotes !== "string" || item.releaseNotes.length > 4000)) return false;
    if (item.updateUrl !== undefined && item.updateUrl !== null) {
        if (typeof item.updateUrl !== "string" || item.updateUrl.length > 2048) return false;
        try {
            const url = new URL(item.updateUrl);
            if (url.protocol !== "https:" || url.username || url.password) return false;
        } catch {
            return false;
        }
    }
    return true;
}

function readPolicies(raw = process.env.CSY_RELEASE_POLICIES) {
    if (typeof raw !== "string" || !raw.trim()) {
        return { configured: false, policies: [] };
    }
    let parsed;
    try {
        parsed = JSON.parse(raw);
    } catch {
        return { configured: true, valid: false, policies: [] };
    }
    if (!Array.isArray(parsed) || !parsed.every(validPolicy)) {
        return { configured: true, valid: false, policies: [] };
    }
    const keys = parsed.map(item => item.track + ":" + item.platform);
    if (new Set(keys).size !== keys.length) {
        return { configured: true, valid: false, policies: [] };
    }
    return { configured: true, valid: true, policies: parsed };
}

function createPolicyResponse(policy, currentVersion) {
    return {
        track: policy.track,
        platform: policy.platform,
        currentVersion,
        latestVersion: policy.latestVersion,
        minimumRequiredVersion: policy.minimumRequiredVersion,
        updateAvailable: compareVersions(currentVersion, policy.latestVersion) < 0,
        updateRequired: compareVersions(currentVersion, policy.minimumRequiredVersion) < 0,
        releaseNotes: policy.releaseNotes || "",
        updateUrl: policy.updateUrl || null
    };
}

async function handleReleasePolicy(req, res, url) {
    if (url.pathname !== "/api/releases/policy") return false;
    const send = (status, data) => {
        res.writeHead(status, {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff"
        });
        res.end(JSON.stringify(data));
    };
    if (req.method !== "GET") {
        send(405, { error: "Method not allowed." });
        return true;
    }

    const track = url.searchParams.get("track") || "";
    const platform = url.searchParams.get("platform") || "";
    const version = url.searchParams.get("version") || "";
    if (!IDENTIFIER_PATTERN.test(track) || !IDENTIFIER_PATTERN.test(platform) || !parseVersion(version)) {
        send(400, { error: "Valid track, platform, and X.Y.Z version parameters are required." });
        return true;
    }

    const configured = readPolicies();
    if (!configured.configured || !configured.valid) {
        send(503, { error: "Release policy is not configured." });
        return true;
    }
    const policy = configured.policies.find(item => item.track === track && item.platform === platform);
    if (!policy) {
        send(404, { error: "No release policy exists for this client track and platform." });
        return true;
    }

    send(200, createPolicyResponse(policy, version));
    return true;
}

module.exports = {
    compareVersions,
    createPolicyResponse,
    handleReleasePolicy,
    readPolicies
};
