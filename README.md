# The Arcade

A responsive, vanilla HTML/CSS/JavaScript launcher for independently deployed 2D games.

## Local preview

Run a static server from this directory:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`.

## Launch games locally

The included launcher paths point at the local, independently managed game folders:

- `./metro-manager/index.html`
- `./geode-monometer/index.html`
- `./robot-factory-sneak/index.html`

Running the static server from this parent directory lets every **Play Game** link open its respective game in a new browser tab. The game folders remain separate Git repositories and are ignored by the parent launcher repository.

## Configure game links for production

Before production deployment, replace the local `url` values in [games.js](games.js) with each independently deployed game URL. A game whose URL starts with `REPLACE_` automatically renders a disabled **Coming Soon** button. No URLs are invented by the launcher.

Each game has a local return path of `../index.html`. To configure its production return route, set the game document's `data-arcade-url` attribute to the deployed Arcade URL, for example `<html data-arcade-url="https://your-arcade-domain.example">`. No production URL is included by default.

## Add a game

Add another object to the exported `games` array. The cards and collection statistics are generated dynamically. For a custom visual, add an SVG entry in the `artwork` map in `app.js` and use its key as `illustration`.

## Deploy to Vercel

This is a static site with no build step or dependencies. Import the parent repository into Vercel and deploy the repository root. The nested game directories are excluded by `.gitignore`; use independently deployed production URLs in `games.js` before publishing.
