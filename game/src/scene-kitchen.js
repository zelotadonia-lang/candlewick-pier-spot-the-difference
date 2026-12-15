// Level 4: the lighthouse keeper's kitchen at five in the morning.
// Ten differences, and several of them are small on purpose.
// `changed` holds the ids of differences applied to this panel.
import {
  cat, circle, curve, ellipse, glow, label, line, poly, rect, roundRect,
  seeded, speckle,
} from './paint.js';

export const kitchenLevel = {
  id: 'kitchen',
  name: "The Keeper's Kitchen",
  place: 'Lighthouse cottage, 5:00 am',
  seconds: 125,
  paint: paintKitchen,
  differences: [
    { id: 'sail', x: 118, y: 150, r: 27, label: 'a sail crossed the window' },
    { id: 'calendar', x: 269, y: 96, r: 30, label: 'the calendar turned a day' },
    { id: 'plates', x: 392, y: 132, r: 29, label: 'one plate left the rack' },
    { id: 'keys', x: 508, y: 118, r: 27, label: 'the keys left their hook' },
    { id: 'curtain', x: 196, y: 196, r: 28, label: 'the curtain tie came undone' },
    { id: 'book', x: 472, y: 224, r: 28, label: 'the logbook turned green' },
    { id: 'eggs', x: 150, y: 318, r: 30, label: 'an egg left the bowl' },
    { id: 'mug', x: 268, y: 322, r: 28, label: 'the mug lost its stripe' },
    { id: 'toast', x: 372, y: 318, r: 29, label: 'a slice of toast went missing' },
    { id: 'rug', x: 300, y: 392, r: 34, label: 'the rug stripe moved' },
  ],
};

function plate(ctx, x, y, rim) {
  circle(ctx, x, y, 17, '#f2ead8');
  ctx.beginPath();
  ctx.arc(x, y, 17, 0, Math.PI * 2);
  ctx.strokeStyle = rim;
  ctx.lineWidth = 3;
  ctx.stroke();
  circle(ctx, x, y, 9, '#e6dcc4');
}

