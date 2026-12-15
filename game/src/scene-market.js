// Level 3: the night market on the quay after rain, puddles holding the lights.
// `changed` holds the ids of differences applied to this panel.
import {
  bulbString, cat, circle, crate, curve, ellipse, glow, label, lantern, line,
  poly, rect, roundRect, skyGradient, speckle, stars,
} from './paint.js';

export const marketLevel = {
  id: 'market',
  name: 'Night Market After Rain',
  place: 'Pasar Malam Candlewick, 10:05 pm',
  seconds: 115,
  paint: paintMarket,
  differences: [
    { id: 'star', x: 96, y: 44, r: 26, label: 'one more star came out' },
    { id: 'bulb', x: 280, y: 96, r: 27, label: 'a string bulb went dark' },
    { id: 'sign', x: 128, y: 168, r: 40, label: 'sate became soto' },
    { id: 'awning', x: 460, y: 178, r: 36, label: 'the awning stripes turned green' },
    { id: 'umbrella', x: 512, y: 196, r: 32, label: 'the umbrella turned purple' },
    { id: 'oranges', x: 248, y: 282, r: 34, label: 'the oranges sold out' },
    { id: 'hat', x: 336, y: 286, r: 28, label: 'her hat turned red' },
    { id: 'cat', x: 452, y: 356, r: 30, label: 'the market cat slipped away' },
    { id: 'lantern', x: 56, y: 262, r: 29, label: 'the paper lantern went out' },
  ],
};

function stall(ctx, x, awningA, awningB, counter) {
  rect(ctx, x, 196, 132, 128, '#4a3a34');
  rect(ctx, x + 8, 214, 116, 62, '#2e2a38');
  for (let i = 0; i < 6; i += 1) {
    poly(ctx, [[x - 8 + i * 25, 196], [x + 17 + i * 25, 196], [x + 10 + i * 25, 162], [x - 2 + i * 25, 162]],
      i % 2 ? awningB : awningA);
  }
  rect(ctx, x - 4, 292, 140, 14, counter);
  rect(ctx, x + 4, 306, 124, 18, '#5d4230');
}

function fruitPile(ctx, x, y, colour, rows = 3) {
  for (let row = 0; row < rows; row += 1) {
    const count = 5 - row;
    for (let i = 0; i < count; i += 1) {
      circle(ctx, x + (i - (count - 1) / 2) * 17, y - row * 14, 9, colour);
      circle(ctx, x + (i - (count - 1) / 2) * 17 - 3, y - row * 14 - 3, 2.6, 'rgba(255,255,255,0.5)');
    }
  }
}

function person(ctx, x, y, coat, hat) {
  poly(ctx, [[x - 15, y + 62], [x - 10, y], [x + 10, y], [x + 15, y + 62]], coat);
  circle(ctx, x, y - 12, 11, '#d9a37e');
  ellipse(ctx, x, y - 20, 17, 5, hat);
  poly(ctx, [[x - 10, y - 20], [x + 10, y - 20], [x + 6, y - 32], [x - 6, y - 32]], hat);
  line(ctx, x + 10, y + 14, x + 24, y + 34, coat, 8);
  roundRect(ctx, x + 18, y + 32, 16, 20, 3, '#e8b04a');
}

