// Where each friend lives. A friend only shows up in the places it lives; pets, rare stickers and treasures
// aren't listed here, so they follow her everywhere. Plain data, so it can be tested in Node.
export const HABITATS = {
  meadow: ['🐶', '🐱', '🐰', '🐢', '🐸', '🦁', '🐼', '🐨', '🦒', '🐘', '🦋', '🐝', '🐞', '🌸', '🌻', '🦊', '🦖', '🚒',
    '🌈', '☀️', '☁️', '🎈', '⭐', '🌙', '🏡', '🪵', '🌺', '🌳', '🌲', '🍄', '🌷', '🌼', '🏠', '⛲', '🪁', '🧸', '⛺'],
  beach: ['🐢', '🐙', '🐬', '🐳', '🦀', '🐧', '🦩', '🐚', '🌴', '⛱️', '🌵', '🌈', '☀️', '☁️', '🎈', '⭐', '🌙', '🪁'],
  space: ['🚀', '🚩', '⭐', '🌙', '🪐', '🌠'],
  snow: ['🐧', '🌲', '⛺', '🚩', '🏠', '🧸', '☁️', '⭐', '🌙', '🌈', '🎈'],
  candy: ['🍓', '🍉', '🧁', '🍦', '🍩', '🍭', '🦄', '👑', '🏰', '🎀', '🎠', '🪄', '🎡', '🧸', '🌈', '☀️', '☁️', '🎈', '⭐', '🌙', '🦋'],
};

/** Places a friend lives, or null when it goes everywhere (pets, rares, treasures). */
export const homesOf = (emoji) => {
  const homes = Object.keys(HABITATS).filter((id) => HABITATS[id].includes(emoji));
  return homes.length ? homes : null;
};
export const livesIn = (emoji, sceneId) => { const h = homesOf(emoji); return !h || h.includes(sceneId); };
