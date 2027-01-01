# Marcella & Frankie's Games

A collection of kids' games made for iPad, hosted with GitHub Pages. The first screen asks who is playing. Tapping Marcella or Frankie opens that kid's own page with her games, and the back arrow there returns to the chooser. The whole collection installs as one home screen app.

- `index.html`: **Who's playing?** with a big picture of each kid.
- `marcella/`: Marcella's Secret Beauty Room and Run, Deeters, Run!
- `frankie/`: Frankie's Secret Beauty Room and Run, Baby Fox, Run!

- `choose/`: **Play or Learn?**, opened after she taps her picture (`?kid=marcella` or `?kid=frankie`). Play goes to her page above, Learn to `learn/`.
- `learn/`: her learning games, one list per girl at the bottom of `learn/index.html`.

These pages all share `home.css` and `home.js`. The house button inside each game goes back to that kid's page (set by `home` in the game's `theme.js`).

## Games
- [Marcella's Secret Beauty Room](beauty-room/): princess dress-up with gowns, hair, makeup and pets.
- [Frankie's Secret Beauty Room](frankie-beauty-room/): the same dress-up game with Frankie's own character and save.
- [Run, Baby Fox, Run!](fox-runner/): tap to jump, collect berries, and dress the fox in hats and scarves. Play with the iPad sideways.
- [Journey to the Big House](big-house/): fly her blanket like a magic carpet through 20 timed levels in 4 chapters (snow, sea, desert, jungle, mountains, sky, the Moon; scenery in `worlds.js`) to find Mima and Papa, steering by dragging a finger anywhere (the carpet copies its movement); stars unlock more blankets, and the more she catches on a trip the bigger Mima and Papa's surprise. One folder for both girls (`?kid=marcella` or `?kid=frankie`, save `bigHouse.<kid>.v1`). Its pictures are made by `magic-carpet/src/sprites.js` and `blankets.js` in the project files.
- [Run, Deeters, Run!](deeters-runner/): the same running game starring Deeters, a fluffy stuffed unicorn. Collect stars for hats and scarves.

## Learning games
Kept apart from the games above: nothing here unlocks anything there. Nothing is timed and a wrong answer gets a hint and another try.
- [Times Table Castle](times-table/) (Marcella): 12 ice towers, the 1s to the 12s, each built by seeing groups of snowflakes, making the groups, then knowing the answers. Save `timesTable.marcella.v1`.
- [Feed Baby Fox](feed-baby-fox/) (Frankie): count berries onto Baby Fox's high chair tray, then add and take away. Save `feedBabyFox.frankie.v1`.

Both use `learning/core.js` (stage, taps, sounds, saves) and `learning/learning.css`. Saves are written so they can be synced between iPads later (see the note above `store` in `core.js`). Add `?open=all` to either game's address to try every tower or level in a separate save.

**Recording Frankie's voice lines:** `feed-baby-fox/voice.js` lists every line with its id. Save a recording as `feed-baby-fox/voice/<id>.m4a`, add the id to `RECORDED`, and add the file to `CORE` in `sw.js`. Lines without a recording use the iPad's built-in voice.

## Add it to the iPad home screen
1. Open the GitHub Pages link in **Safari** on the iPad.
2. Tap the **Share** button (the square with an arrow pointing up).
3. Tap **Add to Home Screen**, then **Add**.
4. Open it from the new icon. It runs full screen and works offline after the first visit.

## Adding a new game
1. Put the game in its own folder, like `my-game/index.html`, with an `icon.png`.
2. Add one line for it to the list in `marcella/index.html` or `frankie/index.html` (or both), and set `home` in its theme to that kid's page.
3. Add its files to the `CORE` list in `sw.js` and bump the `CACHE` name so iPads pick it up.

**Every change needs a `CACHE` bump in `sw.js`.** The app opens everything from the copy saved on the iPad, so without a new `CACHE` name iPads keep the old version.

## Runner games
Both running games share one engine in `runner/engine.js` and `runner/runner.css`, so a fix there reaches both. Each game's folder holds only its `index.html` and a `theme.js` with its character drawing, colours, collectible, hats and scarves, and its own save slot (`babyFoxRunner.v1` for the fox, `runDeetersRun.v1` for Deeters). A new runner game is a new folder with those two files and an `icon.png`.
