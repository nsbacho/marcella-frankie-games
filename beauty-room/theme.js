// Theme for Marcella's Secret Beauty Room. The game itself lives in ../beauty/engine.js.
// Keep saveKey as it is: it holds Marcella's saved crowns, portraits and password.
BeautyRoom.start({
  home: '../marcella/', homeLabel: "Marcella's games", homePic: '../beauty-room/icon.png',
  name: "Marcella's Secret Beauty Room",
  saveKey: 'msbr-v1',
  welcome: 'Welcome to your castle, Princess Marcella!',
  pets: ['deeters'],
  face: 'teen',
  look: { bg: 'tealhall', pet: 'deeters' },
  // One-time cleanups: take off the freckles that were briefly her default look,
  // move her from the lavender hall to her own teal hall, and swap the old starting kitten for Deeters.
  migrate(S) {
    let changed = false;
    if (!S.noFreckles) { if (S.look.gems === 'freckles') S.look.gems = 'none'; S.noFreckles = 1; changed = true; }
    if (!S.tealHall) { if (S.look.bg === 'palace') S.look.bg = 'tealhall'; S.tealHall = 1; changed = true; }
    if (!S.deetersPet) { if (S.look.pet === 'kitten') S.look.pet = 'deeters'; S.deetersPet = 1; changed = true; }
    return changed;
  }
});
