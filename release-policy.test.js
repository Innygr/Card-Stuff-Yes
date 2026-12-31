"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const {
    compareVersions,
    createPolicyResponse,
    handleReleasePolicy,
    readPolicies
} = require("./release-policy");

const policy = {
    track: "web",
    platform: "browser",
    latestVersion: "2.4.0",
    minimumRequiredVersion: "2.2.0",
    releaseNotes: "Security and compatibility fixes.",
    updateUrl: "https://cardstuffyes.ca/"
};

test("semantic version comparison uses numeric components", () => {
    assert.equal(compareVersions("1.10.0", "1.9.0"), 1);
    assert.equal(compareVersions("2.0.0", "2.0.0"), 0);
    assert.equal(compareVersions("1.9.9", "2.0.0"), -1);
    assert.throws(() => compareVersions("v1.0.0", "1.0.0"), TypeError);
});

test("release policy marks optional updates without blocking supported clients", () => {
    const result = createPolicyResponse(policy, "2.2.0");
    assert.equal(result.updateAvailable, true);
    assert.equal(result.updateRequired, false);
    assert.equal(result.minimumRequiredVersion, "2.2.0");
});

test("release policy marks clients below the minimum as requiring an update", () => {
    const result = createPolicyResponse(policy, "2.1.9");
    assert.equal(result.updateAvailable, true);
    assert.equal(result.updateRequired, true);
});

test("current latest clients are not offered an update", () => {
    const result = createPolicyResponse(policy, "2.4.0");
    assert.equal(result.updateAvailable, false);
    assert.equal(result.updateRequired, false);
});

test("release policy configuration rejects unsafe or inconsistent entries", () => {
    assert.equal(readPolicies(JSON.stringify([policy])).valid, true);
    assert.equal(readPolicies(JSON.stringify([{ ...policy, updateUrl: "http://example.com" }])).valid, false);
    assert.equal(readPolicies(JSON.stringify([{ ...policy, minimumRequiredVersion: "3.0.0" }])).valid, false);
    assert.equal(readPolicies(JSON.stringify([policy, policy])).valid, false);
});

test("release policy endpoint validates method and query parameters", async () => {
    const original = process.env.CSY_RELEASE_POLICIES;
    process.env.CSY_RELEASE_POLICIES = JSON.stringify([policy]);
    try {
        const invoke = async (method, query) => {
            let status;
            let body;
            const res = {
                writeHead(code) { status = code; },
                end(value) { body = JSON.parse(value); }
            };
            const handled = await handleReleasePolicy(
                { method },
                res,
                new URL("https://api.cardstuffyes.ca/api/releases/policy" + query)
            );
            return { handled, status, body };
        };

        assert.equal((await invoke("POST", "?track=web&platform=browser&version=2.0.0")).status, 405);
        assert.equal((await invoke("GET", "?track=web&platform=browser&version=bad")).status, 400);
        assert.equal((await invoke("GET", "?track=web&platform=browser&version=2.0.0")).status, 200);
        assert.equal((await invoke("GET", "?track=mobile&platform=android&version=2.0.0")).status, 404);
    } finally {
        if (original === undefined) delete process.env.CSY_RELEASE_POLICIES;
        else process.env.CSY_RELEASE_POLICIES = original;
    }
});

test("release policy endpoint fails closed when policy configuration is unavailable", async () => {
    const original = process.env.CSY_RELEASE_POLICIES;
    delete process.env.CSY_RELEASE_POLICIES;
    try {
        let status;
        const res = { writeHead(code) { status = code; }, end() {} };
        await handleReleasePolicy(
            { method: "GET" },
            res,
            new URL("https://api.cardstuffyes.ca/api/releases/policy?track=web&platform=browser&version=1.0.0")
        );
        assert.equal(status, 503);
    } finally {
        if (original !== undefined) process.env.CSY_RELEASE_POLICIES = original;
    }
});
