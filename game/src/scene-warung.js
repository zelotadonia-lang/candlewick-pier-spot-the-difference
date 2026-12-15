// Level 2: the pier-side coffee stall at closing time, rain on the window.
// `changed` holds the ids of differences applied to this panel.
import {
  cat, circle, curve, ellipse, glow, label, lantern, line, poly, rect,
  roundRect, seeded, speckle,
} from './paint.js';

export const warungLevel = {
  id: 'warung',
  name: 'Closing Time at the Kopi Stall',
  place: 'Warung Kopi Sinar, 9:15 pm, raining',
  seconds: 105,
  paint: paintWarung,
  differences: [
    { id: 'moon', x: 74, y: 96, r: 28, label: 'the moon slipped behind cloud' },
    { id: 'menu', x: 196, y: 104, r: 42, label: 'kopi went up by a thousand' },
    { id: 'lamp', x: 356, y: 66, r: 29, label: 'the middle lamp went out' },
    { id: 'clock', x: 478, y: 128, r: 32, label: 'the clock jumped to ten' },
    { id: 'jar', x: 318, y: 156, r: 28, label: 'a coffee jar left the shelf' },
    { id: 'cup', x: 150, y: 292, r: 29, label: 'the counter cup turned blue' },
    { id: 'flower', x: 512, y: 286, r: 29, label: 'the hibiscus bloomed white' },
    { id: 'bag', x: 428, y: 356, r: 32, label: 'the tote bag left the stool' },
  ],
};

function jar(ctx, x, y, fill, lid) {
  roundRect(ctx, x - 13, y - 20, 26, 40, 5, 'rgba(226,236,238,0.85)');
  roundRect(ctx, x - 10, y - 6, 20, 23, 4, fill);
  rect(ctx, x - 14, y - 26, 28, 8, lid);
}

function cup(ctx, x, y, colour) {
  poly(ctx, [[x - 14, y - 10], [x + 14, y - 10], [x + 10, y + 12], [x - 10, y + 12]], colour);
  curve(ctx, [[x + 14, y - 6], [x + 24, y - 2], [x + 13, y + 6]], colour, 4);
  ellipse(ctx, x, y + 16, 18, 4, 'rgba(60,40,25,0.35)');
  curve(ctx, [[x - 5, y - 18], [x - 9, y - 28], [x - 4, y - 36]], 'rgba(255,250,240,0.75)', 2.4);
  curve(ctx, [[x + 6, y - 18], [x + 2, y - 28], [x + 7, y - 36]], 'rgba(255,250,240,0.6)', 2.4);
}

