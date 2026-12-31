"use strict";

/*
 * The Game updates page. It shows what the server reports and asks it to
 * start an update; the server decides who may do that.
 */
(function () {
    const $ = id => document.getElementById(id);
    const apiBase = String(window.CSY_CONFIG?.apiBaseUrl || "").replace(/\/+$/, "");
    const LOGIN = "https://account.cardstuffyes.ca/login.html?returnTo=" + encodeURIComponent("https://admin.cardstuffyes.ca/admin-updates.html");
    const STEPS = {
        download: "Downloading the newest version…",
        restart: "Restarting the game with the new version…",
        rollback: "The new version didn't start. Putting the old one back…"
    };
    const SLOW_START_MS = 45 * 1000;
    const GIVE_UP_MS = 15 * 60 * 1000;
    let waiting = false;
    let timer = null;

    function setStatus(text, type) {
        if ($("update-status").textContent !== text) $("update-status").textContent = text;
        $("update-status").className = "status-message" + (type ? " " + type : "");
    }

    function versionName(version) {
        return version ? version.replace(/^server-/, "") : null;
    }

    function pollSoon() {
        window.clearTimeout(timer);
        timer = window.setTimeout(refresh, 3000);
    }

    function describe(data) {
        const updater = data.updater;
        if (!updater) return ["Updates aren't set up on this server yet. Follow ADMIN-UPDATES.md once, then this page will work.", ""];
        const started = Date.parse(updater.startedAt || "");
        if (data.requestedAt) {
            return Date.now() - Date.parse(data.requestedAt) > SLOW_START_MS
                ? ["The updater on the server isn't answering. Check that card-stuff-yes-admin-update.path is running.", "error"]
                : ["Starting the update…", "", true];
        }
        if (updater.state === "updating") {
            return Date.now() - started > GIVE_UP_MS
                ? ["The last update stopped partway. You can try again.", "error"]
                : [STEPS[updater.step] || "Updating…", "", true];
        }
        if (waiting && updater.state === "updated") return ["Updated. The new version is running.", "success"];
        if (waiting && updater.state === "current") return ["This server already had the newest version.", "success"];
        if (updater.state === "rolled-back") return ["The last update didn't start, so the old version is running again. The server logs say why.", "error"];
        if (updater.state === "failed") {
            return [updater.step === "rollback"
                ? "The last update failed and the old version couldn't be put back. The server needs a look."
                : "The last update couldn't be downloaded. Nothing changed.", "error"];
        }
        if (data.latest.error) return [data.latest.error, "error"];
        if (data.latest.upToDate === true) return ["You have the newest version.", "success"];
        if (data.latest.upToDate === false) return ["A newer version is ready to install.", ""];
        return ["Can't tell if this version is the newest. Updating is safe either way.", ""];
    }

    function render(data) {
        const [text, type, busy] = describe(data);
        setStatus(text, type);
        $("update-panel").hidden = false;
        $("installed-version").textContent = versionName(data.installed.version) || (data.installed.revision ? data.installed.revision.slice(0, 7) : "Unknown");
        $("latest-version").textContent = versionName(data.latest.version) || "Unknown";
        const finished = Date.parse(data.updater?.finishedAt || "");
        $("last-update").textContent = Number.isFinite(finished) ? new Date(finished).toLocaleString() : "None yet";

        const parts = /^server-v(\d+)\.(\d+)\.(\d+)$/.exec(data.latest.version || "");
        if (parts) {
            const next = "server-v" + parts[1] + "." + parts[2] + "." + (Number(parts[3]) + 1);
            $("next-tag").textContent = next;
            $("publish-link").href = "https://github.com/Innygr/Card-Stuff-Yes/releases/new?target=Server&tag=" + next;
        }

        const confirming = !$("update-confirm").hidden;
        $("update-owner-note").hidden = data.canUpdate;
        $("update-button").hidden = !data.canUpdate || !data.updater || confirming;
        $("update-button").disabled = Boolean(busy);
        if (busy) {
            waiting = true;
            pollSoon();
        }
    }

    async function refresh() {
        let response;
        try {
            response = await fetch(apiBase + "/api/admin/update", { credentials: "include", cache: "no-store" });
        } catch { response = null; }
        // While the container restarts, the proxy answers with 502 or nothing at all.
        if (!response || response.status >= 502) {
            if (waiting) {
                setStatus(STEPS.restart, "");
                pollSoon();
            } else setStatus("The server isn't answering. Reload this page to try again.", "error");
            return;
        }
        const data = await response.json().catch(() => ({}));
        if (response.status === 401) {
            if (waiting) {
                setStatus("The server restarted and signed you out. Sign in again to see how the update went.", "");
                $("update-panel").hidden = true;
            } else window.location.replace(LOGIN);
            return;
        }
        if (!response.ok) {
            $("update-panel").hidden = true;
            setStatus(data.error || "The server couldn't check for updates.", "error");
            return;
        }
        render(data);
    }

    function askToConfirm(open) {
        $("update-confirm").hidden = !open;
        $("update-button").hidden = open;
        $(open ? "update-yes" : "update-button").focus();
    }

    async function startUpdate() {
        askToConfirm(false);
        $("update-button").disabled = true;
        setStatus("Starting the update…", "");
        try {
            const response = await fetch(apiBase + "/api/admin/update", {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: "{}"
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok && response.status !== 409) throw new Error(data.error || "The update couldn't be started.");
            waiting = true;
            pollSoon();
        } catch (error) {
            $("update-button").disabled = false;
            setStatus(error.message, "error");
        }
    }

    $("update-button").addEventListener("click", () => askToConfirm(true));
    $("update-no").addEventListener("click", () => askToConfirm(false));
    $("update-yes").addEventListener("click", startUpdate);
    refresh();
})();
