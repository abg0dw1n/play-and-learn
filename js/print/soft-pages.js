// The free coloring pages, all in the soft, happy style (see soft.js). Picture area: 650 x 800.
import { princessPicture, fairyPicture, mermaidPicture } from './soft-people.js';
import { sweetsPicture, teddyPicture } from './soft-treats.js';
import { unicornPicture, petsPicture, dinoPicture } from './soft-animals.js';
import { butterflyGardenPicture, underTheSeaPicture, magicCastlePicture, balloonRidePicture } from './soft-scenes.js';

export const PAGES = [
  { id: 'princess', title: 'Princess', emoji: '👸', draw: princessPicture },

  { id: 'unicorn', title: 'Unicorn', emoji: '🦄', draw: unicornPicture },

  { id: 'castle', title: 'Magic Castle', emoji: '🏰', draw: magicCastlePicture },

  { id: 'mermaid', title: 'Mermaid', emoji: '🧜‍♀️', draw: mermaidPicture },

  { id: 'fairy', title: 'Flower Fairy', emoji: '🧚', draw: fairyPicture },

  { id: 'butterflies', title: 'Butterfly Garden', emoji: '🦋', draw: butterflyGardenPicture },

  { id: 'sweets', title: 'Sweet Treats', emoji: '🍦', draw: sweetsPicture },

  { id: 'pets', title: 'Puppy and Kitty', emoji: '🐶', draw: petsPicture },

  { id: 'dino', title: 'Dinosaur Land', emoji: '🦕', draw: dinoPicture },

  { id: 'ocean', title: 'Under the Sea', emoji: '🐙', draw: underTheSeaPicture },

  { id: 'teddy', title: 'Teddy Bear Picnic', emoji: '🧸', draw: teddyPicture },

  { id: 'balloon', title: 'Hot Air Balloon', emoji: '🎈', draw: balloonRidePicture },
];
