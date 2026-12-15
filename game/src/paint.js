// Small canvas drawing helpers shared by every scene painter.
// Panel coordinates are always 560 x 420, origin at the panel's top-left corner.

export const PANEL_W = 560;
export const PANEL_H = 420;

export function seeded(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

export function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, fill, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function curve(ctx, points, stroke, width = 2) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length - 1; i += 1) {
    const mx = (points[i][0] + points[i + 1][0]) / 2;
    const my = (points[i][1] + points[i + 1][1]) / 2;
    ctx.quadraticCurveTo(points[i][0], points[i][1], mx, my);
  }
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function label(ctx, text, x, y, size, fill, align = 'center', weight = 700) {
  ctx.fillStyle = fill;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

export function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

export function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

export function lantern(ctx, x, y, lit, scale = 1) {
  if (lit) glow(ctx, x, y, 34 * scale, 'rgba(255,196,96,0.55)');
  roundRect(ctx, x - 9 * scale, y - 13 * scale, 18 * scale, 26 * scale, 6 * scale, lit ? '#ffd98a' : '#5a6274');
  rect(ctx, x - 11 * scale, y - 16 * scale, 22 * scale, 5 * scale, '#2c2a33');
  rect(ctx, x - 11 * scale, y + 11 * scale, 22 * scale, 5 * scale, '#2c2a33');
  line(ctx, x, y - 13 * scale, x, y + 13 * scale, 'rgba(90,50,20,0.45)', 1.4 * scale);
  if (lit) circle(ctx, x, y, 4.5 * scale, '#fff3c4');
}

export function gull(ctx, x, y, scale, color) {
  curve(ctx, [[x - 13 * scale, y], [x - 6 * scale, y - 7 * scale], [x, y - 1 * scale]], color, 2.4 * scale);
  curve(ctx, [[x, y - 1 * scale], [x + 6 * scale, y - 7 * scale], [x + 13 * scale, y]], color, 2.4 * scale);
}

export function cat(ctx, x, y, body, stripes = true) {
  ellipse(ctx, x, y, 20, 13, body);
  circle(ctx, x + 16, y - 10, 10, body);
  poly(ctx, [[x + 8, y - 17], [x + 11, y - 26], [x + 15, y - 18]], body);
  poly(ctx, [[x + 17, y - 18], [x + 22, y - 26], [x + 24, y - 16]], body);
  curve(ctx, [[x - 18, y + 2], [x - 30, y - 6], [x - 28, y - 20]], body, 6);
  if (stripes) {
    line(ctx, x - 6, y - 11, x - 4, y - 2, 'rgba(40,30,25,0.55)', 3);
    line(ctx, x + 3, y - 12, x + 5, y - 3, 'rgba(40,30,25,0.55)', 3);
  }
  circle(ctx, x + 19, y - 11, 1.8, '#26222b');
  line(ctx, x + 23, y - 6, x + 30, y - 7, 'rgba(255,255,255,0.7)', 1);
  line(ctx, x + 23, y - 4, x + 30, y - 2, 'rgba(255,255,255,0.7)', 1);
}

export function crate(ctx, x, y, w, h, wood) {
  roundRect(ctx, x, y, w, h, 3, wood);
  line(ctx, x + 3, y + h / 2, x + w - 3, y + h / 2, 'rgba(60,35,15,0.5)', 2);
  line(ctx, x + 3, y + 3, x + w - 3, y + h - 3, 'rgba(60,35,15,0.35)', 2);
  line(ctx, x + w - 3, y + 3, x + 3, y + h - 3, 'rgba(60,35,15,0.35)', 2);
  ctx.strokeStyle = 'rgba(60,35,15,0.65)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
}

export function bulbString(ctx, x1, y1, x2, y2, sag, count, colors, offIndex = -1) {
  const points = [];
  for (let i = 0; i <= 24; i += 1) {
    const t = i / 24;
    points.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag]);
  }
  curve(ctx, points, 'rgba(20,18,28,0.8)', 1.6);
  for (let i = 0; i < count; i += 1) {
    const t = (i + 0.5) / count;
    const x = x1 + (x2 - x1) * t;
    const y = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
    line(ctx, x, y, x, y + 6, 'rgba(20,18,28,0.8)', 1.4);
    const color = i === offIndex ? '#4c5264' : colors[i % colors.length];
    if (i !== offIndex) glow(ctx, x, y + 11, 15, 'rgba(255,205,110,0.35)');
    circle(ctx, x, y + 11, 4.6, color);
  }
}

export function stars(ctx, seed, count, maxY, color = 'rgba(255,244,214,0.9)') {
  const rand = seeded(seed);
  for (let i = 0; i < count; i += 1) {
    const x = rand() * PANEL_W;
    const y = rand() * maxY;
    const r = 0.8 + rand() * 1.5;
    circle(ctx, x, y, r, color);
  }
}

export function speckle(ctx, seed, count, y0, y1, color) {
  const rand = seeded(seed);
  for (let i = 0; i < count; i += 1) {
    const x = rand() * PANEL_W;
    const y = y0 + rand() * (y1 - y0);
    rect(ctx, x, y, 2 + rand() * 5, 1.4, color);
  }
}
