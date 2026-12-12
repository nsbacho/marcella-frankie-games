# Marcella & Frankie's Games

A collection of kids' games made for iPad, hosted with GitHub Pages. The home page lists every game, and the whole collection installs as one home screen app.

## Games
- [Marcella's Secret Beauty Room](beauty-room/): princess dress-up with gowns, hair, makeup and pets.
- [Run, Baby Fox, Run!](fox-runner/): tap to jump, collect berries, and dress the fox in hats and scarves. Play with the iPad sideways.

## Add it to the iPad home screen
1. Open the GitHub Pages link in **Safari** on the iPad.
2. Tap the **Share** button (the square with an arrow pointing up).
3. Tap **Add to Home Screen**, then **Add**.
4. Open it from the new icon. It runs full screen and works offline after the first visit.

## Adding a new game
1. Put the game in its own folder, like `my-game/index.html`, with an `icon.png`.
2. Add one line for it to the `GAMES` list in the top-level `index.html`.
3. Add its files to the `CORE` list in `sw.js` and bump the `CACHE` name so iPads pick it up.
