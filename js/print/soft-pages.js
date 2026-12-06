// The free coloring pages, all in the soft, happy style (see soft.js). Picture area: 650 x 800.
import { P, L, C, E, B, RR, T, at, mirrorPts, SL, happyFace, star, heart, cloud, sun, flower, butterfly, birds, bunting, hills, meadow, tree } from './soft.js';
import { mermaidPicture } from './mermaid.js';
import { unicornPicture, petsPicture, dinoPicture } from './soft-animals.js';
import { butterflyGardenPicture, underTheSeaPicture, magicCastlePicture, balloonRidePicture } from './soft-scenes.js';

/** A smiling girl in a big dress, drawn around x = 0 with her head centred at y = 100 (about 620 tall). */
function girl({ crown = false, wings = false, wand = false, flowerHair = false } = {}) {
  let o = '';
  if (wings) for (const k of [-1, 1]) {
    o += B([[k * 20, 230], [k * 70, 150], [k * 150, 140], [k * 170, 200], [k * 120, 260], [k * 40, 270]], 3.5);
    o += B([[k * 30, 280], [k * 110, 290], [k * 140, 350], [k * 100, 380], [k * 40, 320]], 3.5);
    o += C(k * 120, 195, 14, 2.6) + C(k * 98, 330, 10, 2.6) + SL([[k * 40, 240], [k * 90, 200], [k * 140, 185]], 2);
  }
  // hair behind, with long wavy locks
  o += B([[0, 20], [62, 30], [92, 90], [96, 160], [104, 230], [70, 262], [0, 240], [-70, 262], [-104, 230], [-96, 160], [-92, 90], [-62, 30]], 3.8);
  const lock = [[-60, 60], [-96, 120], [-92, 190], [-108, 250], [-96, 300], [-110, 330]];
  o += T(lock, 54, 0, 3.6) + T(mirrorPts(lock), 54, 0, 3.6) + SL(lock.slice(1, -1).map(([x, y]) => [x + 6, y]), 2.2) + SL(mirrorPts(lock.slice(1, -1)).map(([x, y]) => [x - 6, y]), 2.2);
  // shoes, then a big skirt with a scalloped hem
  o += E(-34, 598, 26, 14) + E(34, 598, 26, 14);
  const hem = []; for (let i = 0; i <= 10; i++) hem.push([-170 + i * 34, i % 2 ? 604 : 586]);
  o += B([[-46, 300], [-96, 400], [-146, 500], ...hem, [146, 500], [96, 400], [46, 300]], 3.8);
  o += SL([[-124, 470], [-80, 486], [-40, 474], [0, 490], [40, 474], [80, 486], [124, 470]], 2.4);
  for (const [x, y] of [[-100, 535], [-50, 545], [0, 540], [50, 545], [100, 535], [-70, 420], [70, 420], [-20, 390], [25, 405]]) o += heart(x, y - 10, 0.36, 2.2);
  // bodice, waist bow, sleeves, arms, hands
  o += RR(-13, 158, 26, 46, 8, 3.2);
  o += B([[-46, 208], [0, 198], [46, 208], [52, 254], [44, 302], [0, 310], [-44, 302], [-52, 254]], 3.6);
  o += SL([[-26, 226], [0, 248], [26, 226]], 2.2);
  o += B([[0, 300], [-30, 284], [-34, 312]], 3) + B([[0, 300], [30, 284], [34, 312]], 3) + C(0, 300, 8, 3);
  const arm = [[-54, 226], [-80, 274], [-84, 324], [-70, 356]];
  o += T(arm, 22, 16, 3.4) + T(mirrorPts(arm), 22, 16, 3.4);
  o += B([[-80, 352], [-62, 350], [-58, 368], [-72, 378], [-84, 368]], 3) + B([[80, 352], [62, 350], [58, 368], [72, 378], [84, 368]], 3);
  o += C(-54, 214, 24, 3.6) + C(54, 214, 24, 3.6) + SL([[-66, 200], [-58, 214], [-64, 232]], 1.8) + SL([[66, 200], [58, 214], [64, 232]], 1.8);
  if (wand) o += L('M70 360 L120 270', 5) + star(126, 254, 26, 3.4);
  // head, bangs, face
  o += C(0, 100, 66, 4);
  o += B([[-66, 104], [-62, 54], [-30, 30], [0, 26], [30, 30], [62, 54], [66, 104], [52, 78], [26, 70], [10, 84], [-8, 72], [-34, 74], [-54, 86]], 3.8);
  o += happyFace(0, 114, 1);
  if (crown) {
    o += B([[-44, 40], [-50, -6], [-24, 16], [0, -22], [24, 16], [50, -6], [44, 40], [0, 46]], 3.4);
    o += C(0, 18, 7, 2.6) + C(-30, 28, 5, 2.4) + C(30, 28, 5, 2.4) + C(0, -22, 5, 2.4) + C(-50, -6, 4.5, 2.4) + C(50, -6, 4.5, 2.4);
  }
  if (flowerHair) o += flower(-48, 50, 0.8, 0);
  return o;
}

