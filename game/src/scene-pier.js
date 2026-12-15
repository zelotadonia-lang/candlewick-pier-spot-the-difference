// Level 1: Candlewick Pier at 6:40 in the evening, the last ferry loading.
// `changed` holds the ids of differences applied to this panel; the left
// panel is painted with an empty set, the right panel with every id.
import {
  bulbString, cat, circle, crate, curve, ellipse, glow, gull, label, lantern,
  line, poly, rect, roundRect, skyGradient, speckle, stars,
} from './paint.js';

export const pierLevel = {
  id: 'pier',
  name: 'The Last Ferry',
  place: 'Candlewick Pier, 6:40 pm',
  seconds: 95,
  paint: paintPier,
  differences: [
    { id: 'lamp', x: 84, y: 96, r: 30, label: 'the lighthouse lamp turned teal' },
    { id: 'gull', x: 458, y: 58, r: 27, label: 'a fourth gull joined the others' },
    { id: 'flag', x: 296, y: 156, r: 27, label: 'the stall flag changed colour' },
    { id: 'sail', x: 404, y: 196, r: 36, label: 'the sail lost its red stripe' },
    { id: 'lantern', x: 512, y: 246, r: 29, label: 'the end lantern went out' },
    { id: 'sign', x: 196, y: 322, r: 46, label: 'the ferry board now says 7:40' },
    { id: 'cat', x: 128, y: 356, r: 32, label: 'the crate cat wandered off' },
  ],
};

