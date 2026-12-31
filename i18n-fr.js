"use strict";

/*
 * Canadian French text for Card Stuff Yes.
 *
 * messages: the exact English text on the left, the French on the right.
 * Keep {placeholders} the same on both sides.
 *
 * patterns: messages written by the server or stored on cards, where names
 * and numbers change. The first match wins, so keep specific ones first.
 *
 * Magik names, card names and card descriptions stay in English for now.
 * Run `node scripts/check-translations.js` after changing any of this.
 */
(function () {
    // French uses the singular for both 0 and 1.
    const count = (number, one, many) => number + " " + (Number(number) < 2 ? one : many);
    const damage = n => count(n, "dégât", "dégâts");
    const health = n => count(n, "point de vie", "points de vie");
    const shield = n => count(n, "point de bouclier", "points de bouclier");
    const cards = n => count(n, "carte", "cartes");
    const blocked = n => n ? " (" + count(n, "bloqué", "bloqués") + ")" : "";

    const messages = {
        // Page titles
        "Card Stuff Yes": "Card Stuff Yes",
        "Card Stuff Yes — Multiplayer Card Game": "Card Stuff Yes — Jeu de cartes multijoueur",
        "Online Battle — Card Stuff Yes": "Combat en ligne — Card Stuff Yes",
        "How to Play — Card Stuff Yes": "Comment jouer — Card Stuff Yes",

        // Landing page
        "Card Stuff Yes home": "Accueil de Card Stuff Yes",
        "CARD STUFF YES": "CARD STUFF YES",
        "Main navigation": "Navigation principale",
        "How to play": "Comment jouer",
        "News": "Nouvelles",
        "Community": "Communauté",
        "A multiplayer card game in development": "Un jeu de cartes multijoueur en développement",
        "Build your deck.": "Construis ton deck.",
        "Play your way.": "Joue à ta façon.",
        "Discover cards, put together your strategy, and get ready to take on other players in Card Stuff Yes.":
            "Découvre des cartes, prépare ta stratégie et affronte d'autres personnes dans Card Stuff Yes.",
        "Enter Card Stuff Yes": "Entrer dans Card Stuff Yes",
        "Learn how to play": "Apprendre à jouer",
        "Game highlights": "Points forts du jeu",
        "Build your deck": "Construis ton deck",
        "Explore the card collection and prepare a deck that fits the way you want to play.":
            "Explore la collection de cartes et prépare un deck qui correspond à ta façon de jouer.",
        "Battle other players": "Affronte d'autres personnes",
        "Card Stuff Yes is being built around multiplayer card battles and player-versus-player matches.":
            "Card Stuff Yes est conçu autour de combats de cartes multijoueurs et de matchs en un contre un.",
        "Follow development": "Suis le développement",
        "Check the latest public announcements and join the community as the game grows.":
            "Consulte les dernières annonces et rejoins la communauté pendant que le jeu grandit.",
        "© 2026 Card Stuff Yes": "© 2026 Card Stuff Yes",
        "Source code": "Code source",

        // Homepage
        "SECURITY NOTICE": "AVIS DE SÉCURITÉ",
        "POSSIBLE SECURITY BREACH": "POSSIBLE FAILLE DE SÉCURITÉ",
        "SECURITY INCIDENT — RESTRICTED MODE": "INCIDENT DE SÉCURITÉ — MODE RESTREINT",
        "SECURITY RECOVERY IN PROGRESS": "RÉTABLISSEMENT DE LA SÉCURITÉ EN COURS",
        "Some features are temporarily restricted while we investigate.":
            "Certaines fonctions sont temporairement limitées pendant notre enquête.",
        "Last updated: {date}": "Dernière mise à jour : {date}",
        "SYSTEM ALERT": "ALERTE SYSTÈME",
        "Dismiss alert": "Fermer l'alerte",
        "Enable alert sounds": "Activer les sons d'alerte",
        "Mute alert sounds": "Couper les sons d'alerte",
        "Stop sound": "Arrêter le son",
        "LEVEL 1 — GAMEPLAY ERROR": "NIVEAU 1 — ERREUR DE JEU",
        "LEVEL 2 — CRITICAL SYSTEM FAILURE": "NIVEAU 2 — PANNE CRITIQUE DU SYSTÈME",
        "Loading": "Chargement",
        "Loading homepage": "Chargement de l'accueil",
        "Not signed in": "Hors connexion",
        "Profile": "Profil",
        "Settings": "Paramètres",
        "Multiplayer Card Game": "Jeu de cartes multijoueur",
        "PLAY": "JOUER",
        "ONLINE PVP": "JCJ EN LIGNE",
        "DECK BUILDER": "CRÉATION DE DECK",
        "NEWS": "NOUVELLES",
        "HOW TO PLAY": "COMMENT JOUER",
        "SETTINGS": "PARAMÈTRES",
        "SERVER": "SERVEUR",
        "Checking server...": "Vérification du serveur...",
        "Server Online": "Serveur en ligne",
        "Server Offline": "Serveur hors ligne",
        "Players Online:": "En ligne :",
        "Players in Queue:": "En file d'attente :",
        "Players in Battle:": "En combat :",
        "YOUR PROFILE": "TON PROFIL",
        "Checking your account...": "Vérification de ton compte...",
        "Sign in to see your profile and ELO.": "Connecte-toi pour voir ton profil et ton ELO.",
        "Made by Innygr and Mythic": "Créé par Innygr et Mythic",

        // How to Play
        "← Back to Card Stuff Yes": "← Retour à Card Stuff Yes",
        "How to Play": "Comment jouer",
        "Learn the basics of Card Stuff Yes.": "Apprends les bases de Card Stuff Yes.",
        "Getting Started": "Pour commencer",
        "Card Stuff Yes is a multiplayer card game where you build a deck, draw cards, manage your resources, and battle your opponent.":
            "Card Stuff Yes est un jeu de cartes multijoueur où tu construis un deck, pioches des cartes, gères tes ressources et affrontes ton adversaire.",
        "Create or log into your account.": "Crée ton compte ou connecte-toi.",
        "Collect cards from packs.": "Collectionne des cartes en ouvrant des paquets.",
        "Enter a game.": "Commence une partie.",
        "Use your cards and resources to defeat your opponent.": "Utilise tes cartes et tes ressources pour vaincre ton adversaire.",
        "Deck Building": "Construire un deck",
        "Your deck contains": "Ton deck contient",
        "60 cards": "60 cartes",
        "A base card can normally appear up to": "Une carte de base peut normalement apparaître jusqu'à",
        "4 times": "4 fois",
        "in a deck.": "dans un deck.",
        "Use the Deck Builder to add cards you own and save your deck before entering a battle.":
            "Utilise la création de deck pour ajouter des cartes que tu possèdes et enregistre ton deck avant un combat.",
        "Resources": "Ressources",
        "Card Stuff Yes uses several different resources. Cards and abilities can require different resources to use.":
            "Card Stuff Yes utilise plusieurs ressources. Les cartes et les capacités peuvent demander des ressources différentes.",
        "Magik": "Magik",
        "Astral Magik": "Astral Magik",
        "Gilded Magik": "Gilded Magik",
        "Blood Magik": "Blood Magik",
        "Dark Magik": "Dark Magik",
        "Used for drawing cards.": "Sert à piocher des cartes.",
        "Used to play cards.": "Sert à jouer des cartes.",
        "Used for effects.": "Sert à produire des effets.",
        "Used for special damage effects. It can provide additional kill or bleed damage.":
            "Sert aux effets de dégâts spéciaux. Elle peut ajouter des dégâts mortels ou de saignement.",
        "Used for discard-related effects.": "Sert aux effets liés à la défausse.",
        "Cards": "Cartes",
        "Cards can have multiple abilities. Each ability can have its own resource cost.":
            "Une carte peut avoir plusieurs capacités. Chaque capacité peut avoir son propre coût en ressources.",
        "Card effects, costs, and other gameplay rules are displayed by the game when available.":
            "Le jeu affiche les effets des cartes, leurs coûts et les autres règles lorsqu'ils sont disponibles.",
        "Winning": "Gagner",
        "Use your deck, resources, and card abilities to defeat your opponent.":
            "Utilise ton deck, tes ressources et les capacités de tes cartes pour vaincre ton adversaire.",
        "More detailed battle rules will be added here as the battle system is finalized.":
            "Des règles de combat plus détaillées seront ajoutées ici quand le système de combat sera terminé.",
        "More Coming Soon": "D'autres nouveautés bientôt",
        "Card Stuff Yes is still being developed. New cards, game modes, social features, and additional mechanics will be added over time.":
            "Card Stuff Yes est encore en développement. De nouvelles cartes, des modes de jeu, des fonctions sociales et d'autres mécaniques seront ajoutés avec le temps.",

        // Online Battle: lobby
        "← Solo practice": "← Entraînement solo",
        "Online Battle": "Combat en ligne",
        "Turn-based player versus player": "Un contre un, au tour par tour",
        "Connecting…": "Connexion…",
        "Connecting to the game server…": "Connexion au serveur de jeu…",
        "Server connected": "Serveur connecté",
        "Server unavailable": "Serveur indisponible",
        "PLAYER PROFILE": "PROFIL",
        "Join the lobby": "Rejoins le salon",
        "Guest": "Invité",
        "Display name": "Nom affiché",
        "Choose a player name": "Choisis un nom",
        "Save name": "Enregistrer le nom",
        "Display name saved.": "Nom enregistré.",
        "Create a match": "Créer un match",
        "Refresh lobby": "Actualiser le salon",
        "OPEN MATCHES": "MATCHS OUVERTS",
        "Find an opponent": "Trouve un adversaire",
        "Or join directly with a match code": "Ou entre directement un code de match",
        "Enter match code": "Code du match",
        "Join by code": "Rejoindre avec le code",
        "Loading open matches…": "Chargement des matchs ouverts…",
        "Looking for open matches…": "Recherche de matchs ouverts…",
        "No open matches right now. Create one and invite a friend.": "Aucun match ouvert pour l'instant. Crée un match et invite quelqu'un.",
        "{name}'s match": "Match de {name}",
        "Code {code}": "Code {code}",
        "Join match": "Rejoindre",
        "Joining match…": "Connexion au match…",
        "Connected. Create a match or join an open one.": "Connexion réussie. Crée un match ou rejoins un match ouvert.",
        "The multiplayer server is not reachable. Start the Node server and open this page from that server (not GitHub Pages). {error}":
            "Le serveur multijoueur est inaccessible. Démarre le serveur Node et ouvre cette page à partir de ce serveur (pas de GitHub Pages). {error}",
        "Online play requires the Node server to be running.": "Le jeu en ligne a besoin du serveur Node.",

        // Online Battle: waiting
        "MATCH CREATED": "MATCH CRÉÉ",
        "Waiting for an opponent": "En attente d'un adversaire",
        "Waiting for opponent": "En attente d'un adversaire",
        "Share this match code with your opponent:": "Donne ce code à ton adversaire :",
        "Copy code": "Copier le code",
        "Match code copied.": "Code du match copié.",
        "Your match code is {code}. Copy it manually.": "Le code de ton match est {code}. Copie-le à la main.",
        "Keep this page open. The match will start when someone joins.": "Garde cette page ouverte. Le match commencera quand quelqu'un le rejoindra.",
        "Back to lobby": "Retour au salon",
        "Match created. Waiting for a second player.": "Match créé. En attente d'une autre personne.",
        "Waiting for an opponent to join. Share the match code.": "En attente d'un adversaire. Partage le code du match.",
        "Reconnected to your waiting match.": "Reconnexion à ton match en attente.",

        // Online Battle: match
        "MATCH": "MATCH",
        "Waiting for match state…": "Chargement du match…",
        "OPPONENT": "ADVERSAIRE",
        "Opponent": "Adversaire",
        "Health": "Vie",
        "Shield": "Bouclier",
        "Deck": "Deck",
        "Hand": "Main",
        "Discard": "Défausse",
        "VS": "VS",
        "YOU": "TOI",
        "You": "Toi",
        "Your five Magik resource pools": "Tes cinq réserves de Magik",
        "Magik: draw 1 bonus card · Astral: +1 attack damage · Gilded: gain shield equal to cost · Blood: pay 1 health · Dark: deal 1 shield-piercing damage.":
            "Magik : pioche 1 carte bonus · Astral : +1 dégât d'attaque · Gilded : gagne un bouclier égal au coût · Blood : paie 1 point de vie · Dark : inflige 1 dégât qui ignore le bouclier.",
        "YOUR HAND": "TA MAIN",
        "Play a card": "Joue une carte",
        "Draw (1 Magik)": "Piocher (1 Magik)",
        "End turn": "Finir le tour",
        "No cards in hand.": "Aucune carte en main.",
        "Battle log": "Journal de combat",
        "Shared match history": "Historique commun du match",
        "The match has just begun.": "Le match vient de commencer.",
        "Your turn": "Ton tour",
        "Opponent's turn": "Tour de l'adversaire",
        "Your turn. Play cards, then end your turn.": "C'est ton tour. Joue des cartes, puis finis ton tour.",
        "{name} is taking their turn.": "C'est au tour de {name}.",
        "Match started. Your turn will be shown below.": "Le match commence. Ton tour sera indiqué ci-dessous.",
        "Action accepted. Keep playing or end your turn.": "Action acceptée. Continue à jouer ou finis ton tour.",
        "Turn ended. Waiting for your opponent.": "Tour terminé. En attente de ton adversaire.",
        "Reconnected. It is your turn.": "Reconnexion réussie. C'est ton tour.",
        "Reconnected. Waiting for your opponent.": "Reconnexion réussie. En attente de ton adversaire.",
        "Leave this active match? It will count as a forfeit.": "Quitter ce match en cours? Cela comptera comme un forfait.",
        "Connection interrupted: {error} Retrying…": "Connexion interrompue : {error} Nouvel essai…",
        "damage": "dégâts",
        "shield": "bouclier",
        "heal": "soin",
        "draw": "pioche",
        "self": "toi",
        "opponent": "adversaire",

        // Online Battle: result
        "MATCH COMPLETE": "MATCH TERMINÉ",
        "Match finished": "Match terminé",
        "Match complete.": "Match terminé.",
        "Draw": "Match nul",
        "Victory!": "Victoire!",
        "Defeat": "Défaite",
        "Both players fell at the same time.": "Les deux adversaires sont tombés en même temps.",
        "You won the online match!": "Tu as gagné le match en ligne!",
        "Your opponent won this match.": "Ton adversaire a gagné ce match.",
        "Return to lobby": "Retour au salon",
        "Prototype note: guest names and matches are saved in a private server-side snapshot, so active matches can survive a server restart. Refreshing this page restores your unfinished match. Account-based login, database-backed storage, and production security hardening are future work.":
            "Note sur le prototype : les noms et les matchs sont enregistrés dans une copie privée sur le serveur, donc un match en cours peut survivre à un redémarrage. Actualiser cette page rétablit ton match non terminé. La connexion par compte, le stockage en base de données et le renforcement de la sécurité viendront plus tard.",

        // Server errors
        "Match not found.": "Match introuvable.",
        "You are not a player in this match.": "Tu ne participes pas à ce match.",
        "Choose a name with at least 2 characters.": "Choisis un nom d'au moins 2 caractères.",
        "The match service is at capacity. Please try again later.": "Il y a trop de matchs en ce moment. Réessaie plus tard.",
        "Finish or leave your current match before creating another.": "Termine ou quitte ton match actuel avant d'en créer un autre.",
        "That match has already started.": "Ce match a déjà commencé.",
        "You cannot join your own match.": "Tu ne peux pas rejoindre ton propre match.",
        "You are already in another match. Leave it before joining this one.": "Tu es déjà dans un autre match. Quitte-le avant de rejoindre celui-ci.",
        "This match is not active.": "Ce match n'est pas en cours.",
        "It is not your turn.": "Ce n'est pas ton tour.",
        "Choose a card to play.": "Choisis une carte à jouer.",
        "That card is not in your hand.": "Cette carte n'est pas dans ta main.",
        "Unknown card.": "Carte inconnue.",
        "Not enough Magik resources to pay for that card and its abilities.": "Tu n'as pas assez de Magik pour payer cette carte et ses capacités.",
        "You have already used your Magik draw this turn.": "Tu as déjà utilisé ta pioche Magik ce tour-ci.",
        "Unknown action.": "Action inconnue.",
        "Origin is not allowed.": "Ce site n'a pas accès au serveur.",
        "The guest player service is at capacity. Please try again later.": "Il y a trop de monde en ce moment. Réessaie plus tard.",
        "Internal server error.": "Erreur interne du serveur.",
        "Failed to fetch": "Le serveur ne répond pas.",
        "Load failed": "Le serveur ne répond pas.",
        "NetworkError when attempting to fetch resource.": "Le serveur ne répond pas."
    };

    const patterns = [
        // Card effects
        [/^Deal (\d+) damage; lose (\d+) health\.$/, (_, a, b) => "Inflige " + damage(a) + "; perds " + health(b) + "."],
        [/^Deal (\d+) damage and gain (\d+) shield\.$/, (_, a, b) => "Inflige " + damage(a) + " et gagne " + shield(b) + "."],
        [/^Deal (\d+) damage\. Gain (\d+) shield\.$/, (_, a, b) => "Inflige " + damage(a) + ". Gagne " + shield(b) + "."],
        [/^Deal (\d+) damage\.$/, (_, a) => "Inflige " + damage(a) + "."],
        [/^Gain (\d+) shield\.$/, (_, a) => "Gagne " + shield(a) + "."],
        [/^Restore (\d+) health\.$/, (_, a) => "Récupère " + health(a) + "."],
        [/^Draw (\d+) cards?\.$/, (_, a) => "Pioche " + cards(a) + "."],

        // Battle log: abilities
        [/^(.+) resolves (.+): (.+) takes (\d+) damage(?: \((\d+) blocked\))?\.$/, (_, a, x, b, n, m) => a + " utilise " + x + " : " + b + " subit " + damage(n) + blocked(m) + "."],
        [/^(.+) resolves (.+): (.+) gains (\d+) shield\.$/, (_, a, x, b, n) => a + " utilise " + x + " : " + b + " gagne " + shield(n) + "."],
        [/^(.+) resolves (.+): (.+) restores (\d+) health\.$/, (_, a, x, b, n) => a + " utilise " + x + " : " + b + " récupère " + health(n) + "."],
        [/^(.+) resolves (.+): (.+) draws (\d+) card\(s\)\.$/, (_, a, x, b, n) => a + " utilise " + x + " : " + b + " pioche " + cards(n) + "."],

        // Battle log: cards
        [/^(.+?) plays (.+) for (\d+) health damage(?: \((\d+) blocked\))?\.$/, (_, a, c, n, m) => a + " joue " + c + " et inflige " + damage(n) + blocked(m) + "."],
        [/^(.+?) plays (.+) and gains (\d+) shield\.$/, (_, a, c, n) => a + " joue " + c + " et gagne " + shield(n) + "."],
        [/^(.+?) plays (.+) and restores (\d+) health\.$/, (_, a, c, n) => a + " joue " + c + " et récupère " + health(n) + "."],
        [/^(.+?) plays (.+) and draws (\d+) card\(s\)\.$/, (_, a, c, n) => a + " joue " + c + " et pioche " + cards(n) + "."],

        // Battle log: Magik and turns
        [/^(.+) draws 1 card from Magik resonance\.$/, (_, a) => a + " pioche 1 carte grâce à la résonance de Magik."],
        [/^(.+) gains (\d+) Gilded shield\.$/, (_, a, n) => a + " gagne " + shield(n) + " Gilded."],
        [/^(.+) gains (\d+) shield\.$/, (_, a, n) => a + " gagne " + shield(n) + "."],
        [/^(.+) pays 1 health to Blood Magik\.$/, (_, a) => a + " paie 1 point de vie pour Blood Magik."],
        [/^(.+) loses 1 health to Dark Magik, bypassing shield\.$/, (_, a) => a + " perd 1 point de vie à cause de Dark Magik, qui ignore le bouclier."],
        [/^(.+) loses (\d+) health to Blood Price\.$/, (_, a, n) => a + " perd " + health(n) + " à cause de Blood Price."],
        [/^(.+) spends 1 Magik to draw a card\.$/, (_, a) => a + " dépense 1 Magik pour piocher une carte."],
        [/^(.+) draws a card\.$/, (_, a) => a + " pioche une carte."],
        [/^(.+) has no cards left to draw\.$/, (_, a) => a + " n'a plus de cartes à piocher."],
        [/^(.+) ends their turn\.$/, (_, a) => a + " finit son tour."],
        [/^(.+) created a match\. Waiting for another player\.$/, (_, a) => a + " crée un match. En attente d'une autre personne."],
        [/^(.+) joined\. The battle begins!$/, (_, a) => a + " rejoint le match. Le combat commence!"],
        [/^(.+) left the match\. (.+) wins by forfeit\.$/, (_, a, b) => a + " quitte le match. " + b + " gagne par forfait."],
        [/^(.+) left the match\. The match ended\.$/, (_, a) => a + " quitte le match. Le match est terminé."],
        [/^Both challengers fall\. The match is a draw\.$/, () => "Les deux adversaires tombent. Match nul."],
        [/^(.+) wins the match!$/, (_, a) => a + " gagne le match!"],
        [/^Request failed \((\d+)\)\.$/, (_, n) => "La demande a échoué (" + n + ")."]
    ];

    window.CSY_FRENCH = { messages, patterns };
})();