function castle(x, y, s = 1) { // x = left edge, y = ground
  let o = '';
  const tower = (tx, w, h) => {
    let t = P(`M${tx} ${y} L${tx} ${y - h} Q${tx + w / 2} ${y - h - 10} ${tx + w} ${y - h} L${tx + w} ${y} Z`, 3.6);
    t += P(`M${tx - 12} ${y - h + 2} Q${tx + w * 0.3} ${y - h - 40} ${tx + w / 2} ${y - h - 110} Q${tx + w * 0.7} ${y - h - 40} ${tx + w + 12} ${y - h + 2} Q${tx + w / 2} ${y - h + 14} ${tx - 12} ${y - h + 2} Z`, 3.6);
    t += L(`M${tx + w / 2} ${y - h - 110} L${tx + w / 2} ${y - h - 150}`, 3) + P(`M${tx + w / 2} ${y - h - 150} C${tx + w / 2 + 16} ${y - h - 160} ${tx + w / 2 + 26} ${y - h - 138} ${tx + w / 2 + 42} ${y - h - 146} C${tx + w / 2 + 30} ${y - h - 130} ${tx + w / 2 + 14} ${y - h - 132} ${tx + w / 2} ${y - h - 126} Z`, 3);
    t += P(`M${tx + w / 2 - 12} ${y - h + 70} L${tx + w / 2 - 12} ${y - h + 44} Q${tx + w / 2} ${y - h + 28} ${tx + w / 2 + 12} ${y - h + 44} L${tx + w / 2 + 12} ${y - h + 70} Z`, 3);
    t += heart(tx + w / 2, y - h + 100, 0.4, 2.4);
    return t;
  };
  o += P(`M${x + 40 * s} ${y} L${x + 40 * s} ${y - 250 * s} Q${x + 150 * s} ${y - 266 * s} ${x + 260 * s} ${y - 250 * s} L${x + 260 * s} ${y} Z`, 3.8);
  for (let i = 0; i < 5; i++) o += B([[x + (52 + i * 44) * s, y - 250 * s], [x + (52 + i * 44) * s, y - 278 * s], [x + (78 + i * 44) * s, y - 278 * s], [x + (78 + i * 44) * s, y - 252 * s]], 3);
  o += tower(x, 80 * s, 330 * s) + tower(x + 220 * s, 80 * s, 330 * s);
  o += P(`M${x + 112 * s} ${y} L${x + 112 * s} ${y - 90 * s} Q${x + 150 * s} ${y - 150 * s} ${x + 188 * s} ${y - 90 * s} L${x + 188 * s} ${y} Z`, 3.6);
  o += L(`M${x + 150 * s} ${y} L${x + 150 * s} ${y - 118 * s}`, 2.4) + C(x + 138 * s, y - 50 * s, 4, 2) + C(x + 162 * s, y - 50 * s, 4, 2);
  o += C(x + 150 * s, y - 190 * s, 26 * s, 3.4) + heart(x + 150 * s, y - 202 * s, 0.5 * s, 2.4);
  for (const wx of [80, 220]) o += P(`M${x + (wx - 16) * s} ${y - 130 * s} L${x + (wx - 16) * s} ${y - 160 * s} Q${x + wx * s} ${y - 182 * s} ${x + (wx + 16) * s} ${y - 160 * s} L${x + (wx + 16) * s} ${y - 130 * s} Z`, 3);
  for (const [sx, sy] of [[60, 40], [100, 210], [210, 60], [240, 200], [70, 120]]) o += B([[x + sx * s, y - sy * s], [x + (sx + 22) * s, y - sy * s], [x + (sx + 22) * s, y - (sy - 12) * s], [x + sx * s, y - (sy - 12) * s]], 2);
  return o;
}

