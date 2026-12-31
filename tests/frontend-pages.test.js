"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const read = name => fs.readFileSync(path.join(root, name), "utf8");
const pages = fs.readdirSync(root).filter(name => name.endsWith(".html"));
const pageScripts = new Set(pages.flatMap(page =>
    [...read(page).matchAll(/<script\b[^>]*?\bsrc\s*=\s*["']([^"']+)["']/gi)]
        .map(match => match[1].replace(/^\.?\//, "").split(/[?#]/)[0])
        .filter(source => !/^[a-z]+:|^\//i.test(source))
));

// deckbuild.html is the pre-migration page: its script exists only on main.
// Remove this entry when the compatibility copy is updated or deleted.
const MISSING_ON_SERVER = new Set(["deckbuild.js"]);

test("pages are plain HTML without wrappers around the document", () => {
    for (const page of pages) {
        const html = read(page);
        assert.match(html, /^\s*(?:<!--[\s\S]*?-->\s*)*<!doctype html>/i, page);
        assert.doesNotMatch(html, /```\s*$/, page);
    }
});

test("password forms never submit through the URL", () => {
    for (const page of pages) {
        for (const [, attributes, body] of read(page).matchAll(/<form\b([^>]*)>([\s\S]*?)<\/form>/gi)) {
            if (/type\s*=\s*["']password["']/i.test(body)) {
                assert.match(attributes, /\bmethod\s*=\s*["']post["']/i, page);
            }
        }
    }
});

test("scripts used by pages parse and are not entirely commented out", () => {
    assert.ok(pageScripts.has("admin-login.js"));
    for (const name of pageScripts) {
        if (MISSING_ON_SERVER.has(name)) continue;
        const source = read(name);
        assert.doesNotThrow(() => new vm.Script(source, { filename: name }));
        const code = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").trim();
        assert.ok(code, name + " contains only comments");
    }
});
