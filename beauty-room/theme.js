// Theme for Marcella's Secret Beauty Room. The game itself lives in ../beauty/engine.js.
// Keep saveKey as it is: it holds Marcella's saved crowns, portraits and password.
BeautyRoom.start({
  home: '../marcella/', homeLabel: "Marcella's games", homePic: '../beauty-room/icon.png',
  name: "Marcella's Secret Beauty Room",
  saveKey: 'msbr-v1',
  welcome: 'Welcome to your castle, Princess Marcella!',
  face: 'teen',
  // One-time cleanup: take off the freckles that were briefly her default look.
  migrate(S) { if (S.noFreckles) return false; if (S.look.gems === 'freckles') S.look.gems = 'none'; S.noFreckles = 1; return true; }
});
