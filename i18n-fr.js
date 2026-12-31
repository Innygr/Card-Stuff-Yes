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
        "Main navigation": "Navigation principale",
        "How to play": "Comment jouer",
        "News": "Nouvelles",
        "Community": "Communauté",
        "A turn-based card game for two. Build a deck, spend five kinds of Magik, and take your opponent's health to zero.":
            "Un jeu de cartes à deux, au tour par tour. Construis un deck, dépense cinq sortes de Magik et fais tomber la vie de ton adversaire à zéro.",
        "Play online": "Jouer en ligne",
        "Open the game menu": "Ouvrir le menu du jeu",
        "Five kinds of Magik": "Cinq sortes de Magik",
        "Every card costs Magik, and each kind adds something extra when you spend it.":
            "Chaque carte coûte du Magik, et chaque sorte ajoute un petit effet quand tu la dépenses.",
        "Card Stuff Yes is still being made. Follow along in the news, or come say hi in the community.":
            "Card Stuff Yes est encore en création. Suis les nouvelles ou viens dire bonjour à la communauté.",

        // What each Magik does (landing page and Online Battle)
        "Draw 1 bonus card.": "Pioche 1 carte bonus.",
        "Attacks deal 1 more damage.": "Les attaques infligent 1 dégât de plus.",
        "Gain shield equal to the card's cost.": "Gagne un bouclier égal au coût de la carte.",
        "Pay 1 health.": "Paie 1 point de vie.",
        "Deal 1 damage that ignores shield.": "Inflige 1 dégât qui ignore le bouclier.",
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
        "Up for a game?": "On joue?",
        "Find someone online, or practise against the computer with your own deck.":
            "Trouve quelqu'un en ligne ou entraîne-toi contre l'ordinateur avec ton deck.",
        "Practise solo": "M'entraîner en solo",
        "Game menu": "Menu du jeu",
        "Deck builder": "Création de deck",
        "Choose the cards you play with.": "Choisis les cartes avec lesquelles tu joues.",
        "Open packs": "Ouvrir des paquets",
        "See which cards you get.": "Vois quelles cartes tu obtiens.",
        "My collection": "Ma collection",
        "Look through your cards.": "Parcours tes cartes.",
        "Learn the rules.": "Apprends les règles.",
        "Read what changed.": "Lis ce qui a changé.",
        "Set sound, motion and display.": "Règle le son, les animations et l'affichage.",
        "Who's around": "Qui est là",
        "Online": "En ligne",
        "Waiting for a match": "En attente d'un match",
        "In a battle": "En combat",
        "Your profile": "Ton profil",
        "Checking server...": "Vérification du serveur...",
        "Server Online": "Serveur en ligne",
        "Server Offline": "Serveur hors ligne",
        "Checking your account...": "Vérification de ton compte...",
        "Sign in": "Me connecter",
        "View profile": "Voir mon profil",
        "Rank": "Rang",
        "Owner": "Propriétaire",
        "Admin": "Admin",
        "Moderator": "Modération",
        "Player": "Joueur",
        "Rating": "Classement",
        "Sign in to see your profile.": "Connecte-toi pour voir ton profil.",
        "Made by Innygr and Mythic": "Créé par Innygr et Mythic",

        // How to Play
        "← Back to Card Stuff Yes": "← Retour à Card Stuff Yes",
        "How to Play": "Comment jouer",
        "Learn the basics of Card Stuff Yes.": "Apprends les bases de Card Stuff Yes.",
        "Getting Started": "Pour commencer",
        "Card Stuff Yes is a multiplayer card game where you build a deck, draw cards, manage your resources, and battle your opponent.":
            "Card Stuff Yes est un jeu de cartes multijoueur où tu construis un deck, pioches des cartes, gères tes ressources et affrontes ton adversaire.",
        "Create or log into your account.": "Crée ton compte ou connecte-toi.",
        "Build your deck.": "Construis ton deck.",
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
        "Connecting…": "Connexion…",
        "Connecting to the game server…": "Connexion au serveur de jeu…",
        "Server connected": "Serveur connecté",
        "Server unavailable": "Serveur indisponible",
        "Guest": "Invité",
        "Display name": "Nom affiché",
        "Choose a player name": "Choisis un nom",
        "Save name": "Enregistrer le nom",
        "Display name saved.": "Nom enregistré.",
        "Your deck": "Ton deck",
        "Random 60-card deck": "Deck aléatoire de 60 cartes",
        "{name} ({count} of 60 cards)": "{name} ({count} cartes sur 60)",
        "{name} (more than 4 of one card)": "{name} (plus de 4 fois la même carte)",
        "Save a deck of exactly 60 cards in the deck builder to play with it here.":
            "Enregistre un deck d'exactement 60 cartes dans la création de deck pour l'utiliser ici.",
        "Sign in to play with one of your own decks.": "Connecte-toi pour jouer avec un de tes decks.",
        "Create a match": "Créer un match",
        "You're playing as": "Tu joues sous le nom de",
        "Refresh": "Actualiser",
        "Open matches": "Matchs ouverts",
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
        "The game server isn't answering. Check your connection, then reload this page. {error}":
            "Le serveur de jeu ne répond pas. Vérifie ta connexion, puis actualise cette page. {error}",
        "Open matches will show up here once the server is back.":
            "Les matchs ouverts apparaîtront ici quand le serveur sera de retour.",

        // Online Battle: waiting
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
        "Waiting for match state…": "Chargement du match…",
        "Match code": "Code du match",
        "Your hand": "Ta main",
        "Opponent": "Adversaire",
        "Health": "Vie",
        "Shield": "Bouclier",
        "Deck": "Deck",
        "Hand": "Main",
        "Discard": "Défausse",
        "You": "Toi",
        "Your five Magik resource pools": "Tes cinq réserves de Magik",
        "Draw (1 Magik)": "Piocher (1 Magik)",
        "End turn": "Finir le tour",
        "No cards in hand.": "Aucune carte en main.",
        "Battle log": "Journal de combat",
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
        "Match finished": "Match terminé",
        "Match complete.": "Match terminé.",
        "Draw": "Match nul",
        "Victory!": "Victoire!",
        "Defeat": "Défaite",
        "Both players fell at the same time.": "Les deux adversaires sont tombés en même temps.",
        "You won the online match!": "Tu as gagné le match en ligne!",
        "Your opponent won this match.": "Ton adversaire a gagné ce match.",
        "Return to lobby": "Retour au salon",
        "Online Battle is an early version. You can refresh this page without losing your match.":
            "Le combat en ligne est une première version. Tu peux actualiser cette page sans perdre ton match.",

        // Server errors
        "Match not found.": "Match introuvable.",
        "Choose one of your saved decks.": "Choisis un de tes decks enregistrés.",
        "Sign in to play with a saved deck.": "Connecte-toi pour jouer avec un deck enregistré.",
        "That deck no longer exists. Choose another one.": "Ce deck n'existe plus. Choisis-en un autre.",
        "A deck needs exactly 60 cards to play online.": "Il faut un deck d'exactement 60 cartes pour jouer en ligne.",
        "A deck can have up to 4 copies of a card to play online.": "Pour jouer en ligne, un deck peut contenir au maximum 4 fois la même carte.",
        "That deck has cards that are no longer available. Update it in the deck builder.":
            "Ce deck contient des cartes qui ne sont plus disponibles. Modifie-le dans la création de deck.",
        "You no longer have every card in that deck. Update it in the deck builder.":
            "Tu n'as plus toutes les cartes de ce deck. Modifie-le dans la création de deck.",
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
