"use strict";

/*
 * Puts the website on top of the server for staging:
 *   node prepare-site.js <website folder> <server folder> <label>
 *
 * The website's links and API calls name the live cardstuffyes.ca addresses.
 * Here they all become links within staging, so testing can't reach the live
 * site by accident. The build fails if one is left.
 */
const fs = require("node:fs");
const path = require("node:path");

const [site, target, label = "Staging"] = process.argv.slice(2);
const PAGES = {
    "": "/homepage.html", www: "/homepage.html", play: "/cardgame.html", pvp: "/multiplayer.html",
    cards: "/set-manager.html", decks: "/deckbuild.html", account: "/account.html",
    profile: "/profile.html", settings: "/settings.html", news: "/news.html",
    help: "/how-to-play.html", admin: "/admin.html"
};
const LIVE_LINK = /https:\/\/(?:([a-z]+)\.)?cardstuffyes\.ca(\/[^"'`\s<>)]*)?/g;

const list = folder => fs.readdirSync(folder, { withFileTypes: true }).filter(entry => entry.isFile()).map(entry => entry.name);
const read = (folder, name) => fs.readFileSync(path.join(folder, name), "utf8");

// Scripts that a page loads. Both branches also hold server files, which must stay as they are.
const pageScripts = folder => new Set(list(folder).filter(name => name.endsWith(".html")).flatMap(name =>
    [...read(folder, name).matchAll(/\ssrc\s*=\s*["'](?:\.?\/)?([\w-]+\.js)["']/g)].map(match => match[1])));

function toStaging(text) {
    return text.replace(LIVE_LINK, (link, subdomain = "", rest = "") => {
        if (!(subdomain in PAGES)) return link;
        return rest === "" || rest === "/" ? PAGES[subdomain] : rest;
    });
}

const scripts = pageScripts(site);
for (const name of list(site)) {
    if (/\.(html|css|png|jpe?g|webp|svg|ico|mp3)$/i.test(name) || scripts.has(name)) {
        fs.copyFileSync(path.join(site, name), path.join(target, name));
    }
}
for (const folder of ["card-art", "errors"]) {
    if (fs.existsSync(path.join(site, folder))) fs.cpSync(path.join(site, folder), path.join(target, folder), { recursive: true });
}

// Pages that only the server branch has, such as the password reset, need this too.
const left = [];
for (const name of [...list(target).filter(name => name.endsWith(".html")), ...pageScripts(target)]) {
    if (name === "runtime-config.js" || !fs.existsSync(path.join(target, name))) continue;
    const text = toStaging(read(target, name));
    if (text.match(LIVE_LINK)) left.push(name);
    fs.writeFileSync(path.join(target, name), text);
}
if (left.length) {
    console.error("These files still point at the live site: " + left.join(", "));
    process.exit(1);
}

const routes = {};
for (const [name, page] of Object.entries(PAGES)) if (name && name !== "www") routes[name] = page;
routes.home = PAGES[""];
fs.writeFileSync(path.join(target, "runtime-config.js"), `"use strict";

// Written by deploy/staging/prepare-site.js. Everything stays on this address.
window.CSY_CONFIG = Object.freeze({
    apiBaseUrl: window.location.origin,
    routes: Object.freeze(${JSON.stringify(routes)})
});
window.addEventListener("DOMContentLoaded", () => {
    const badge = document.createElement("div");
    badge.textContent = ${JSON.stringify(label)};
    badge.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:6px;white-space:nowrap;z-index:2147483647;padding:2px 10px;border-radius:8px;background:#ffd166;color:#14213d;font:600 12px/1.4 system-ui,sans-serif;pointer-events:none;opacity:.9";
    document.body.append(badge);
});
`);
console.log("Website ready.");
