# CHIPMAKER — prototype 0.1

A static browser-based 2D educational game prototype in Slovak. Built with vanilla HTML, CSS and JavaScript Canvas; no build step or backend required.

## Run locally
Open `index.html` in a modern browser. For best results, serve the folder with a local static server.

## Publish on GitHub Pages
1. Create a repository, for example `chipmaker`.
2. Upload `index.html`, `style.css` and `game.js` to the repository root.
3. In **Settings → Pages**, select **Deploy from a branch**.
4. Select `main` and `/ (root)`, then save.
5. GitHub Pages will publish the game at `https://USERNAME.github.io/chipmaker/`.

## Controls
- `W A S D` or arrow keys: move.
- `E`: interact with a nearby machine.
- Mobile: on-screen directional pad and INTERACT button.

## Prototype scope
- Top-down cleanroom environment with a player character and three interactive machines.
- Three sequential learning modules: wafer cleaning, photoresist coating and photolithography.
- Short explanations, knowledge checks, XP, workflow progress and restart.
- Progress is kept in memory only and resets when the page is reloaded.

## Notes
This is a simplified educational model, not a process recipe or industrial process simulator. Real semiconductor manufacturing involves many additional steps, process controls and safety procedures.
