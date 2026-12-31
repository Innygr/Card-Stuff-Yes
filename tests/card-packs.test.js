"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const cards = JSON.parse(fs.readFileSync(path.join(root, "cards.json"), "utf8"));
const config = JSON.parse(fs.readFileSync(path.join(root, "card-packs.json"), "utf8"));
const handler = fs.readFileSync(path.join(root, "admin-management.js"), "utf8");
const migration = fs.readFileSync(path.join(root, "migrations", "008_card_pack_opening.sql"), "utf8");

test("Card Set 1 has two disjoint 60-card pack pools covering the full catalogue", () => {
    assert.equal(cards.length, 120);
    const cardIds = cards.map(card => card.id);
    assert.equal(new Set(cardIds).size, 120);
    assert.equal(config.packs.length, 2);
    const poolIds = config.packs.flatMap(pack => {
        assert.equal(pack.cardsPerOpen, 5);
        assert.equal(pack.poolCardIds.length, 60);
        return pack.poolCardIds;
    });
    assert.equal(new Set(poolIds).size, 120);
    assert.deepEqual([...poolIds].sort(), [...cardIds].sort());
});

test("pack opening uses owned pack inventory and stores idempotent results transactionally", () => {
    assert.match(handler, /account_pack_inventory/);
    assert.match(handler, /pack_openings/);
    assert.match(handler, /FOR UPDATE/);
    assert.match(handler, /crypto\.randomInt/);
    assert.match(handler, /Cross-origin request rejected/);
    assert.match(migration, /UNIQUE \(account_id, request_id\)/);
    assert.match(migration, /REFERENCES csy_private\.accounts\(id\) ON DELETE CASCADE/);
});

test("starter packs name real packs and are recorded once per account", () => {
    const starter = Object.entries(config.starterPacks);
    assert.ok(starter.length);
    for (const [id, count] of starter) {
        assert.ok(config.packs.some(pack => pack.id === id), id);
        assert.ok(Number.isInteger(count) && count > 0 && count <= 100, id);
    }
    const starterMigration = fs.readFileSync(path.join(root, "migrations", "011_starter_packs.sql"), "utf8");
    assert.match(starterMigration, /account_id text PRIMARY KEY/);
    assert.match(handler, /INSERT INTO csy_private\.starter_pack_grants[\s\S]{0,120}ON CONFLICT \(account_id\) DO NOTHING/);
});

test("a free pack is timed by the database and claimed in one step", () => {
    assert.ok(Number.isInteger(config.freePackHours) && config.freePackHours > 0);
    assert.match(handler, /DO UPDATE SET claimed_at = now\(\) WHERE last\.claimed_at <= now\(\) - make_interval/);
});
