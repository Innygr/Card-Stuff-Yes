"use strict";

/*
 * Draws a card into an element. Load card-frame.css with it.
 *
 *   CSY_CARD.fill(element, { name, symbol, resource, rarity, tab, band, text })
 *
 * tab:  the short text in the top right corner, such as the cost
 * band: the line under the picture (the card's Magik if left out)
 * text: a list of paragraphs, each a string or { text, className }
 */
(function () {
    const RESOURCE_NAMES = {
        "magik": "Magik",
        "astral-magik": "Astral Magik",
        "gilded-magik": "Gilded Magik",
        "blood-magik": "Blood Magik",
        "dark-magik": "Dark Magik"
    };

    function resourceId(resource) {
        const id = String(resource || "").trim().toLowerCase().replace(/\s+/g, "-");
        return RESOURCE_NAMES[id] ? id : "astral-magik";
    }

    function part(tag, className, text) {
        const node = document.createElement(tag);
        node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function fill(element, card) {
        const id = resourceId(card.resource);
        element.classList.add("card-frame");
        element.dataset.resource = id;
        element.dataset.rarity = String(card.rarity || "common").toLowerCase();

        const head = part("span", "card-frame-head");
        head.append(part("h3", "card-frame-name", card.name));
        if (card.tab !== undefined) {
            const tab = part("span", "card-frame-tab", card.tab);
            // The band spells out the cost, so a bare number isn't read twice.
            if (card.tabHidden) tab.setAttribute("aria-hidden", "true");
            head.append(tab);
        }

        const art = part("span", "card-frame-art", card.symbol || "✦");
        art.setAttribute("aria-hidden", "true");
        element.append(head, art, part("span", "card-frame-band", card.band || RESOURCE_NAMES[id]));

        for (const line of card.text || []) {
            const item = typeof line === "string" ? { text: line } : line;
            if (item.text) element.append(part("p", "card-frame-text " + (item.className || ""), item.text));
        }
        return element;
    }

    /* One Magik pool: its name, a pip for each point, the count, and what it does. */
    function pool(resource, value, max, rule) {
        const id = resourceId(resource);
        const row = part("div", "magik-pool");
        row.dataset.resource = id;
        const pips = part("span", "magik-pips");
        pips.setAttribute("aria-hidden", "true");
        for (let index = 0; index < max; index += 1) pips.append(part("i", index < value ? "full" : ""));
        row.append(part("span", "magik-name", RESOURCE_NAMES[id]), pips, part("strong", "magik-count", value + " / " + max));
        if (rule) row.append(part("small", "magik-rule", rule));
        return row;
    }

    window.CSY_CARD = Object.freeze({ fill, pool, resourceId, resourceName: resource => RESOURCE_NAMES[resourceId(resource)] });
})();