function paintPier(ctx, changed, t) {
  skyGradient(ctx, [[0, '#2c2a55'], [0.42, '#7a4a72'], [0.68, '#e08a5f'], [0.8, '#f4b183']]);
  stars(ctx, 41, 46, 130);
  circle(ctx, 486, 66, 21, '#f7e8c8');
  circle(ctx, 478, 60, 18, '#3a3560');
  glow(ctx, 300, 252, 120, 'rgba(255,170,90,0.35)');
  circle(ctx, 300, 254, 30, '#ffd9a0');

  // Distant headland and the lighthouse on its rock.
  poly(ctx, [[0, 252], [120, 218], [230, 244], [330, 252], [560, 238], [560, 272], [0, 272]], '#4a3a5e');
  poly(ctx, [[34, 268], [62, 214], [112, 214], [138, 268]], '#3b3350');
  poly(ctx, [[66, 216], [76, 118], [94, 118], [104, 216]], '#e8ddcb');
  poly(ctx, [[70, 186], [100, 186], [102, 204], [68, 204]], '#c4503f');
  poly(ctx, [[73, 148], [97, 148], [98, 164], [72, 164]], '#c4503f');
  rect(ctx, 70, 104, 30, 16, '#2c2a33');
  const lampColour = changed.has('lamp') ? '#57c8b4' : '#ffd98a';
  glow(ctx, 84, 96, 44, changed.has('lamp') ? 'rgba(87,200,180,0.4)' : 'rgba(255,205,110,0.5)');
  circle(ctx, 84, 96, 10, lampColour);
  poly(ctx, [[64, 88], [84, 72], [104, 88]], '#2c2a33');
  // Beam sweeping the water, same phase on both panels.
  const beam = 0.16 + Math.sin(t * 0.7) * 0.05;
  ctx.save();
  ctx.globalAlpha = 0.14;
  poly(ctx, [[90, 96], [330, 96 + Math.tan(beam) * 240 - 26], [330, 96 + Math.tan(beam) * 240 + 30]], '#ffe9b0');
  ctx.restore();

  // Sea with the sun's broken reflection.
  rect(ctx, 0, 268, 560, 74, '#33506e');
  rect(ctx, 0, 268, 560, 5, '#e8a06a');
  for (let i = 0; i < 26; i += 1) {
    const y = 278 + i * 2.6;
    const w = 14 + ((i * 37) % 40);
    const x = 300 - w / 2 + Math.sin(t * 1.6 + i) * 5;
    rect(ctx, x, y, w, 2, 'rgba(255,196,120,0.55)');
  }
  speckle(ctx, 97, 70, 276, 338, 'rgba(190,220,240,0.35)');

  // The ferry, moored right of centre.
  poly(ctx, [[348, 292], [492, 292], [472, 318], [366, 318]], '#274156');
  rect(ctx, 348, 284, 144, 9, '#c4503f');
  rect(ctx, 386, 256, 66, 28, '#e8ddcb');
  for (let i = 0; i < 4; i += 1) roundRect(ctx, 392 + i * 16, 262, 10, 12, 2, '#ffd98a');
  line(ctx, 404, 256, 404, 158, '#3a2e26', 4);
  poly(ctx, [[408, 162], [408, 252], [462, 252]], '#f2e6cf');
  if (!changed.has('sail')) poly(ctx, [[408, 196], [436, 196], [446, 214], [408, 214]], '#c4503f');
  poly(ctx, [[400, 166], [400, 250], [362, 250]], '#dcc7a4');
  label(ctx, 'CANDLEWICK', 420, 306, 11, '#e8ddcb');
  curve(ctx, [[348, 296], [320, 306], [300, 300]], 'rgba(240,230,210,0.7)', 2);

  // Gulls over the water.
  gull(ctx, 196, 84, 1, '#efe6d4');
  gull(ctx, 252, 62, 0.8, '#efe6d4');
  gull(ctx, 408, 96, 0.9, '#e4d8c2');
  if (changed.has('gull')) gull(ctx, 458, 58, 0.95, '#efe6d4');

  // Pier boards in the foreground.
  poly(ctx, [[0, 420], [0, 340], [560, 332], [560, 420]], '#5d4230');
  for (let i = 0; i < 9; i += 1) {
    const y = 344 + i * 9;
    line(ctx, 0, y, 560, y - 8, 'rgba(40,24,12,0.55)', 2);
  }
  for (let i = 0; i < 12; i += 1) line(ctx, 20 + i * 48, 338, 6 + i * 52, 420, 'rgba(40,24,12,0.35)', 2);
  speckle(ctx, 55, 40, 348, 416, 'rgba(255,214,160,0.18)');

  // Ticket stall with a striped awning and a flag.
  rect(ctx, 254, 218, 86, 116, '#6e4a34');
  rect(ctx, 264, 240, 66, 52, '#2e2a3a');
  roundRect(ctx, 271, 250, 22, 30, 2, '#ffd98a');
  roundRect(ctx, 301, 250, 22, 30, 2, '#f4b183');
  for (let i = 0; i < 6; i += 1) {
    poly(ctx, [[242 + i * 18, 218], [260 + i * 18, 218], [254 + i * 18, 192], [247 + i * 18, 192]],
      i % 2 ? '#e8ddcb' : '#c4503f');
  }
  line(ctx, 296, 192, 296, 148, '#3a2e26', 3);
  poly(ctx, [[296, 148], [328, 156], [296, 166]], changed.has('flag') ? '#7a5fc0' : '#e8833a');
  label(ctx, 'TICKETS', 297, 306, 12, '#f2e6cf');
  bulbString(ctx, 120, 196, 254, 206, 22, 7, ['#ffd98a', '#f4a261', '#a8dadc']);
  bulbString(ctx, 340, 206, 500, 192, 20, 7, ['#ffd98a', '#f4a261', '#a8dadc']);

  // Ferry board on two posts.
  line(ctx, 162, 344, 162, 378, '#3a2e26', 5);
  line(ctx, 230, 342, 230, 376, '#3a2e26', 5);
  roundRect(ctx, 138, 300, 116, 44, 5, '#274156');
  ctx.strokeStyle = '#e8ddcb';
  ctx.lineWidth = 2;
  ctx.strokeRect(144, 306, 104, 32);
  label(ctx, changed.has('sign') ? 'FERRY 7:40' : 'FERRY 6:40', 196, 323, 17, '#f7e8c8');

  // Crates, barrels, and the cat who supervises them.
  crate(ctx, 84, 366, 56, 40, '#8a6238');
  crate(ctx, 96, 332, 52, 36, '#9c7040');
  crate(ctx, 146, 372, 48, 34, '#7d5830');
  ellipse(ctx, 40, 392, 20, 26, '#6e4a34');
  line(ctx, 22, 380, 58, 380, '#3a2e26', 3);
  line(ctx, 22, 402, 58, 402, '#3a2e26', 3);
  if (!changed.has('cat')) cat(ctx, 122, 352, '#d98e4a');
  circle(ctx, 176, 360, 7, '#c4503f');
  circle(ctx, 190, 366, 6, '#e8833a');
  circle(ctx, 168, 370, 6, '#e8b04a');

  // Lamp posts along the pier edge.
  for (const x of [36, 512]) {
    line(ctx, x, 340, x, 258, '#2c2a33', 5);
    lantern(ctx, x, 246, !(x === 512 && changed.has('lantern')), 1.15);
  }
  lantern(ctx, 470, 352, true, 0.9);
  roundRect(ctx, 438, 378, 64, 30, 4, '#274156');
  label(ctx, 'ROPE', 470, 394, 12, '#e8ddcb');
}
