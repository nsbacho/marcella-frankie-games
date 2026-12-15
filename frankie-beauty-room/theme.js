// Theme for Frankie's Secret Beauty Room. The game itself lives in ../beauty/engine.js.
// Frankie starts in two chestnut braids and her snowflake top with a layered purple skirt over pink pants.
BeautyRoom.start({
  home: '../frankie/', homeLabel: "Frankie's games", homePic: '../frankie-beauty-room/icon.png',
  name: "Frankie's Secret Beauty Room",
  saveKey: 'fsbr-v1',
  pets: ['babyfox'],
  face: 'young',
  welcome: 'Welcome to your castle, Princess Frankie!',
  look: { style: 'braids', hc: 'chestnut', dress: 'snowlayers', shoes: 'ballet', blush: 'pink', bg: 'palace', pet: 'babyfox', petc: 'snow' },
  // One-time cleanup: swap the old starting bunny for Baby Fox (a bunny she picks later stays).
  migrate(S) { if (S.foxPet) return false; if (S.look.pet === 'bunny') S.look.pet = 'babyfox'; S.foxPet = 1; return true; }
});