function paintWarung(ctx, changed, t) {
  rect(ctx, 0, 0, 560, 420, '#e6cba3');
  rect(ctx, 0, 0, 560, 54, '#c9a877');
  speckle(ctx, 71, 90, 60, 330, 'rgba(150,105,60,0.16)');
  // Floor tiles.
  rect(ctx, 0, 348, 560, 72, '#8a5f43');
  for (let i = 0; i < 8; i += 1) line(ctx, i * 76, 348, i * 76 - 24, 420, 'rgba(60,35,18,0.5)', 2);
  line(ctx, 0, 382, 560, 382, 'rgba(60,35,18,0.5)', 2);

  // Rainy window, left, with the harbour beyond.
  roundRect(ctx, 26, 44, 108, 150, 6, '#33465e');
  circle(ctx, 74, 96, 17, changed.has('moon') ? '#5a6a80' : '#f7e8c8');
  if (changed.has('moon')) {
    ellipse(ctx, 66, 92, 30, 13, '#43536a');
    ellipse(ctx, 88, 100, 26, 11, '#3b4a5f');
  }
  poly(ctx, [[26, 168], [70, 146], [110, 162], [134, 152], [134, 194], [26, 194]], '#26364a');
  const rain = seeded(19);
  for (let i = 0; i < 34; i += 1) {
    const x = 30 + rain() * 100;
    const y = 48 + ((rain() * 140 + t * 46) % 142);
    line(ctx, x, y, x - 3, y + 9, 'rgba(200,225,245,0.55)', 1.4);
  }
  ctx.strokeStyle = '#6e4a2c';
  ctx.lineWidth = 6;
  ctx.strokeRect(26, 44, 108, 150);
  line(ctx, 80, 44, 80, 194, '#6e4a2c', 4);
  line(ctx, 26, 119, 134, 119, '#6e4a2c', 4);
  roundRect(ctx, 18, 194, 124, 10, 3, '#7d5830');
  // Plant on the sill.
  poly(ctx, [[52, 194], [74, 194], [69, 172], [57, 172]], '#b5542f');
  for (const [dx, dy] of [[-12, -16], [0, -24], [12, -15], [-6, -8], [8, -7]]) {
    ellipse(ctx, 63 + dx, 172 + dy, 9, 5, '#4a7c4f', dx * 0.06);
  }

  // Menu board.
  roundRect(ctx, 152, 56, 96, 104, 5, '#2e3a34');
  ctx.strokeStyle = '#7d5830';
  ctx.lineWidth = 4;
  ctx.strokeRect(152, 56, 96, 104);
  label(ctx, 'MENU', 200, 74, 15, '#f2e6cf');
  line(ctx, 166, 86, 234, 86, 'rgba(242,230,207,0.5)', 1.6);
  label(ctx, changed.has('menu') ? 'KOPI 9' : 'KOPI 8', 200, 104, 16, '#ffd98a');
  label(ctx, 'TEH 5', 200, 126, 14, '#e8ddcb');
  label(ctx, 'ROTI 7', 200, 146, 14, '#e8ddcb');

  // Shelves of jars and glasses.
  for (const shelfY of [182, 238]) {
    rect(ctx, 268, shelfY, 196, 8, '#7d5830');
    line(ctx, 282, shelfY + 8, 282, shelfY + 22, '#5d4230', 4);
    line(ctx, 450, shelfY + 8, 450, shelfY + 22, '#5d4230', 4);
  }
  jar(ctx, 292, 158, '#6b4226', '#b5542f');
  if (!changed.has('jar')) jar(ctx, 330, 158, '#8a5a2e', '#3f6d5a');
  jar(ctx, 368, 158, '#c98a3a', '#7a4a72');
  jar(ctx, 406, 158, '#5d3a22', '#c4503f');
  for (let i = 0; i < 4; i += 1) {
    const x = 288 + i * 34;
    poly(ctx, [[x - 9, 206], [x + 9, 206], [x + 7, 236], [x - 7, 236]], 'rgba(226,236,238,0.8)');
    rect(ctx, x - 7, 220, 14, 14, i % 2 ? '#a86a32' : '#7a4a20');
  }
  roundRect(ctx, 428, 200, 30, 36, 4, '#3f6d5a');
  label(ctx, 'GULA', 443, 219, 10, '#f2e6cf');

  // Hanging lamps.
  for (const [x, id] of [[196, 'a'], [356, 'lamp'], [492, 'b']]) {
    line(ctx, x, 0, x, 44, '#4a3a28', 3);
    poly(ctx, [[x - 24, 66], [x + 24, 66], [x + 10, 42], [x - 10, 42]], '#33514a');
    lantern(ctx, x, 74, !(id === 'lamp' && changed.has('lamp')), 0.85);
  }

  // Wall clock.
  circle(ctx, 478, 128, 27, '#f2e6cf');
  ctx.beginPath();
  ctx.arc(478, 128, 27, 0, Math.PI * 2);
  ctx.strokeStyle = '#5d4230';
  ctx.lineWidth = 5;
  ctx.stroke();
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 478 + Math.sin(a) * 20, 128 - Math.cos(a) * 20, 1.8, '#5d4230');
  }
  const hourAngle = ((changed.has('clock') ? 10 : 9) / 12) * Math.PI * 2;
  line(ctx, 478, 128, 478 + Math.sin(hourAngle) * 13, 128 - Math.cos(hourAngle) * 13, '#2c2a33', 4);
  line(ctx, 478, 128, 478 + Math.sin(0.25 * Math.PI * 2) * 19, 128 - Math.cos(0.25 * Math.PI * 2) * 19, '#2c2a33', 3);
  circle(ctx, 478, 128, 3, '#b5542f');

  // Counter with kettle, cups, cake dome.
  rect(ctx, 60, 310, 356, 44, '#7d5830');
  rect(ctx, 52, 300, 372, 14, '#9c7040');
  for (let i = 0; i < 6; i += 1) rect(ctx, 78 + i * 58, 318, 40, 28, 'rgba(60,35,18,0.35)');
  cup(ctx, 150, 292, changed.has('cup') ? '#3f6d9e' : '#c4503f');
  cup(ctx, 216, 294, '#e8ddcb');
  // Kettle on a small stove.
  rect(ctx, 282, 292, 52, 10, '#3a3a42');
  ellipse(ctx, 308, 276, 24, 18, '#8b93a1');
  poly(ctx, [[286, 270], [268, 258], [284, 282]], '#767e8c');
  curve(ctx, [[292, 262], [308, 246], [324, 262]], '#4a4a52', 4);
  curve(ctx, [[266, 254], [260, 240], [266, 230]], 'rgba(255,250,240,0.7)', 2.6);
  // Cake dome.
  ellipse(ctx, 380, 298, 34, 6, '#d8c9a8');
  ctx.beginPath();
  ctx.arc(380, 298, 30, Math.PI, 0);
  ctx.fillStyle = 'rgba(226,236,238,0.55)';
  ctx.fill();
  circle(ctx, 380, 264, 5, '#8b93a1');
  for (const dx of [-16, 0, 16]) roundRect(ctx, 380 + dx - 9, 282, 18, 14, 3, '#d98e4a');
  glow(ctx, 356, 80, 90, 'rgba(255,196,96,0.18)');

  // Stools, tote bag, sleeping cat, hibiscus by the door.
  for (const x of [120, 250, 428]) {
    ellipse(ctx, x, 366, 30, 9, '#9c7040');
    line(ctx, x - 20, 372, x - 26, 408, '#5d4230', 5);
    line(ctx, x + 20, 372, x + 26, 408, '#5d4230', 5);
  }
  if (!changed.has('bag')) {
    roundRect(ctx, 408, 322, 42, 38, 5, '#3f6d5a');
    curve(ctx, [[416, 322], [429, 304], [442, 322]], '#2e5244', 4);
    circle(ctx, 429, 342, 9, '#f2e6cf');
    label(ctx, 'KOPI', 429, 342, 8, '#3f6d5a');
  }
  cat(ctx, 318, 392, '#8b93a1');
  poly(ctx, [[492, 348], [532, 348], [524, 306], [500, 306]], '#b5542f');
  line(ctx, 512, 306, 512, 262, '#4a7c4f', 4);
  for (const [dx, dy] of [[-20, -30], [18, -36], [-8, -48], [12, -14], [-24, -8]]) {
    ellipse(ctx, 512 + dx, 300 + dy, 13, 7, '#4a7c4f', dx * 0.05);
  }
  const bloom = changed.has('flower') ? '#f6f1e3' : '#e2543e';
  for (const [dx, dy] of [[-16, -44], [16, -52], [2, -30]]) {
    for (let p = 0; p < 5; p += 1) {
      const a = (p / 5) * Math.PI * 2;
      circle(ctx, 512 + dx + Math.cos(a) * 7, 300 + dy + Math.sin(a) * 7, 6, bloom);
    }
    circle(ctx, 512 + dx, 300 + dy, 3.4, '#f4b183');
  }
  // Door frame right edge.
  rect(ctx, 540, 120, 20, 300, '#6e4a2c');
  circle(ctx, 546, 268, 4, '#d8b25a');
}
