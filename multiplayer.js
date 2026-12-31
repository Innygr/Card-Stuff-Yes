"use strict";

(function () {
    const $ = id => document.getElementById(id);
    const { t, message: serverText } = window.CSY_I18N;
    const ui = {
        status: $("online-status"),
        badge: $("connection-badge"),
        guestLabel: $("guest-label"),
        name: $("player-name"),
        nameForm: $("name-form"),
        deck: $("online-deck"),
        deckNote: $("online-deck-note"),
        create: $("create-match-button"),
        refresh: $("refresh-lobby-button"),
        matches: $("matches-list"),
        joinCodeForm: $("join-code-form"),
        joinCode: $("join-code"),
        lobby: $("lobby-panel"),
        waiting: $("waiting-panel"),
        waitingCode: $("waiting-match-code"),
        copyCode: $("copy-code-button"),
        cancelWait: $("cancel-wait-button"),
        battle: $("battle-panel"),
        activeCode: $("active-match-code"),
        turnHeading: $("turn-heading"),
        leave: $("leave-match-button"),
        opponentName: $("opponent-name"),
        opponentHealth: $("opponent-health"),
        opponentHealthFill: $("opponent-health-fill"),
        opponentShield: $("opponent-shield"),
        opponentDeck: $("opponent-deck"),
        opponentHand: $("opponent-hand"),
        youName: $("you-name"),
        youHealth: $("you-health"),
        youHealthFill: $("you-health-fill"),
        youShield: $("you-shield"),
        youDeck: $("you-deck"),
        youDiscard: $("you-discard"),
        resourcePools: $("online-resource-pools"),
        hand: $("online-hand"),
        draw: $("online-draw-button"),
        endTurn: $("online-end-turn-button"),
        log: $("online-log"),
        result: $("result-panel"),
        resultHeading: $("result-heading"),
        resultMessage: $("result-message"),
        returnLobby: $("return-lobby-button")
    };

    let currentPlayer = null;
    let currentMatch = null;
    let pollTimer = null;
    let polling = false;
    let requestBusy = false;

    async function request(url, options) {
        const apiBase = window.CSY_CONFIG && window.CSY_CONFIG.apiBaseUrl || "";
        const response = await fetch(apiBase + url, {
            credentials: "include",
            cache: "no-store",
            ...options
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "Request failed (" + response.status + ").");
        return data;
    }

    function setStatus(message, type) {
        ui.status.textContent = message;
        ui.status.className = "status-message" + (type ? " " + type : "");
    }

    function setConnection(online) {
        ui.badge.textContent = online ? t("Server connected") : t("Server unavailable");
        ui.badge.className = "connection-badge " + (online ? "online" : "offline");
    }

    function stopPolling() {
        if (pollTimer !== null) window.clearInterval(pollTimer);
        pollTimer = null;
    }

    async function showLobby() {
        const previousMatch = currentMatch;
        if (previousMatch && previousMatch.status === "active" && !window.confirm(t("Leave this active match? It will count as a forfeit."))) {
            return;
        }
        stopPolling();
        if (previousMatch && previousMatch.status !== "finished") {
            try {
                await request("/api/multiplayer/matches/" + encodeURIComponent(previousMatch.id) + "/leave", { method: "POST" });
            } catch (error) {
                // The match may already have finished or expired.
            }
        }
        currentMatch = null;
        ui.lobby.hidden = false;
        ui.waiting.hidden = true;
        ui.battle.hidden = true;
        ui.result.hidden = true;
        await refreshLobby();
    }

    function showWaiting(match) {
        ui.lobby.hidden = true;
        ui.waiting.hidden = false;
        ui.battle.hidden = true;
        ui.result.hidden = true;
        ui.waitingCode.textContent = match.id;
        currentMatch = match;
        startPolling();
    }

    function showBattle(match) {
        ui.lobby.hidden = true;
        ui.waiting.hidden = true;
        ui.battle.hidden = false;
        ui.result.hidden = true;
        ui.activeCode.textContent = match.id;
        currentMatch = match;
        renderMatch(match);
        startPolling();
    }

    function startPolling() {
        stopPolling();
        pollTimer = window.setInterval(pollMatch, 1800);
    }

    function showFinished(match) {
        currentMatch = match;
        stopPolling();
        ui.battle.hidden = false;
        ui.lobby.hidden = true;
        ui.waiting.hidden = true;
        ui.result.hidden = false;
        renderMatch(match);
        const won = match.result === currentPlayer.id;
        ui.resultHeading.textContent = match.result === "draw" ? t("Draw") : won ? t("Victory!") : t("Defeat");
        ui.resultMessage.textContent = match.result === "draw" ? t("Both players fell at the same time.") : won ? t("You won the online match!") : t("Your opponent won this match.");
        setStatus(t("Match complete."), won ? "success" : "");
    }

    async function pollMatch() {
        if (!currentMatch || polling || requestBusy) return;
        polling = true;
        try {
            const data = await request("/api/multiplayer/matches/" + encodeURIComponent(currentMatch.id));
            const match = data.match;
            setConnection(true);
            if (match.status === "waiting") {
                currentMatch = match;
                ui.waitingCode.textContent = match.id;
                setStatus(t("Waiting for an opponent to join. Share the match code."), "");
            } else if (match.status === "active") {
                showBattle(match);
                if (match.activePlayerId === currentPlayer.id) setStatus(t("Your turn. Play cards, then end your turn."), "");
                else setStatus(t("{name} is taking their turn.", { name: match.opponent.name }), "");
            } else {
                showFinished(match);
            }
        } catch (error) {
            setConnection(false);
            setStatus(t("Connection interrupted: {error} Retrying…", { error: serverText(error.message) }), "error");
        } finally {
            polling = false;
        }
    }

    async function loadMe() {
        const data = await request("/api/multiplayer/me");
        currentPlayer = data.player;
        ui.name.value = currentPlayer.name;
        ui.guestLabel.textContent = currentPlayer.name;
    }

    /* ---------- Choosing a deck ---------- */

    const DECK_SIZE = 60;
    const MAX_COPIES = 4;
    const DECK_KEY = "csyOnlineDeck";

    function withDeck() {
        return {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(ui.deck.value ? { deckId: ui.deck.value } : {})
        };
    }

    function deckOption(deck) {
        const copies = new Map();
        deck.cards.forEach(id => copies.set(id, (copies.get(id) || 0) + 1));
        const option = document.createElement("option");
        option.value = deck.id;
        option.textContent = deck.name;
        if (deck.cards.length !== DECK_SIZE) {
            option.disabled = true;
            option.textContent = t("{name} ({count} of 60 cards)", { name: deck.name, count: deck.cards.length });
        } else if (Math.max(...copies.values()) > MAX_COPIES) {
            option.disabled = true;
            option.textContent = t("{name} (more than 4 of one card)", { name: deck.name });
        }
        return option;
    }

    async function loadDecks() {
        let note = "";
        try {
            const options = (await request("/api/account/decks")).decks.map(deckOption);
            ui.deck.append(...options);
            const ready = options.filter(option => !option.disabled);
            if (!ready.length) note = t("Save a deck of exactly 60 cards in the deck builder to play with it here.");
            const last = window.localStorage.getItem(DECK_KEY);
            if (ready.some(option => option.value === last)) ui.deck.value = last;
        } catch {
            note = t("Sign in to play with one of your own decks.");
        }
        ui.deckNote.textContent = note;
        ui.deckNote.hidden = !note;
    }

    ui.deck.addEventListener("change", () => {
        try { window.localStorage.setItem(DECK_KEY, ui.deck.value); } catch { /* Private browsing: just don't remember it. */ }
    });

    async function refreshLobby() {
        ui.matches.innerHTML = "";
        const loading = document.createElement("p");
        loading.className = "muted";
        loading.textContent = t("Looking for open matches…");
        ui.matches.appendChild(loading);
        try {
            const data = await request("/api/multiplayer/matches");
            ui.matches.innerHTML = "";
            if (!data.matches.length) {
                const empty = document.createElement("p");
                empty.className = "muted";
                empty.textContent = t("No open matches right now. Create one and invite a friend.");
                ui.matches.appendChild(empty);
                return;
            }
            data.matches.forEach(match => {
                const row = document.createElement("div");
                row.className = "match-row";
                const info = document.createElement("div");
                const host = document.createElement("strong");
                host.textContent = t("{name}'s match", { name: match.hostName });
                const code = document.createElement("small");
                code.textContent = t("Code {code}", { code: match.id });
                info.append(host, code);
                const join = document.createElement("button");
                join.type = "button";
                join.className = "button primary-button";
                join.textContent = t("Join match");
                join.addEventListener("click", () => joinMatch(match.id));
                row.append(info, join);
                ui.matches.appendChild(row);
            });
        } catch (error) {
            ui.matches.innerHTML = "";
            const message = document.createElement("p");
            message.className = "muted";
            message.textContent = serverText(error.message);
            ui.matches.appendChild(message);
        }
    }

    async function createMatch() {
        ui.create.disabled = true;
        try {
            const data = await request("/api/multiplayer/matches", withDeck());
            setStatus(t("Match created. Waiting for a second player."), "success");
            showWaiting(data.match);
        } catch (error) {
            setStatus(serverText(error.message), "error");
        } finally {
            ui.create.disabled = false;
        }
    }

    async function joinMatch(id) {
        setStatus(t("Joining match…"), "");
        try {
            const data = await request("/api/multiplayer/matches/" + encodeURIComponent(id) + "/join", withDeck());
            setStatus(t("Match started. Your turn will be shown below."), "success");
            showBattle(data.match);
        } catch (error) {
            setStatus(serverText(error.message), "error");
            refreshLobby();
        }
    }

    async function submitAction(type, instanceId) {
        if (!currentMatch || requestBusy) return;
        requestBusy = true;
        setControlsDisabled(true);
        try {
            const data = await request("/api/multiplayer/matches/" + encodeURIComponent(currentMatch.id) + "/action", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ type, instanceId })
            });
            currentMatch = data.match;
            renderMatch(currentMatch);
            if (currentMatch.status === "finished") {
                showFinished(currentMatch);
            } else if (currentMatch.activePlayerId === currentPlayer.id) {
                setStatus(t("Action accepted. Keep playing or end your turn."), "success");
            } else {
                setStatus(t("Turn ended. Waiting for your opponent."), "");
            }
        } catch (error) {
            setStatus(serverText(error.message), "error");
            await pollMatch();
        } finally {
            requestBusy = false;
            setControlsDisabled(false);
        }
    }

    function setControlsDisabled(disabled) {
        ui.draw.disabled = disabled || !canAct() || currentMatch.you.magik < 1;
        ui.endTurn.disabled = disabled || !canAct();
        ui.hand.querySelectorAll("button").forEach(button => {
            button.disabled = disabled || !canAct() || button.dataset.affordable !== "true";
        });
    }

    function canAct() {
        return Boolean(currentMatch && currentMatch.status === "active" && currentMatch.activePlayerId === currentPlayer.id);
    }

    function renderResources(resources) {
        ui.resourcePools.replaceChildren();
        [
            ["magik", "Magik", t("Draw 1 bonus card.")],
            ["astralMagik", "Astral Magik", t("Attacks deal 1 more damage.")],
            ["gildedMagik", "Gilded Magik", t("Gain shield equal to the card's cost.")],
            ["bloodMagik", "Blood Magik", t("Pay 1 health.")],
            ["darkMagik", "Dark Magik", t("Deal 1 damage that ignores shield.")]
        ].forEach(([key, label, rule]) => {
            ui.resourcePools.appendChild(window.CSY_CARD.pool(label, Number(resources[key] || 0), 6, rule));
        });
    }

    function renderHealth(label, fill, health) {
        label.textContent = health.health + " / 30";
        fill.style.width = Math.max(0, Math.min(100, health.health / 30 * 100)) + "%";
    }

    function renderMatch(match) {
        currentMatch = match;
        ui.activeCode.textContent = match.id;
        ui.youName.textContent = match.you.name;
        ui.opponentName.textContent = match.opponent ? match.opponent.name : t("Waiting for opponent");
        renderHealth(ui.youHealth, ui.youHealthFill, match.you);
        if (match.opponent) renderHealth(ui.opponentHealth, ui.opponentHealthFill, match.opponent);
        ui.youShield.textContent = String(match.you.shield);
        ui.youDeck.textContent = String(match.you.deckCount);
        ui.youDiscard.textContent = String(match.you.discardCount);
        renderResources(match.you.resources || { magik: match.you.magik, astralMagik: match.you.energy, gildedMagik: match.you.gildedMagik || 0, bloodMagik: match.you.bloodMagik || 0, darkMagik: match.you.darkMagik || 0 });
        ui.opponentShield.textContent = match.opponent ? String(match.opponent.shield) : "0";
        ui.opponentDeck.textContent = match.opponent ? String(match.opponent.deckCount) : "60";
        ui.opponentHand.textContent = match.opponent ? String(match.opponent.handCount) : "0";
        const isMyTurn = canAct();
        ui.turnHeading.textContent = match.status === "waiting" ? t("Waiting for an opponent") : isMyTurn ? t("Your turn") : match.status === "finished" ? t("Match finished") : t("Opponent's turn");
        ui.draw.disabled = !isMyTurn || !match.you.magik || requestBusy || match.you.handCount >= 10;
        ui.endTurn.disabled = !isMyTurn || requestBusy;
        renderHand(match.yourHand || [], isMyTurn);
        renderLog(match.log || []);
    }

    function onlineAbilityCosts(card) {
        const totals = {};
        (Array.isArray(card.abilities) ? card.abilities : []).forEach(ability => {
            Object.entries(ability.costs || {}).forEach(([key, amount]) => {
                if (["magik", "astralMagik", "gildedMagik", "bloodMagik", "darkMagik"].includes(key) &&
                    Number.isInteger(amount) && amount > 0) totals[key] = (totals[key] || 0) + amount;
            });
        });
        return totals;
    }

    function renderHand(cards, isMyTurn) {
        ui.hand.innerHTML = "";
        if (!cards.length) {
            const empty = document.createElement("p");
            empty.className = "muted";
            empty.textContent = t("No cards in hand.");
            ui.hand.appendChild(empty);
            return;
        }

        cards.forEach(card => {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "online-card";
            const resourceKey = ({ magik: "magik", "astral-magik": "astralMagik", "gilded-magik": "gildedMagik", "blood-magik": "bloodMagik", "dark-magik": "darkMagik" })[card.resource] || "astralMagik";
            const resourceValue = (currentMatch.you.resources || {})[resourceKey] ?? (resourceKey === "astralMagik" ? currentMatch.you.energy : currentMatch.you[resourceKey]);
            const abilityCosts = onlineAbilityCosts(card);
            const resources = currentMatch.you.resources || {};
            const requiredCosts = { [resourceKey]: card.cost };
            Object.entries(abilityCosts).forEach(([key, amount]) => {
                requiredCosts[key] = (requiredCosts[key] || 0) + amount;
            });
            const affordable = Object.entries(requiredCosts).every(([key, amount]) => {
                const keyValue = resources[key] ?? (key === "astralMagik" ? currentMatch.you.energy : currentMatch.you[key]);
                return Number(keyValue || 0) >= amount;
            });
            button.dataset.affordable = String(affordable);
            button.disabled = !isMyTurn || !affordable || requestBusy;

            const resourceLabel = ({ magik: "Magik", "astral-magik": "Astral Magik", "gilded-magik": "Gilded Magik", "blood-magik": "Blood Magik", "dark-magik": "Dark Magik" })[card.resource] || "Astral";
            const costParts = [card.cost + " " + resourceLabel];
            const resourceLabels = { magik: "Magik", astralMagik: "Astral Magik", gildedMagik: "Gilded Magik", bloodMagik: "Blood Magik", darkMagik: "Dark Magik" };
            Object.entries(abilityCosts).forEach(([key, amount]) => costParts.push(amount + " " + resourceLabels[key]));
            const abilitySummary = (Array.isArray(card.abilities) ? card.abilities : []).map(ability => {
                const effects = (ability.effects || []).map(item => t(item.type) + " " + item.value + " (" + t(item.target) + ")").join(", ");
                return ability.name + (effects ? ": " + effects : "");
            }).filter(Boolean).join(". ");
            window.CSY_CARD.fill(button, {
                name: card.name,
                symbol: card.symbol,
                resource: card.resource,
                rarity: card.rarity,
                tab: card.cost,
                tabHidden: true,
                band: costParts.join(" + "),
                text: [
                    { text: serverText(card.effect), className: "strong card-effect" },
                    { text: abilitySummary, className: "strong" },
                    card.description
                ]
            });
            button.addEventListener("click", () => submitAction("play_card", card.instanceId));
            ui.hand.appendChild(button);
        });
    }

    function renderLog(log) {
        ui.log.innerHTML = "";
        if (!log.length) {
            const item = document.createElement("li");
            item.textContent = t("The match has just begun.");
            ui.log.appendChild(item);
            return;
        }
        log.slice(0, 20).forEach(entry => {
            const item = document.createElement("li");
            item.textContent = serverText(entry.message);
            ui.log.appendChild(item);
        });
    }

    ui.nameForm.addEventListener("submit", async event => {
        event.preventDefault();
        try {
            const data = await request("/api/multiplayer/name", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: ui.name.value })
            });
            currentPlayer = data.player;
            ui.guestLabel.textContent = currentPlayer.name;
            setStatus(t("Display name saved."), "success");
            await refreshLobby();
        } catch (error) {
            setStatus(serverText(error.message), "error");
        }
    });

    ui.create.addEventListener("click", createMatch);
    ui.joinCodeForm.addEventListener("submit", event => {
        event.preventDefault();
        const code = ui.joinCode.value.trim().toUpperCase();
        if (!code) return;
        joinMatch(code);
    });
    ui.refresh.addEventListener("click", refreshLobby);
    ui.draw.addEventListener("click", () => submitAction("draw"));
    ui.endTurn.addEventListener("click", () => submitAction("end_turn"));
    ui.leave.addEventListener("click", showLobby);
    ui.cancelWait.addEventListener("click", showLobby);
    ui.returnLobby.addEventListener("click", showLobby);

    ui.copyCode.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(ui.waitingCode.textContent);
            setStatus(t("Match code copied."), "success");
        } catch {
            setStatus(t("Your match code is {code}. Copy it manually.", { code: ui.waitingCode.textContent }), "");
        }
    });

    async function init() {
        const soloLink = document.getElementById("solo-practice-link");
        if (soloLink && window.CSY_CONFIG && window.CSY_CONFIG.routes) {
            soloLink.href = window.CSY_CONFIG.routes.play;
        }
        try {
            await loadMe();
            setConnection(true);
            await loadDecks();

            // Restore a waiting or active match after a page refresh. The
            // server ties this lookup to the existing HttpOnly guest cookie.
            const current = await request("/api/multiplayer/current");
            if (current.match) {
                if (current.match.status === "waiting") {
                    showWaiting(current.match);
                    setStatus(t("Reconnected to your waiting match."), "success");
                } else {
                    showBattle(current.match);
                    setStatus(current.match.activePlayerId === currentPlayer.id
                        ? t("Reconnected. It is your turn.")
                        : t("Reconnected. Waiting for your opponent."), "success");
                }
                return;
            }

            setStatus(t("Connected. Create a match or join an open one."), "success");
            await refreshLobby();
        } catch (error) {
            setConnection(false);
            setStatus(t("The game server isn't answering. Check your connection, then reload this page. {error}", { error: serverText(error.message) }), "error");
            ui.matches.innerHTML = "";
            const note = document.createElement("p");
            note.className = "muted";
            note.textContent = t("Open matches will show up here once the server is back.");
            ui.matches.appendChild(note);
        }
    }

    init();
})();
