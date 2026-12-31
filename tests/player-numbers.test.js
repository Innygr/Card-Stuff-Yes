"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const read = name => fs.readFileSync(path.resolve(__dirname, "..", name), "utf8");

test("account pages show the player number and never the player ID that signs a browser in", () => {
    for (const page of ["account.js", "profile.js"]) {
        assert.match(read(page), /textContent = (?:player|currentPlayer)\.playerNumber/, page);
        assert.doesNotMatch(read(page), /textContent\s*=\s*(?:String\()?(?:player|currentPlayer)\.id\b/, page);
    }
});

test("sign-in works before and after the player number migration", () => {
    // Naming the column directly would break every sign-in until the migration has run.
    assert.doesNotMatch(read("postgres-account-auth.js"), /\ba\.player_number\b/);
    assert.match(read("migrations/010_player_numbers.sql"), /row_number\(\) OVER \(ORDER BY created_at, id\)/);
});