function paintKitchen(ctx, changed, t) {
  rect(ctx, 0, 0, 560, 420, '#e9dcc0');
  speckle(ctx, 83, 70, 20, 330, 'rgba(160,125,80,0.14)');
  rect(ctx, 0, 344, 560, 76, '#9c7040');
  for (let i = 0; i < 7; i += 1) line(ctx, 0, 352 + i * 11, 560, 352 + i * 11, 'rgba(90,55,25,0.45)', 2);

  // Window over the sea at dawn.
  roundRect(ctx, 44, 52, 168, 168, 6, '#f0b183');
  rect(ctx, 44, 140, 168, 80, '#4a6d8c');
  circle(ctx, 150, 138, 20, '#ffd9a0');
  glow(ctx, 150, 138, 52, 'rgba(255,190,110,0.5)');
  for (let i = 0; i < 12; i += 1) {
    const y = 148 + i * 6;
    rect(ctx, 132 + Math.sin(t * 1.4 + i) * 4, y, 36 - i, 2, 'rgba(255,205,130,0.6)');
  }
  speckle(ctx, 61, 36, 146, 216, 'rgba(220,238,248,0.4)');
  if (changed.has('sail')) {
    poly(ctx, [[118, 128], [118, 158], [140, 158]], '#f6f1e3');
    poly(ctx, [[112, 134], [112, 158], [98, 158]], '#e6dcc4');
    poly(ctx, [[96, 160], [144, 160], [134, 170], [104, 170]], '#5d4230');
  }
  poly(ctx, [[44, 196], [92, 178], [140, 194], [212, 184], [212, 220], [44, 220]], '#3b4a5f');
  ctx.strokeStyle = '#6e4a2c';
  ctx.lineWidth = 7;
  ctx.strokeRect(44, 52, 168, 168);
  line(ctx, 128, 52, 128, 220, '#6e4a2c', 5);
  line(ctx, 44, 136, 212, 136, '#6e4a2c', 5);
  // Curtains; the right tie is one of the differences.
  poly(ctx, [[44, 52], [84, 52], [66, 150], [78, 220], [44, 220]], '#b5542f');
  poly(ctx, [[212, 52], [172, 52], [190, 150], [178, 220], [212, 220]], '#b5542f');
  for (const x of [58, 70, 186, 198]) line(ctx, x, 60, x - 4, 212, 'rgba(120,45,25,0.5)', 3);
  ellipse(ctx, 72, 176, 12, 7, '#e8b04a');
  if (changed.has('curtain')) {
    poly(ctx, [[212, 52], [166, 52], [176, 160], [182, 220], [212, 220]], '#a84c2a');
  } else {
    ellipse(ctx, 184, 176, 12, 7, '#e8b04a');
  }
  roundRect(ctx, 34, 220, 188, 10, 3, '#7d5830');
  // Herb pots on the sill.
  for (const x of [76, 112, 176]) {
    poly(ctx, [[x - 11, 220], [x + 11, 220], [x + 8, 202], [x - 8, 202]], '#8a5a3a');
    for (const [dx, dy] of [[-9, -12], [0, -18], [9, -11]]) {
      ellipse(ctx, x + dx, 202 + dy, 8, 4.5, '#4a7c4f', dx * 0.07);
    }
  }

  // Calendar.
  roundRect(ctx, 240, 58, 58, 76, 4, '#f6f1e3');
  rect(ctx, 240, 58, 58, 20, '#c4503f');
  label(ctx, 'DEC', 269, 69, 12, '#f6f1e3');
  label(ctx, changed.has('calendar') ? '16' : '15', 269, 104, 30, '#2c2a33');
  line(ctx, 252, 122, 286, 122, 'rgba(90,80,70,0.6)', 2);

  // Plate rack and shelf.
  rect(ctx, 330, 150, 150, 8, '#7d5830');
  plate(ctx, 356, 132, '#3f6d9e');
  if (!changed.has('plates')) plate(ctx, 392, 132, '#c4503f');
  plate(ctx, 428, 132, '#3f7d4a');
  rect(ctx, 330, 208, 150, 8, '#7d5830');
  for (let i = 0; i < 3; i += 1) {
    const x = 352 + i * 34;
    roundRect(ctx, x - 11, 178, 22, 30, 4, ['#e8b04a', '#a8dadc', '#e883a8'][i]);
    rect(ctx, x - 12, 172, 24, 7, '#5d4230');
  }
  roundRect(ctx, 452, 184, 24, 24, 3, '#8b93a1');
  label(ctx, 'TEA', 464, 197, 9, '#f2e6cf');

  // Key hooks by the door.
  rect(ctx, 492, 84, 44, 12, '#7d5830');
  for (const x of [502, 514, 526]) circle(ctx, x, 90, 3, '#4a3a28');
  if (!changed.has('keys')) {
    circle(ctx, 514, 106, 7, 'rgba(0,0,0,0)');
    ctx.beginPath();
    ctx.arc(514, 106, 7, 0, Math.PI * 2);
    ctx.strokeStyle = '#8b93a1';
    ctx.lineWidth = 3;
    ctx.stroke();
    line(ctx, 510, 112, 506, 130, '#d8b25a', 4);
    line(ctx, 506, 124, 499, 124, '#d8b25a', 3);
    line(ctx, 518, 112, 522, 128, '#b5542f', 4);
    line(ctx, 522, 122, 529, 122, '#b5542f', 3);
  }
  // Door, right edge, with a round window.
  rect(ctx, 522, 140, 38, 204, '#5d6d5a');
  circle(ctx, 541, 186, 13, '#f0b183');
  ctx.beginPath();
  ctx.arc(541, 186, 13, 0, Math.PI * 2);
  ctx.strokeStyle = '#3f4d3c';
  ctx.lineWidth = 4;
  ctx.stroke();
  circle(ctx, 530, 268, 4.5, '#d8b25a');

  // Stove with the kettle, and the logbook shelf under it.
  rect(ctx, 404, 268, 104, 76, '#3a3a42');
  rect(ctx, 416, 282, 52, 40, '#23232a');
  glow(ctx, 442, 302, 30, 'rgba(255,140,60,0.55)');
  ellipse(ctx, 442, 304, 16, 10, '#e8833a');
  ellipse(ctx, 442, 306, 9, 6, '#ffd98a');
  ellipse(ctx, 478, 256, 20, 15, '#8b93a1');
  poly(ctx, [[460, 250], [446, 240], [458, 262]], '#767e8c');
  curve(ctx, [[464, 246], [478, 232], [492, 246]], '#4a4a52', 4);
  curve(ctx, [[444, 236], [438, 222], [444, 212]], 'rgba(255,250,240,0.75)', 2.6);
  roundRect(ctx, 452, 206, 40, 52, 3, changed.has('book') ? '#3f7d4a' : '#7a3a34');
  rect(ctx, 452, 206, 8, 52, 'rgba(0,0,0,0.25)');
  label(ctx, 'LOG', 476, 226, 12, '#f2e6cf');
  label(ctx, '2026', 476, 244, 10, '#f2e6cf');

  // Pendant lamp, a framed print of the pier, and pans on a rail fill the wall.
  line(ctx, 196, 0, 196, 34, '#4a3a28', 3);
  poly(ctx, [[172, 58], [220, 58], [206, 32], [186, 32]], '#33514a');
  glow(ctx, 196, 66, 46, 'rgba(255,205,130,0.4)');
  circle(ctx, 196, 62, 8, '#ffd98a');
  roundRect(ctx, 96, 244, 92, 62, 4, '#7d5830');
  rect(ctx, 104, 252, 76, 46, '#7a4a72');
  circle(ctx, 158, 268, 9, '#ffd9a0');
  poly(ctx, [[104, 298], [132, 278], [156, 292], [180, 282], [180, 298]], '#33506e');
  poly(ctx, [[118, 298], [124, 266], [132, 266], [136, 298]], '#e8ddcb');
  rect(ctx, 120, 280, 14, 7, '#c4503f');
  line(ctx, 318, 232, 438, 232, '#5d4230', 4);
  for (const [x, r] of [[338, 15], [374, 12], [406, 15]]) {
    line(ctx, x, 232, x, 244, '#4a3a28', 3);
    circle(ctx, x, 244 + r, r, '#6b7280');
    circle(ctx, x, 244 + r, r - 5, '#8b93a1');
  }

  // Breakfast table.
  rect(ctx, 70, 330, 300, 16, '#8a6238');
  line(ctx, 92, 346, 84, 404, '#6e4a2c', 8);
  line(ctx, 348, 346, 356, 404, '#6e4a2c', 8);
  rect(ctx, 70, 330, 300, 5, '#a87a48');
  // Egg bowl.
  ctx.beginPath();
  ctx.arc(150, 320, 42, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.fillStyle = '#3f6d9e';
  ctx.fill();
  ellipse(ctx, 150, 320, 42, 8, '#33587e');
  const eggSpots = changed.has('eggs') ? [[128, 312], [150, 304], [172, 312]] : [[122, 314], [141, 304], [160, 304], [178, 314]];
  for (const [x, y] of eggSpots) ellipse(ctx, x, y, 11, 13, '#f6ead2');
  // Mug, with or without its stripe.
  poly(ctx, [[250, 300], [286, 300], [281, 334], [255, 334]], '#d96f4a');
  if (!changed.has('mug')) rect(ctx, 252, 314, 32, 7, '#f2e6cf');
  curve(ctx, [[286, 308], [300, 316], [284, 328]], '#d96f4a', 6);
  curve(ctx, [[268, 292], [262, 278], [268, 268]], 'rgba(255,250,240,0.85)', 3);
  ellipse(ctx, 268, 336, 20, 4, 'rgba(90,55,25,0.35)');
  // Toast rack.
  ellipse(ctx, 372, 332, 34, 6, '#d8c9a8');
  const slices = changed.has('toast') ? [350, 374] : [344, 368, 392];
  for (const x of slices) {
    roundRect(ctx, x - 15, 292, 30, 38, 10, '#c98a4a');
    roundRect(ctx, x - 11, 297, 22, 28, 8, '#f0c98a');
  }
  // Jam jar and butter dish.
  roundRect(ctx, 208, 306, 24, 26, 4, '#a83a4a');
  rect(ctx, 207, 300, 26, 8, '#e8b04a');
  roundRect(ctx, 312, 318, 36, 12, 3, '#f6ead2');
  roundRect(ctx, 318, 308, 24, 12, 3, '#f7d774');

  // Rug with a stripe that wanders, and the cat asleep on it.
  poly(ctx, [[150, 420], [190, 376], [420, 376], [452, 420]], '#7a4a52');
  poly(ctx, [[168, 420], [202, 384], [408, 384], [434, 420]], '#8f5a62');
  const stripeY = changed.has('rug') ? 398 : 388;
  line(ctx, 196, stripeY, 416, stripeY, '#e8b04a', 5);
  line(ctx, 188, stripeY + 12, 426, stripeY + 12, '#a8dadc', 4);
  cat(ctx, 300, 404, '#4a4258', false);
  // Slippers by the stove.
  ellipse(ctx, 430, 398, 18, 8, '#b5542f', -0.15);
  ellipse(ctx, 466, 404, 18, 8, '#b5542f', 0.1);
  const rand = seeded(7);
  for (let i = 0; i < 18; i += 1) {
    circle(ctx, 60 + rand() * 440, 360 + rand() * 50, 1.6, 'rgba(255,240,210,0.35)');
  }
}
