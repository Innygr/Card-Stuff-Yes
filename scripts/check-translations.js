"use strict";

/*
 * Checks that every player page listed here is fully covered by i18n-fr.js:
 * text in the HTML, t("...") calls in its scripts, card effects, and the
 * messages the game server sends.
 */
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const read = name => fs.readFileSync(path.join(root, name), "utf8");
const PAGES = ["index.html", "homepage.html", "how-to-play.html", "multiplayer.html"];
const SCRIPTS = ["homepage.js", "homepage-alerts.js", "loading.js", "multiplayer.js"];

// One example of each message in server.js on the Server branch.
const SERVER_MESSAGES = [
    "Ana draws a card.", "Ana has no cards left to draw.",
    "Both challengers fall. The match is a draw.", "Ana wins the match!",
    "Ana resolves Burn: Bo takes 3 damage.", "Ana resolves Burn: Bo takes 3 damage (1 blocked).",
    "Ana resolves Wall: Ana gains 2 shield.", "Ana resolves Mend: Ana restores 1 health.",
    "Ana resolves Study: Ana draws 2 card(s).", "Ana draws 1 card from Magik resonance.",
    "Ana gains 3 Gilded shield.", "Ana pays 1 health to Blood Magik.",
    "Bo loses 1 health to Dark Magik, bypassing shield.",
    "Ana plays Astral Spark for 4 health damage.", "Ana plays Astral Spark for 0 health damage (4 blocked).",
    "Ana loses 2 health to Blood Price.", "Ana gains 3 shield.",
    "Ana plays Astral Guard and gains 4 shield.", "Ana plays Renewal and restores 9 health.",
    "Ana plays Deep Study and draws 3 card(s).", "Ana created a match. Waiting for another player.",
    "Bo joined. The battle begins!", "Ana left the match. Bo wins by forfeit.",
    "Ana left the match. The match ended.", "Ana spends 1 Magik to draw a card.", "Ana ends their turn.",
    "Choose one of your saved decks.", "Sign in to play with a saved deck.",
    "That deck no longer exists. Choose another one.", "A deck needs exactly 60 cards to play online.",
    "A deck can have up to 4 copies of a card to play online.",
    "That deck has cards that are no longer available. Update it in the deck builder.",
    "You no longer have every card in that deck. Update it in the deck builder.",
    "Request failed (500).", "Match not found.", "You are not a player in this match.",
    "Choose a name with at least 2 characters.", "The match service is at capacity. Please try again later.",
    "Finish or leave your current match before creating another.", "That match has already started.",
    "You cannot join your own match.", "You are already in another match. Leave it before joining this one.",
    "This match is not active.", "It is not your turn.", "Choose a card to play.",
    "That card is not in your hand.", "Unknown card.",
    "Not enough Magik resources to pay for that card and its abilities.",
    "You have already used your Magik draw this turn.", "Unknown action.", "Origin is not allowed.",
    "The guest player service is at capacity. Please try again later.", "Internal server error."
];

const sandbox = { window: {} };
vm.runInNewContext(read("i18n-fr.js"), sandbox);
const { messages, patterns } = sandbox.window.CSY_FRENCH;
const has = text => Object.prototype.hasOwnProperty.call(messages, text);
const failures = new Set();

function requireMessage(text, source) {
    const clean = text.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").trim().replace(/\s+/g, " ");
    // Skip numbers, symbols and codes with no words in them.
    if (/[a-z]{2}/i.test(clean) && !has(clean)) failures.add(source + ": no French for \"" + clean + "\"");
}

for (const page of PAGES) {
    const html = read(page).replace(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>/gi, "");
    for (const file of ["i18n-fr.js", "i18n.js", "i18n.css"]) {
        if (!read(page).includes("./" + file)) failures.add(page + ": does not load " + file);
    }
    if (!html.includes("data-language-switch")) failures.add(page + ": has no language switch");
    for (const text of html.split(/<[^>]*>/)) requireMessage(text, page);
    for (const match of html.matchAll(/\s(?:placeholder|aria-label|title|alt)\s*=\s*"([^"]+)"/gi)) requireMessage(match[1], page);
}

for (const script of SCRIPTS) {
    for (const match of read(script).matchAll(/\b(?:t|translate)\(\s*("(?:[^"\\]|\\.)*")/g)) {
        requireMessage(JSON.parse(match[1]), script);
    }
}

for (const [english, french] of Object.entries(messages)) {
    const names = text => (text.match(/\{\w+\}/g) || []).sort().join();
    if (!french.trim()) failures.add("i18n-fr.js: empty French for \"" + english + "\"");
    if (names(english) !== names(french)) failures.add("i18n-fr.js: placeholders differ in \"" + english + "\"");
}

const covered = text => has(text) || patterns.some(([pattern]) => pattern.test(text));
for (const card of JSON.parse(read("cards.json"))) {
    if (!covered(card.effect)) failures.add("cards.json: no French for effect \"" + card.effect + "\"");
}
for (const text of SERVER_MESSAGES) {
    if (!covered(text)) failures.add("server message: no French for \"" + text + "\"");
}

if (failures.size) {
    console.error("Translation check failed:");
    for (const failure of failures) console.error(" - " + failure);
    process.exitCode = 1;
} else {
    console.log("Translation check passed: " + PAGES.length + " pages and " + Object.keys(messages).length + " French messages.");
}
