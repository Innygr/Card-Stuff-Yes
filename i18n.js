"use strict";

/*
 * English and French for player pages.
 *
 * Load i18n-fr.js, then this file, before the page's own scripts. English
 * text in the HTML is the source: matching text is replaced when the page
 * opens in French, and anything without a translation stays in English.
 *
 * Page scripts use:
 *   CSY_I18N.t("English text with {name}", { name })  for their own text
 *   CSY_I18N.message(text)                            for text from the server
 *
 * The language comes from ?lang=fr or ?lang=en, then the saved choice, then
 * the browser's language.
 */
(function () {
    const COOKIE = "csyLanguage";
    const LANGUAGES = ["en", "fr"];
    const french = window.CSY_FRENCH || { messages: {}, patterns: [] };
    const has = key => Object.prototype.hasOwnProperty.call(french.messages, key);

    function savedLanguage() {
        const match = document.cookie.match(new RegExp("(?:^|; )" + COOKIE + "=(en|fr)(?:;|$)"));
        return match ? match[1] : null;
    }

    function saveLanguage(language) {
        const host = window.location.hostname.toLowerCase();
        // Share the choice between play., pvp. and the other subdomains.
        const shared = host === "cardstuffyes.ca" || host.endsWith(".cardstuffyes.ca");
        document.cookie = COOKIE + "=" + language + "; Path=/; Max-Age=31536000; SameSite=Lax" +
            (shared ? "; Domain=cardstuffyes.ca" : "") +
            (window.location.protocol === "https:" ? "; Secure" : "");
    }

    const requested = new URLSearchParams(window.location.search).get("lang");
    if (LANGUAGES.includes(requested)) saveLanguage(requested);
    const language = LANGUAGES.includes(requested) ? requested
        : savedLanguage() || (/^fr\b/i.test(navigator.language || "") ? "fr" : "en");

    function t(text, values = {}) {
        const translated = language === "fr" && has(text) ? french.messages[text] : text;
        return translated.replace(/\{(\w+)\}/g, (placeholder, name) =>
            Object.prototype.hasOwnProperty.call(values, name) ? String(values[name]) : placeholder);
    }

    function message(text) {
        const source = String(text ?? "");
        if (language !== "fr") return source;
        if (has(source)) return french.messages[source];
        for (const [pattern, replacement] of french.patterns) {
            if (pattern.test(source)) return source.replace(pattern, replacement);
        }
        return source;
    }

    function translatePage() {
        document.documentElement.lang = "fr-CA";
        document.title = t(document.title);
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
            const node = walker.currentNode;
            if (/^(?:SCRIPT|STYLE)$/.test(node.parentNode.nodeName)) continue;
            const text = node.data.trim().replace(/\s+/g, " ");
            if (!has(text)) continue;
            const [, before, after] = node.data.match(/^(\s*)[\s\S]*?(\s*)$/);
            node.data = before + french.messages[text] + after;
        }
        for (const name of ["placeholder", "aria-label", "title", "alt"]) {
            for (const element of document.querySelectorAll("[" + name + "]")) {
                element.setAttribute(name, t(element.getAttribute(name)));
            }
        }
    }

    function addSwitches() {
        const other = language === "fr" ? "en" : "fr";
        for (const holder of document.querySelectorAll("[data-language-switch]")) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = "language-switch";
            button.lang = other;
            button.textContent = other === "fr" ? "Français" : "English";
            button.addEventListener("click", () => {
                saveLanguage(other);
                // Reload so every message on the page changes together. An
                // online match is restored by the server after the reload.
                const url = new URL(window.location.href);
                url.searchParams.delete("lang");
                if (url.href === window.location.href) window.location.reload();
                else window.location.replace(url.href);
            });
            holder.replaceChildren(button);
        }
    }

    if (language === "fr") translatePage();
    addSwitches();
    window.CSY_I18N = Object.freeze({ language, locale: language === "fr" ? "fr-CA" : undefined, t, message });
})();
