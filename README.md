# The Arcade

A responsive, vanilla HTML/CSS/JavaScript launcher for independently deployed 2D games.

## Local preview

Run a static server from this directory:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`.

## Configure game links

Edit the `url` values in [games.js](games.js). A game whose URL starts with `REPLACE_` automatically renders a disabled **Coming Soon** button. No URLs are invented by the launcher.

## Add a game

Add another object to the exported `games` array. The cards and collection statistics are generated dynamically. For a custom visual, add an SVG entry in the `artwork` map in `app.js` and use its key as `illustration`.

## Deploy to Vercel

This is a static site with no build step or dependencies. Import the parent repository into Vercel and deploy the repository root. The nested game directories are excluded by `.gitignore`; deployed game URLs remain independent.
