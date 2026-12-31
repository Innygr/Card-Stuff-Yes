"use strict";

/*
 * Opening packs. The server picks the cards and adds them to the collection
 * before anything moves here, so closing the page early never loses a card.
 */
(function () {
    const $ = id => document.getElementById(id);
    const RARITIES = ["common", "uncommon", "rare", "epic", "legendary"];
    const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
    const opening = $("opening");
    let packs = [];
    let request = null;
    let freeTimer = null;

    let calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    try { calm = calm || localStorage.getItem("cardStuffYesReduceMotion") === "true"; } catch {}
    document.documentElement.classList.toggle("reduce-motion", calm);

    function element(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function setStatus(message, error = false) {
        $("status").textContent = message;
        $("status").classList.toggle("error", error);
    }

    function rarityName(card) {
        const rarity = String(card.rarity || "common");
        return rarity.charAt(0).toUpperCase() + rarity.slice(1);
    }

    /* ---------- The packs you have ---------- */

    function packet(pack) {
        const node = element("span", "packet");
        node.dataset.pack = pack.id;
        node.setAttribute("aria-hidden", "true");
        node.append(element("span", "packet-top"), element("span", "packet-body", "✦"));
        return node;
    }

    function renderPacks() {
        const total = packs.reduce((sum, pack) => sum + pack.quantity, 0);
        setStatus(total === 0 ? "You've opened all your packs."
            : total === 1 ? "You have 1 pack to open." : "You have " + total + " packs to open.");
        $("pack-list").replaceChildren(...packs.map(pack => {
            const card = element("article", "pack-card");
            const button = element("button", "primary-button", pack.quantity ? "Open pack" : "None left");
            button.type = "button";
            button.disabled = pack.quantity < 1;
            button.setAttribute("aria-label", button.textContent + ": " + pack.name);
            button.addEventListener("click", () => openPack(pack.id));
            const meta = element("div", "pack-meta");
            meta.append(element("span", "", pack.cardsPerOpen + " cards inside"), element("strong", "", "You have " + pack.quantity));
            card.append(packet(pack), element("h2", "", pack.name), element("p", "", pack.description || ""), meta, button);
            return card;
        }));
    }

    /* ---------- The free pack ---------- */

    function timeLeft(seconds) {
        const minutes = Math.ceil(seconds / 60);
        const hours = Math.floor(minutes / 60);
        if (!hours) return minutes + (minutes === 1 ? " minute" : " minutes");
        return hours + (hours === 1 ? " hour" : " hours") + (minutes % 60 ? " " + minutes % 60 + " min" : "");
    }

    function renderFreePack(freePack) {
        clearTimeout(freeTimer);
        const box = $("free-pack");
        box.hidden = !freePack;
        if (!freePack) return;
        const readyAt = Date.now() + freePack.readyInSeconds * 1000;
        const text = element("p", "free-pack-text");
        const choices = element("div", "free-pack-choices");
        box.replaceChildren(text, choices);
        (function tick() {
            const left = Math.ceil((readyAt - Date.now()) / 1000);
            box.classList.toggle("ready", left <= 0);
            if (left > 0) {
                text.textContent = "Next free pack in " + timeLeft(left) + ".";
                freeTimer = setTimeout(tick, Math.min(left, 20) * 1000);
                return;
            }
            text.textContent = "Your free pack is ready. Which one do you want?";
            choices.replaceChildren(...packs.map(pack => {
                const button = element("button", "", pack.name);
                button.type = "button";
                button.addEventListener("click", () => claimFreePack(pack, choices));
                return button;
            }));
        })();
    }

    async function claimFreePack(pack, choices) {
        for (const button of choices.children) button.disabled = true;
        try {
            const data = await CSY_API.post("/api/account/packs/claim", { packId: pack.id });
            pack.quantity += 1;
            renderPacks();
            renderFreePack(data.freePack);
            openPack(pack.id);
        } catch (error) {
            await loadPacks();
            setStatus(error.status ? error.message : "The connection dropped. Check your packs and try again.", true);
        }
    }

    async function loadPacks() {
        try {
            const data = await CSY_API.get("/api/account/packs");
            packs = data.packs || [];
            renderPacks();
            renderFreePack(data.freePack);
            if (data.starterPacks) setStatus("Welcome! Here are " + data.starterPacks + " packs to start your collection.");
        } catch (error) {
            if (error.status === 401) {
                setStatus("Sign in to open your packs.");
                setTimeout(() => { location.href = "./login.html"; }, 900);
            } else setStatus(error.message, true);
        }
    }

    /* ---------- Opening one ---------- */

    function turnOver(slot) {
        if (slot.classList.contains("turned")) return;
        const front = slot.querySelector(".slot-front");
        slot.classList.add("turned");
        slot.querySelector(".slot-back").disabled = true;
        front.removeAttribute("aria-hidden");
        $("opening-news").textContent = slot.dataset.said;
        const left = $("opening-cards").querySelectorAll(".slot:not(.turned)");
        if (!left.length) finish();
        else if (document.activeElement === document.body || slot.contains(document.activeElement)) {
            left[0].querySelector(".slot-back").focus();
        }
    }

    function cardSlot(card, index, count) {
        const slot = element("li", "slot");
        slot.dataset.rarity = String(card.rarity || "common");
        slot.style.setProperty("--order", index);
        slot.dataset.said = card.name + ", " + rarityName(card) + (card.isNew ? ", new" : "");

        const back = element("button", "slot-back");
        back.type = "button";
        back.setAttribute("aria-label", "Turn over card " + (index + 1) + " of " + count);
        const picture = element("img");
        picture.src = "./NegInny.png";
        picture.alt = "";
        back.append(picture);

        const front = element("article", "slot-front");
        front.setAttribute("aria-hidden", "true");
        CSY_CARD.fill(front, {
            name: card.name, symbol: card.symbol, resource: card.resource, rarity: card.rarity,
            band: rarityName(card) + ", " + CSY_CARD.resourceName(card.resource),
            text: [card.description]
        });
        if (card.isNew) front.append(element("span", "new-card", "New"));

        const flip = element("div", "slot-flip");
        flip.append(back, front);
        slot.append(flip);
        back.addEventListener("click", () => turnOver(slot));
        return slot;
    }

    function finish() {
        const pack = packs.find(item => item.id === request.packId);
        const next = pack && pack.quantity > 0 ? pack : packs.find(item => item.quantity > 0);
        $("turn-all").hidden = true;
        $("open-another").hidden = !next;
        if (next) {
            $("open-another").textContent = next === pack ? "Open another (" + next.quantity + " left)" : "Open " + next.name;
            $("open-another").onclick = () => openPack(next.id);
        }
        $("opening-done").hidden = false;
        (next ? $("open-another") : $("opening-done")).focus();
    }

    async function openPack(packId) {
        const pack = packs.find(item => item.id === packId);
        // The same request ID after a lost connection gives the same cards, not a second pack.
        if (!request || request.packId !== packId || request.done) request = { packId, id: crypto.randomUUID() };
        const current = request;

        $("opening-title").textContent = pack.name;
        $("opening-news").textContent = "Opening…";
        $("opening-cards").replaceChildren();
        for (const id of ["turn-all", "open-another", "opening-done"]) $(id).hidden = true;
        const wrapper = packet(pack);
        wrapper.classList.add("shaking");
        $("opening-packet").replaceChildren(wrapper);
        $("opening-packet").hidden = false;
        if (!opening.open) opening.showModal();

        let result;
        try {
            [result] = await Promise.all([
                CSY_API.post("/api/account/packs/open", { packId, requestId: current.id }),
                wait(calm ? 0 : 700)
            ]);
        } catch (error) {
            opening.close();
            await loadPacks();
            setStatus(error.status ? error.message : "The connection dropped. Open the pack again and you'll get the same cards.", true);
            return;
        }
        current.done = true;
        pack.quantity = Number.isInteger(result.remaining) ? result.remaining : Math.max(0, pack.quantity - 1);
        renderPacks();
        // The best card comes last.
        const cards = [...(result.cards || [])].sort((a, b) => RARITIES.indexOf(a.rarity) - RARITIES.indexOf(b.rarity));

        wrapper.classList.replace("shaking", "torn");
        await wait(calm ? 0 : 520);
        $("opening-packet").hidden = true;
        $("opening-cards").replaceChildren(...cards.map((card, index) => cardSlot(card, index, cards.length)));
        $("opening-news").textContent = "Turn over your " + cards.length + " cards.";
        $("turn-all").hidden = false;
        $("opening-cards").querySelector(".slot-back")?.focus({ preventScroll: true });
    }

    $("turn-all").addEventListener("click", async () => {
        const current = request;
        $("turn-all").hidden = true;
        for (const slot of $("opening-cards").querySelectorAll(".slot:not(.turned)")) {
            turnOver(slot);
            await wait(calm ? 0 : 180);
        }
        if (request !== current) return;
        const fresh = $("opening-cards").querySelectorAll(".new-card").length;
        $("opening-news").textContent = fresh === 0 ? "You had all of these already, so now you have another copy."
            : fresh === 1 ? "1 card you didn't have before." : fresh + " cards you didn't have before.";
    });
    $("opening-done").addEventListener("click", () => opening.close());
    // The cards are already saved, so Escape can close this once the pack is open.
    opening.addEventListener("cancel", event => { if (request && !request.done) event.preventDefault(); });

    loadPacks();
})();
