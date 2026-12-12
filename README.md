# Marcella & Frankie's Games

A collection of kids' games made for iPad, hosted with GitHub Pages. The home page lists every game, and the whole collection installs as one home screen app.

## Games
- [Marcella's Secret Beauty Room](beauty-room/): princess dress-up with gowns, hair, makeup and pets.
- [Frankie's Secret Beauty Room](frankie-beauty-room/): the same dress-up game with Frankie's own character and save.
- [Run, Baby Fox, Run!](fox-runner/): tap to jump, collect berries, and dress the fox in hats and scarves. Play with the iPad sideways.
- [Run, Deeters, Run!](deeters-runner/): the same running game starring Deeters, a fluffy stuffed unicorn. Collect stars for hats and scarves.

## Add it to the iPad home screen
1. Open the GitHub Pages link in **Safari** on the iPad.
2. Tap the **Share** button (the square with an arrow pointing up).
3. Tap **Add to Home Screen**, then **Add**.
4. Open it from the new icon. It runs full screen and works offline after the first visit.

## Adding a new game
1. Put the game in its own folder, like `my-game/index.html`, with an `icon.png`.
2. Add one line for it to the `GAMES` list in the top-level `index.html`.
3. Add its files to the `CORE` list in `sw.js` and bump the `CACHE` name so iPads pick it up.

## Runner games
Both running games share one engine in `runner/engine.js` and `runner/runner.css`, so a fix there reaches both. Each game's folder holds only its `index.html` and a `theme.js` with its character drawing, colours, collectible, hats and scarves, and its own save slot (`babyFoxRunner.v1` for the fox, `runDeetersRun.v1` for Deeters). A new runner game is a new folder with those two files and an `icon.png`.