export const PAGES = [
  { id: 'princess', title: 'Princess', emoji: '👸', draw: () => bunting(0, 16, 650, 16, 12, 12) + sun(570, 120, 34) + cloud(120, 150, 1) + cloud(380, 120, 0.8, true)
    + birds([[230, 220], [262, 200, 0.8]]) + castle(395, 560, 0.72) + hills(610) + meadow(700)
    + at(240, 150, 0.98, girl({ crown: true })) + butterfly(70, 330, 1.1) + butterfly(600, 470, 0.9) + heart(470, 630, 0.8) + star(60, 250, 14) + star(470, 270, 12) },

  { id: 'unicorn', title: 'Unicorn', emoji: '🦄', draw: unicornPicture },

  { id: 'castle', title: 'Magic Castle', emoji: '🏰', draw: magicCastlePicture },

  { id: 'mermaid', title: 'Mermaid', emoji: '🧜‍♀️', draw: mermaidPicture },

  { id: 'fairy', title: 'Flower Fairy', emoji: '🧚', draw: () => {
    let o = sun(570, 90, 32) + cloud(140, 120, 1, true) + birds([[300, 80], [330, 62, 0.8]]) + star(60, 230, 14) + star(600, 250, 12) + star(520, 170, 10);
    o += hills(610) + meadow(705);
    const mush = (x, y, s) => B([[x - 50 * s, y], [x - 46 * s, y - 34 * s], [x, y - 56 * s], [x + 46 * s, y - 34 * s], [x + 50 * s, y], [x, y + 10 * s]], 3.5)
      + B([[x - 16 * s, y + 4 * s], [x + 16 * s, y + 4 * s], [x + 18 * s, y + 52 * s], [x - 18 * s, y + 52 * s]], 3.5) + C(x - 22 * s, y - 24 * s, 8 * s, 2.4) + C(x + 12 * s, y - 36 * s, 10 * s, 2.4) + C(x + 30 * s, y - 12 * s, 6 * s, 2.4)
      + happyFace(x, y + 22 * s, 0.45 * s, { lashes: false, cheeks: false, gap: 16 });
    o += mush(100, 630, 1.2) + mush(560, 660, 1);
    o += at(325, 140, 0.92, girl({ wings: true, wand: true, flowerHair: true }));
    return o + heart(600, 560, 0.7) + heart(60, 520, 0.6) + butterfly(590, 420, 1) + butterfly(70, 440, 0.9); } },

  { id: 'butterflies', title: 'Butterfly Garden', emoji: '🦋', draw: butterflyGardenPicture },

  { id: 'sweets', title: 'Sweet Treats', emoji: '🍦', draw: () => {
    let o = bunting(0, 16, 650, 16, 12, 12) + sun(575, 110, 30) + cloud(110, 140, 0.9, true) + heart(330, 90, 0.7) + heart(440, 170, 0.5) + heart(60, 230, 0.5);
    o += RR(0, 760, 650, 40, 0, 3.4) + L('M0 776 L650 776', 2);
    // ice cream cone with a happy top scoop
    o += P('M170 420 Q250 430 330 420 L262 712 Q250 730 238 712 Z', 3.8);
    o += L('M196 440 L280 600 M230 432 L300 520 M300 434 L220 600 M268 430 L204 520', 2.2);
    o += C(250, 390, 82, 3.8) + C(206, 300, 68, 3.8) + C(294, 300, 68, 3.8) + C(250, 214, 66, 3.8);
    o += P('M170 404 C180 440 200 440 210 414 C222 446 246 446 254 416 C266 446 290 446 300 414 C310 440 326 440 332 402', 3);
    o += happyFace(250, 216, 1.05) + C(250, 140, 22, 3.6) + SL([[250, 118], [258, 100], [276, 92]], 3);
    for (const [x, y, r] of [[196, 296, 20], [300, 284, 25], [270, 340, -20], [214, 380, 30], [290, 376, -10], [240, 410, 10]]) o += `<rect class="region" fill="#fff" stroke="#2b2d42" stroke-width="2" x="${x - 8}" y="${y - 3}" width="16" height="7" rx="3.5" transform="rotate(${r} ${x} ${y})"/>`;
    // cupcake with a face
    o += P('M402 572 L558 572 L540 720 Q480 734 420 720 Z', 3.8) + L('M430 580 L440 720 M462 580 L466 724 M496 580 L494 724 M528 580 L518 720', 2.2);
    o += B([[392, 572], [384, 538], [414, 520], [420, 486], [462, 474], [480, 446], [512, 470], [550, 478], [560, 516], [586, 534], [570, 574], [480, 586]], 3.8);
    o += happyFace(480, 530, 0.85) + C(482, 438, 16, 3.4) + SL([[482, 422], [488, 406], [500, 400]], 3);
    // lollipop and candies
    o += RR(113, 610, 14, 182, 7, 3) + C(120, 570, 55, 3.8) + SL([[120, 570], [140, 556], [146, 580], [120, 598], [92, 580], [100, 544], [140, 532], [164, 560]], 3);
    const candy = (x, y) => E(x, y, 28, 20, 0, 3.4) + B([[x - 26, y], [x - 48, y - 16], [x - 48, y + 16]], 3) + B([[x + 26, y], [x + 48, y - 16], [x + 48, y + 16]], 3) + L(`M${x - 8} ${y - 18} Q${x - 12} ${y} ${x - 8} ${y + 18} M${x + 8} ${y - 18} Q${x + 4} ${y} ${x + 8} ${y + 18}`, 2);
    return o + candy(600, 736) + candy(474, 744) + B([[40, 760], [40, 728], [70, 716], [100, 728], [100, 760]], 3.4) + happyFace(70, 738, 0.4, { lashes: false, cheeks: false, gap: 18 }); } },

  { id: 'pets', title: 'Puppy and Kitty', emoji: '🐶', draw: petsPicture },

  { id: 'dino', title: 'Dinosaur Land', emoji: '🦕', draw: dinoPicture },

  { id: 'ocean', title: 'Under the Sea', emoji: '🐙', draw: underTheSeaPicture },

  { id: 'teddy', title: 'Teddy Bear Picnic', emoji: '🧸', draw: () => {
    let o = bunting(0, 16, 650, 16, 12, 12) + sun(90, 120, 32) + cloud(400, 130, 1, true) + cloud(590, 190, 0.7) + birds([[250, 220], [280, 204, 0.8]]);
    o += hills(530) + tree(560, 540, 0.9) + butterfly(110, 400, 1) + butterfly(600, 330, 0.8);
    o += P('M40 640 L610 640 L650 800 L0 800 Z', 3.6);
    for (let i = 1; i < 5; i++) o += L(`M${40 - i * 8} ${640 + i * 32} L${610 + i * 8} ${640 + i * 32}`, 2);
    for (let i = 1; i < 6; i++) o += L(`M${40 + i * 95} 640 L${i * 108} 800`, 2);
    // teddy
    o += C(235, 270, 36, 3.8) + C(415, 270, 36, 3.8) + C(235, 270, 18, 2.6) + C(415, 270, 18, 2.6);
    o += B([[230, 610], [210, 520], [240, 440], [325, 410], [410, 440], [440, 520], [420, 610], [325, 640]], 4) + E(325, 540, 66, 74, 0, 3);
    o += T([[250, 450], [214, 490], [204, 540]], 54, 40, 3.8) + T([[400, 450], [436, 490], [446, 540]], 54, 40, 3.8);
    o += E(245, 640, 56, 40, 0, 3.8) + E(405, 640, 56, 40, 0, 3.8) + E(245, 646, 26, 18, 0, 2.4) + E(405, 646, 26, 18, 0, 2.4);
    o += C(325, 335, 100, 4) + E(325, 376, 44, 32, 0, 3);
    o += happyFace(325, 324, 1.1, { lashes: false, nose: false, gap: 36 }) + `<ellipse cx="325" cy="362" rx="12" ry="9" fill="#2b2d42"/>`;
    o += B([[325, 432], [292, 414], [290, 450]], 3.2) + B([[325, 432], [358, 414], [360, 450]], 3.2) + C(325, 432, 9, 3);
    for (const [x, y] of [[300, 500], [350, 500], [325, 560], [296, 580], [354, 580]]) o += heart(x, y - 8, 0.4, 2.2);
    // basket, apples, cups
    o += P('M470 690 L612 690 L594 764 Q541 776 488 764 Z', 3.6) + P('M482 690 C510 610 572 610 600 690', 3.2) + L('M478 712 L604 712 M484 736 L598 736', 2);
    o += C(95, 700, 26, 3.6) + SL([[95, 674], [100, 660], [112, 654]], 3) + C(150, 730, 22, 3.6) + SL([[150, 708], [154, 694], [166, 688]], 3);
    return o + B([[200, 770], [196, 734], [244, 734], [240, 770]], 3.2) + C(250, 748, 10, 2.4); } },

  { id: 'balloon', title: 'Hot Air Balloon', emoji: '🎈', draw: balloonRidePicture },
];
