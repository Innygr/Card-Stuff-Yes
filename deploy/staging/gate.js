"use strict";

/*
 * Keeps the staging copy private. Loaded before server.js, it asks for one
 * shared user name and password on every request, and tells search engines to
 * stay away. Only the container's own health check gets past it.
 */
const crypto = require("node:crypto");
const http = require("node:http");

const password = process.env.CSY_STAGING_PASSWORD || "";
if (password.length < 12) {
    console.error("CSY_STAGING_PASSWORD is missing or too short, so staging won't start.");
    process.exit(1);
}
delete process.env.CSY_STAGING_PASSWORD;
const digest = value => crypto.createHash("sha256").update(value).digest();
const expected = digest("Basic " + Buffer.from("staging:" + password).toString("base64"));
const LOOPBACK = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);

const createServer = http.createServer;
http.createServer = handler => createServer((req, res) => {
    const healthCheck = req.url === "/api/health" && LOOPBACK.has(req.socket.remoteAddress);
    if (!healthCheck && !crypto.timingSafeEqual(digest(req.headers.authorization || ""), expected)) {
        res.writeHead(401, {
            "WWW-Authenticate": 'Basic realm="Card Stuff Yes staging", charset="UTF-8"',
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "no-store",
            "X-Robots-Tag": "noindex, nofollow"
        });
        res.end("This is the Card Stuff Yes test site. Sign in to see it.\n");
        return;
    }
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
    handler(req, res);
});