function paintMarket(ctx, changed, t) {
  skyGradient(ctx, [[0, '#171c38'], [0.55, '#2c2a55'], [0.78, '#54406e']]);
  stars(ctx, 123, 70, 150);
  if (changed.has('star')) {
    circle(ctx, 96, 44, 3.4, '#fff6d8');
    line(ctx, 96, 34, 96, 54, 'rgba(255,246,216,0.8)', 2);
    line(ctx, 86, 44, 106, 44, 'rgba(255,246,216,0.8)', 2);
  }
  circle(ctx, 516, 48, 19, '#f7e8c8');
  circle(ctx, 508, 42, 16, '#1d2142');
  // Rooftops behind the stalls.
  poly(ctx, [[0, 168], [70, 128], [150, 168], [230, 120], [320, 168], [410, 132], [490, 168], [560, 140], [560, 200], [0, 200]], '#232038');
  for (let i = 0; i < 12; i += 1) {
    roundRect(ctx, 18 + i * 46, 168 + (i % 3) * 9, 13, 16, 2, i % 4 === 0 ? '#5a6a80' : '#ffd98a');
  }

  bulbString(ctx, 8, 66, 280, 82, 30, 9, ['#ffd98a', '#f4a261', '#a8dadc', '#e883a8']);
  bulbString(ctx, 280, 82, 552, 62, 30, 9, ['#a8dadc', '#ffd98a', '#e883a8', '#f4a261'],
    changed.has('bulb') ? 0 : -1);
  bulbString(ctx, 30, 128, 300, 140, 24, 8, ['#f4a261', '#ffd98a', '#a8dadc']);
  bulbString(ctx, 300, 140, 540, 124, 24, 8, ['#ffd98a', '#e883a8', '#a8dadc']);

  // Three stalls.
  stall(ctx, 34, '#c4503f', '#e8ddcb', '#7d5830');
  stall(ctx, 214, '#3f6d5a', '#e8ddcb', '#7d5830');
  stall(ctx, 394, changed.has('awning') ? '#3f7d4a' : '#7a4a72', '#e8ddcb', '#7d5830');

  // Left stall: skewers over a grill, sign above.
  roundRect(ctx, 72, 150, 112, 34, 5, '#274156');
  label(ctx, changed.has('sign') ? 'SOTO' : 'SATE', 128, 168, 21, '#ffd98a');
  rect(ctx, 52, 262, 96, 22, '#3a3a42');
  for (let i = 0; i < 5; i += 1) {
    const x = 64 + i * 19;
    line(ctx, x, 288, x + 8, 238, '#d8c9a8', 2.4);
    for (let j = 0; j < 3; j += 1) roundRect(ctx, x + 1 + j * 2, 246 + j * 12, 13, 9, 3, j % 2 ? '#a85a32' : '#7d4226');
  }
  for (let i = 0; i < 4; i += 1) {
    const x = 66 + i * 24 + Math.sin(t * 2 + i) * 2;
    curve(ctx, [[x, 238], [x - 5, 224], [x + 2, 212]], 'rgba(240,240,245,0.5)', 3);
  }
  glow(ctx, 100, 272, 46, 'rgba(255,150,70,0.4)');

  // Middle stall: fruit.
  if (!changed.has('oranges')) fruitPile(ctx, 252, 288, '#e8833a');
  else crate(ctx, 224, 264, 56, 28, '#8a6238');
  fruitPile(ctx, 312, 288, '#c4503f');
  fruitPile(ctx, 282, 262, '#e8b04a', 2);
  label(ctx, 'BUAH', 280, 232, 15, '#f2e6cf');

  // Right stall: cloth bolts and hats.
  for (let i = 0; i < 4; i += 1) {
    roundRect(ctx, 410 + i * 27, 228, 20, 62, 4, ['#c4503f', '#3f6d9e', '#e8b04a', '#3f7d4a'][i]);
    line(ctx, 410 + i * 27, 244, 430 + i * 27, 244, 'rgba(255,255,255,0.45)', 3);
  }
  label(ctx, 'KAIN', 460, 216, 14, '#f2e6cf');

  // Wet ground and puddles.
  rect(ctx, 0, 324, 560, 96, '#2e2c42');
  speckle(ctx, 31, 60, 330, 414, 'rgba(190,205,235,0.22)');
  for (const [x, y, w, colour] of [[110, 372, 120, 'rgba(255,170,90,0.35)'], [300, 396, 150, 'rgba(168,218,220,0.3)'], [470, 368, 110, 'rgba(232,131,168,0.3)']]) {
    ellipse(ctx, x, y, w / 2, 11, colour);
    ellipse(ctx, x - w / 5, y - 2, w / 5, 4, 'rgba(255,255,255,0.35)');
  }

  // Shoppers.
  person(ctx, 188, 292, '#3f6d9e', '#e8b04a');
  person(ctx, 336, 300, '#7a4a72', changed.has('hat') ? '#c4503f' : '#e8ddcb');
  person(ctx, 66, 306, '#3f7d4a', '#274156');

  // Umbrella over a drinks cart, right edge.
  line(ctx, 512, 330, 512, 214, '#3a2e26', 4);
  for (let i = 0; i < 6; i += 1) {
    const a0 = Math.PI + (i / 6) * Math.PI;
    const a1 = Math.PI + ((i + 1) / 6) * Math.PI;
    poly(ctx, [[512, 214],
      [512 + Math.cos(a0) * 58, 214 + Math.sin(a0) * 34],
      [512 + Math.cos(a1) * 58, 214 + Math.sin(a1) * 34]],
      i % 2 ? '#e8ddcb' : (changed.has('umbrella') ? '#7a5fc0' : '#2e8b8b'));
  }
  roundRect(ctx, 476, 322, 72, 34, 4, '#6e4a34');
  for (let i = 0; i < 4; i += 1) roundRect(ctx, 484 + i * 16, 300, 11, 24, 3, ['#c4503f', '#e8b04a', '#3f7d4a', '#3f6d9e'][i]);
  circle(ctx, 490, 374, 13, '#232038');
  circle(ctx, 534, 374, 13, '#232038');

  // Paper lantern on a pole, left; cat by the cloth stall.
  line(ctx, 56, 330, 56, 282, '#2c2a33', 4);
  if (changed.has('lantern')) {
    ellipse(ctx, 56, 262, 17, 21, '#5a6274');
  } else {
    glow(ctx, 56, 262, 42, 'rgba(255,170,90,0.5)');
    ellipse(ctx, 56, 262, 17, 21, '#f4a261');
    ellipse(ctx, 56, 262, 9, 20, '#e8833a');
  }
  rect(ctx, 46, 238, 20, 5, '#2c2a33');
  rect(ctx, 46, 281, 20, 5, '#2c2a33');
  crate(ctx, 420, 366, 58, 38, '#8a6238');
  if (!changed.has('cat')) cat(ctx, 448, 352, '#e8ddcb');
  lantern(ctx, 150, 352, true, 0.85);
  lantern(ctx, 392, 344, true, 0.85);
}
