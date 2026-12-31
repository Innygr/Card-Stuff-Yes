# Card Stuff Yes: instructions for AI assistants

Instructions for every AI assistant working in this repository. ChatGPT reads this file directly. Claude reads it through `CLAUDE.md`, so edit this file and leave that one alone.

**You are on the `Server` branch, which holds the server.** `main` and `Server` are two long-lived branches with different code. Never merge one into the other. This file exists on both, so make shared changes in both.

Read [docs/PROJECT-STRUCTURE.md](docs/PROJECT-STRUCTURE.md) and [CONTAINER.md](CONTAINER.md) first.

## Working together

- The maintainer decides what gets built, and is the only one who merges.
- Claude and ChatGPT cannot see each other's chats, and both commit through the maintainer's GitHub account. Say which assistant did the work in every pull request.
- Before you start, read the latest version of this file and look through the open pull requests. An open pull request means its files are taken, apart from this file.
- Stay in your own area below. If a task needs a file from the other area, ask the maintainer first, or leave that part as a note in your pull request.
- Work on a branch named `claude/<topic>` or `chatgpt/<topic>`, and open a draft pull request early so the other assistant can see what you are changing.
- Keep each pull request to one task. Never force-push, rebase or tidy up the other assistant's branch.
- When you finish a task, update its row in this file in the same pull request.
- Never commit passwords, keys, tokens or personal data.
- Only say something works if you ran it. If you could not test it, say so.

## Handing work over

Put this in the pull request description:

- **Done by:** Claude or ChatGPT
- **What changed:** and which files
- **Checked:** the exact commands you ran and their results
- **Not checked:** anything you could not test
- **Next:** one concrete step, and who it is for

## Checks

```bash
npm ci
npm run check
npm test
```

Use Node 22. All tests should pass once pull request 46 is merged. Before that, 12 of the 175 fail.

## Rules for this repository

- Start your branch from `main` for website work and from `Server` for backend work, and target the same branch in the pull request.
- `Server` still has an older copy of the website. Leave it there until the maintainer says the move to `main` is finished.
- The server decides the rules. Never trust a role, card, deck or price sent by the browser.
- Database changes go in a new numbered file in `migrations/` on `Server`. Never edit one that already exists, and never run one on a live database.
- Database addresses, admin credentials and signing keys never go in the browser, the desktop app or the repository.
- This repository is public. Report security problems to the maintainer privately, not in an issue, a pull request or this file.
- `docs/` is the original and the wiki is a copy, so edit `docs/`.
- Do not publish a release. That is always the maintainer's step.

## Who owns what

| Area | Owner |
| --- | --- |
| `main` branch: pages, styles, browser JavaScript, `desktop/` | Claude |
| `Server` branch: API, accounts, multiplayer, email, community servers, `migrations/`, `tests/` | ChatGPT |
| `Cards`, `Badges`, `SFX`, `Assets` and `modules` branches | The maintainer; ask before touching them |

If a task needs both sides, ChatGPT writes down the API request and response first, and Claude builds the page against that.

## Tasks

"Ready" means the assistant can start. "Needs the maintainer" means wait for a decision first. Pull request states are as of 2026-12-27, so check them on GitHub.

| Task | Owner | Status |
| --- | --- | --- |
| Pull request 45: fix the admin sign-in page, `set-manager.js` and the desktop test on `main` | Claude | Merged |
| Pull request 46: fix the failing `Server` tests, and the older copy of the admin sign-in page | Claude, for this one pull request | Merged |
| Game updates page in the admin area: install the newest package from GitHub | Claude, for the page and its `Server` part | Merged |
| Card packs: opening them, starter packs, and a free pack every 8 hours | Claude, for the page and its `Server` part | Merged |
| Online matches with a 60-card deck: your saved one or a random one | Claude, for the page and its `Server` part | Waiting to be merged |
| Staging copy for testing before release, see `STAGING.md` | Claude, for `deploy/staging/` | Waiting to be merged |
| Make the website work with the API on a separate address | Claude, using ChatGPT's API notes | Later |
| Server items in `docs/RELEASE-CHECKLIST.md` on `main` | ChatGPT | Later |
| Website and desktop items in the same checklist | Claude | Later |
