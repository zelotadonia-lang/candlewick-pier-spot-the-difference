// Last Ferry at Candlewick Pier: game state, input, timer, and rendering.
// The two pictures are painted by the same scene function; the right panel
// gets every difference id, the left panel gets none.
import { LEVELS, TOTAL_DIFFERENCES } from './levels.js';
import { PANEL_H, PANEL_W } from './paint.js';
import {
  FOUND_BONUS_SECONDS, HINTS_PER_RUN, HINT_COST, WRONG_CLICK_SECONDS,
  formatTime, hitDifference, pointsForFind, quadrantName, quadrantOf, timeBonus,
} from './rules.js';
import {
  isMuted, setMuted, soundClear, soundFound, soundHint, soundOver, soundTick,
  soundWrong,
} from './audio.js';

const VIEW_W = 1160;
const VIEW_H = 436;
const PANEL_X = [8, 592];
const PANEL_Y = 8;

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const els = {
  place: document.getElementById('place-line'),
  left: document.getElementById('left-count'),
  time: document.getElementById('time-count'),
  score: document.getElementById('score-count'),
  streak: document.getElementById('streak-count'),
  timeFill: document.getElementById('timebar-fill'),
  message: document.getElementById('message'),
  overlay: document.getElementById('overlay'),
  overlayTitle: document.getElementById('overlay-title'),
  overlayText: document.getElementById('overlay-text'),
  overlayActions: document.getElementById('overlay-actions'),
  levelPicker: document.getElementById('level-picker'),
  hintButton: document.getElementById('hint-button'),
  hintCount: document.getElementById('hint-count'),
  pauseButton: document.getElementById('pause-button'),
  restartButton: document.getElementById('restart-button'),
  muteButton: document.getElementById('mute-button'),
};

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const state = {
  screen: 'title', // title | playing | paused | clear | over | victory
  levelIndex: 0,
  found: new Map(), // difference id -> { order, at }
  score: 0,
  streak: 0,
  bestStreak: 0,
  hints: HINTS_PER_RUN,
  timeLeft: LEVELS[0].seconds,
  clicks: 0,
  wrong: 0,
  elapsed: 0,
  hintQuad: null,
  hintUntil: 0,
  wrongMarks: [],
  particles: [],
  shakeUntil: 0,
  cursor: { panel: 1, x: 280, y: 210, visible: false },
  hover: null,
  lastTickSecond: -1,
  startedAt: 0,
};

function level() {
  return LEVELS[state.levelIndex];
}

function remaining() {
  return level().differences.length - state.found.size;
}

function say(text) {
  els.message.textContent = text;
}

function syncHud() {
  els.place.textContent = `${level().place} · scene ${state.levelIndex + 1} of ${LEVELS.length}: ${level().name}`;
  els.left.textContent = String(remaining());
  els.time.textContent = formatTime(state.timeLeft);
  els.score.textContent = String(state.score);
  els.streak.textContent = state.streak > 1 ? `${state.streak} in a row` : String(state.streak);
  els.hintCount.textContent = `(${state.hints})`;
  els.hintButton.disabled = state.screen !== 'playing' || state.hints === 0;
  els.pauseButton.textContent = state.screen === 'paused' ? 'Resume' : 'Pause';
  const fraction = Math.max(0, Math.min(1, state.timeLeft / level().seconds));
  els.timeFill.style.width = `${fraction * 100}%`;
  els.timeFill.classList.toggle('low', state.timeLeft <= 15 && state.screen === 'playing');
}

function showOverlay(title, text, actions, showLevels = false) {
  els.overlayTitle.textContent = title;
  els.overlayText.textContent = text;
  els.overlayActions.replaceChildren();
  for (const action of actions) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = action.label;
    if (action.primary) button.className = 'primary';
    button.addEventListener('click', action.run);
    els.overlayActions.append(button);
  }
  els.levelPicker.replaceChildren();
  if (showLevels) {
    LEVELS.forEach((entry, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = `${index + 1}. ${entry.name} (${entry.differences.length})`;
      if (index === state.levelIndex) button.className = 'current';
      button.addEventListener('click', () => startRun(index));
      els.levelPicker.append(button);
    });
  }
  els.overlay.classList.add('shown');
  const first = els.overlayActions.querySelector('button');
  if (first && !shot) first.focus();
}

function hideOverlay() {
  els.overlay.classList.remove('shown');
}

function showTitle() {
  state.screen = 'title';
  showOverlay(
    'Last Ferry at Candlewick Pier',
    'One evening, four pictures, ' + TOTAL_DIFFERENCES + ' things quietly changed.\n'
      + 'Click a difference on either picture. A wrong click costs '
      + WRONG_CLICK_SECONDS + ' seconds. A hint marks one quarter of the scene.\n'
      + 'Find them all before the ferry leaves.',
    [{ label: 'Start at the pier', primary: true, run: () => startRun(0) }],
    true,
  );
  say('Click a difference on either picture.');
  syncHud();
}

function startRun(levelIndex) {
  state.score = 0;
  state.streak = 0;
  state.bestStreak = 0;
  state.hints = HINTS_PER_RUN;
  state.clicks = 0;
  state.wrong = 0;
  state.elapsed = 0;
  startLevel(levelIndex);
}

function startLevel(levelIndex) {
  state.levelIndex = levelIndex;
  state.found = new Map();
  state.timeLeft = level().seconds;
  state.hintQuad = null;
  state.wrongMarks = [];
  state.particles = [];
  state.cursor = { panel: 1, x: 280, y: 210, visible: false };
  state.screen = 'playing';
  state.lastTickSecond = -1;
  hideOverlay();
  say(`${level().name}: ${level().differences.length} differences hiding in ${level().place}.`);
  syncHud();
}

function burst(panel, x, y) {
  if (reducedMotion) return;
  for (let i = 0; i < 16; i += 1) {
    const angle = (i / 16) * Math.PI * 2;
    const speed = 34 + (i % 5) * 13;
    state.particles.push({
      panel, x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 22,
      life: 0.65,
      colour: ['#ffd98a', '#57c8b4', '#f4ead2'][i % 3],
    });
  }
}

function guess(panel, x, y) {
  if (state.screen !== 'playing') return;
  state.clicks += 1;
  const diff = hitDifference(level(), x, y, new Set(state.found.keys()));
  if (diff) {
    const points = pointsForFind(state.streak);
    state.found.set(diff.id, { order: state.found.size + 1, at: performance.now() });
    state.score += points;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.timeLeft = Math.min(level().seconds, state.timeLeft + FOUND_BONUS_SECONDS);
    state.hintQuad = null;
    burst(0, diff.x, diff.y);
    burst(1, diff.x, diff.y);
    soundFound(state.streak);
    if (remaining() === 0) {
      levelCleared();
    } else {
      say(`Found: ${diff.label}. +${points}. ${remaining()} still to find.`);
    }
  } else {
    state.wrong += 1;
    state.streak = 0;
    state.timeLeft -= WRONG_CLICK_SECONDS;
    state.wrongMarks.push({ panel, x, y, at: performance.now() });
    state.shakeUntil = performance.now() + (reducedMotion ? 0 : 220);
    soundWrong();
    say(`Nothing changed there. −${WRONG_CLICK_SECONDS} seconds. ${remaining()} still to find.`);
    if (state.timeLeft <= 0) timeOut();
  }
  syncHud();
}

function levelCleared() {
  const bonus = timeBonus(state.timeLeft);
  state.score += bonus;
  soundClear();
  const last = state.levelIndex === LEVELS.length - 1;
  if (last) {
    state.screen = 'victory';
    const accuracy = state.clicks ? Math.round(((state.clicks - state.wrong) / state.clicks) * 100) : 100;
    const best = Number(localStorage.getItem('candlewick-best') || 0);
    if (state.score > best) localStorage.setItem('candlewick-best', String(state.score));
    showOverlay(
      'The ferry leaves on time',
      `All ${TOTAL_DIFFERENCES} differences found across the evening.\n`
        + `Score ${state.score} · accuracy ${accuracy}% · best streak ${state.bestStreak} · `
        + `hints left ${state.hints}${best && state.score <= best ? ` · best score ${best}` : ' · a new best score'}`,
      [
        { label: 'Play the evening again', primary: true, run: () => startRun(0) },
        { label: 'Back to the title', run: showTitle },
      ],
      true,
    );
    say('Every difference found. The keeper can lock up.');
  } else {
    state.screen = 'clear';
    showOverlay(
      `${level().name} — clear`,
      `Every difference found, with ${formatTime(state.timeLeft)} to spare (+${bonus}).\n`
        + `Next: ${LEVELS[state.levelIndex + 1].name}, ${LEVELS[state.levelIndex + 1].place}.`,
      [{ label: 'Next scene', primary: true, run: () => startLevel(state.levelIndex + 1) }],
    );
    say(`Scene clear. Score ${state.score}.`);
  }
  syncHud();
}

function timeOut() {
  state.timeLeft = 0;
  state.screen = 'over';
  soundOver();
  const missed = level().differences.filter((diff) => !state.found.has(diff.id));
  showOverlay(
    'The ferry has gone',
    `${missed.length} difference${missed.length === 1 ? '' : 's'} still hiding in ${level().name}. `
      + 'The dashed rings show where they were.\n'
      + missed.map((diff) => `· ${diff.label}`).join('\n'),
    [
      { label: 'Try this scene again', primary: true, run: () => startLevel(state.levelIndex) },
      { label: 'Start the evening over', run: () => startRun(0) },
    ],
  );
  say('Time up. The dashed rings mark what was missed.');
  syncHud();
}

function useHint() {
  if (state.screen !== 'playing' || state.hints === 0) return;
  const unfound = level().differences.filter((diff) => !state.found.has(diff.id));
  if (!unfound.length) return;
  const pick = unfound[Math.floor(Math.random() * unfound.length)];
  state.hints -= 1;
  state.score = Math.max(0, state.score - HINT_COST);
  state.hintQuad = quadrantOf(pick.x, pick.y);
  state.hintUntil = performance.now() + 3200;
  soundHint();
  say(`Hint: one difference is in the ${quadrantName(state.hintQuad)} quarter. −${HINT_COST} points.`);
  syncHud();
}

function togglePause() {
  if (state.screen === 'playing') {
    state.screen = 'paused';
    showOverlay('Paused', 'The ferry waits. The clock is stopped.', [
      { label: 'Resume', primary: true, run: togglePause },
      { label: 'Restart scene', run: () => startLevel(state.levelIndex) },
    ]);
  } else if (state.screen === 'paused') {
    state.screen = 'playing';
    hideOverlay();
  }
  syncHud();
}

function panelPoint(event) {
  const box = canvas.getBoundingClientRect();
  const x = ((event.clientX - box.left) / box.width) * VIEW_W;
  const y = ((event.clientY - box.top) / box.height) * VIEW_H;
  for (let panel = 0; panel < 2; panel += 1) {
    const px = x - PANEL_X[panel];
    const py = y - PANEL_Y;
    if (px >= 0 && px <= PANEL_W && py >= 0 && py <= PANEL_H) {
      return { panel, x: px, y: py };
    }
  }
  return null;
}

canvas.addEventListener('pointerdown', (event) => {
  const point = panelPoint(event);
  if (point) guess(point.panel, point.x, point.y);
});

canvas.addEventListener('pointermove', (event) => {
  state.hover = panelPoint(event);
});

canvas.addEventListener('pointerleave', () => {
  state.hover = null;
});

els.hintButton.addEventListener('click', useHint);
els.pauseButton.addEventListener('click', togglePause);
els.restartButton.addEventListener('click', () => {
  if (state.screen !== 'title') startLevel(state.levelIndex);
});
els.muteButton.addEventListener('click', () => {
  setMuted(!isMuted());
  els.muteButton.textContent = isMuted() ? 'Sound off' : 'Sound on';
  els.muteButton.setAttribute('aria-pressed', String(isMuted()));
});

document.addEventListener('keydown', (event) => {
  const key = event.key;
  if (key === 'h' || key === 'H') return useHint();
  if (key === 'p' || key === 'P' || key === 'Escape') return togglePause();
  if (key === 'm' || key === 'M') return els.muteButton.click();
  if (key === 'r' || key === 'R') {
    if (state.screen !== 'title') startLevel(state.levelIndex);
    return undefined;
  }
  if (state.screen !== 'playing') return undefined;
  const step = event.shiftKey ? 4 : 18;
  const cursor = state.cursor;
  if (key.startsWith('Arrow')) {
    event.preventDefault();
    cursor.visible = true;
    if (key === 'ArrowLeft') cursor.x = Math.max(8, cursor.x - step);
    if (key === 'ArrowRight') cursor.x = Math.min(PANEL_W - 8, cursor.x + step);
    if (key === 'ArrowUp') cursor.y = Math.max(8, cursor.y - step);
    if (key === 'ArrowDown') cursor.y = Math.min(PANEL_H - 8, cursor.y + step);
  } else if (key === 'Tab') {
    event.preventDefault();
    cursor.visible = true;
    cursor.panel = 1 - cursor.panel;
    say(`Ring on the ${cursor.panel === 0 ? 'left' : 'right'} picture.`);
  } else if (key === 'Enter' || key === ' ') {
    if (cursor.visible) {
      event.preventDefault();
      guess(cursor.panel, cursor.x, cursor.y);
    }
  }
  return undefined;
});

// ---- Rendering ----

function drawPanel(panel, t, now) {
  const x0 = PANEL_X[panel];
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x0, PANEL_Y, PANEL_W, PANEL_H, 14);
  ctx.clip();
  ctx.translate(x0, PANEL_Y);
  const changed = panel === 1
    ? new Set(level().differences.map((diff) => diff.id))
    : new Set();
  level().paint(ctx, changed, t);

  if (state.hintQuad && now < state.hintUntil && state.screen === 'playing') {
    const pulse = 0.55 + Math.sin(now / 160) * 0.3;
    ctx.save();
    ctx.strokeStyle = `rgba(87,200,180,${pulse})`;
    ctx.lineWidth = 4;
    ctx.setLineDash([14, 9]);
    ctx.strokeRect(state.hintQuad.col * 280 + 7, state.hintQuad.row * 210 + 7, 266, 196);
    ctx.restore();
  }

  // Found markers: a gold ring and its number on both pictures.
  for (const diff of level().differences) {
    const found = state.found.get(diff.id);
    if (found) {
      const age = Math.min(1, (now - found.at) / 320);
      const pop = 1 + (1 - age) * 0.55;
      ctx.beginPath();
      ctx.arc(diff.x, diff.y, diff.r * 0.92 * pop, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffd98a';
      ctx.lineWidth = 4.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(diff.x, diff.y, diff.r * 0.92 * pop + 4, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(32,24,16,0.65)';
      ctx.lineWidth = 2;
      ctx.stroke();
      const badgeX = diff.x + diff.r * 0.72;
      const badgeY = diff.y - diff.r * 0.72;
      ctx.beginPath();
      ctx.arc(badgeX, badgeY, 12, 0, Math.PI * 2);
      ctx.fillStyle = '#b5542f';
      ctx.fill();
      ctx.strokeStyle = '#f4ead2';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#fff6e8';
      ctx.font = '800 13px "Avenir Next", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(found.order), badgeX, badgeY + 0.5);
    } else if (state.screen === 'over') {
      ctx.save();
      ctx.beginPath();
      ctx.arc(diff.x, diff.y, diff.r * 0.92, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(87,200,180,0.95)';
      ctx.lineWidth = 3.5;
      ctx.setLineDash([8, 7]);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Wrong-click crosses fade out.
  for (const mark of state.wrongMarks) {
    if (mark.panel !== panel) continue;
    const age = (now - mark.at) / 900;
    if (age >= 1) continue;
    ctx.save();
    ctx.globalAlpha = 1 - age;
    ctx.strokeStyle = '#e2543e';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const s = 13;
    ctx.beginPath();
    ctx.moveTo(mark.x - s, mark.y - s);
    ctx.lineTo(mark.x + s, mark.y + s);
    ctx.moveTo(mark.x + s, mark.y - s);
    ctx.lineTo(mark.x - s, mark.y + s);
    ctx.stroke();
    ctx.restore();
  }

  for (const particle of state.particles) {
    if (particle.panel !== panel) continue;
    ctx.save();
    ctx.globalAlpha = Math.max(0, particle.life / 0.65);
    ctx.fillStyle = particle.colour;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Mirrored hover ring, and the keyboard ring.
  if (state.hover && state.screen === 'playing') {
    ctx.beginPath();
    ctx.arc(state.hover.x, state.hover.y, 17, 0, Math.PI * 2);
    ctx.strokeStyle = state.hover.panel === panel
      ? 'rgba(244,234,210,0.95)'
      : 'rgba(244,234,210,0.4)';
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }
  if (state.cursor.visible && state.cursor.panel === panel && state.screen === 'playing') {
    const { x, y } = state.cursor;
    ctx.beginPath();
    ctx.arc(x, y, 19, 0, Math.PI * 2);
    ctx.strokeStyle = '#57c8b4';
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 27, y);
    ctx.lineTo(x - 11, y);
    ctx.moveTo(x + 11, y);
    ctx.lineTo(x + 27, y);
    ctx.moveTo(x, y - 27);
    ctx.lineTo(x, y - 11);
    ctx.moveTo(x, y + 11);
    ctx.lineTo(x, y + 27);
    ctx.stroke();
  }
  ctx.restore();

  // Frame and picture label.
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x0, PANEL_Y, PANEL_W, PANEL_H, 14);
  ctx.strokeStyle = '#4a5878';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(x0 + 12, PANEL_Y + PANEL_H - 34, 104, 24, 8);
  ctx.fillStyle = 'rgba(16,22,35,0.78)';
  ctx.fill();
  ctx.fillStyle = '#f4ead2';
  ctx.font = '700 13px "Avenir Next", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(panel === 0 ? 'PICTURE A' : 'PICTURE B', x0 + 64, PANEL_Y + PANEL_H - 21);
  ctx.restore();
}

let lastFrame = performance.now();
let clock = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!shot) clock += dt;

  if (state.screen === 'playing' && !shot) {
    state.timeLeft -= dt;
    state.elapsed += dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole <= 10 && whole > 0 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      soundTick();
    }
    if (state.timeLeft <= 0) timeOut();
    syncHud();
  }

  state.particles = state.particles.filter((particle) => {
    particle.life -= dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 130 * dt;
    return particle.life > 0;
  });
  state.wrongMarks = state.wrongMarks.filter((mark) => now - mark.at < 950);

  ctx.setTransform(canvas.width / VIEW_W, 0, 0, canvas.height / VIEW_H, 0, 0);
  ctx.fillStyle = '#141b2c';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  if (now < state.shakeUntil) {
    ctx.translate((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 5);
  }
  const t = shot ? 2.4 : clock;
  drawPanel(0, t, now);
  drawPanel(1, t, now);
  requestAnimationFrame(frame);
}

// ---- Screenshot staging: ?shot=cover|title|pier|kitchen plays the real
// rules into a fixed mid-game moment, so each frame is the game itself. ----
function stageShot(name) {
  const scenes = {
    cover: {
      levelIndex: 2, foundIds: ['sign', 'awning', 'oranges', 'lantern'],
      timeLeft: 72, score: 1450, streak: 4, hints: 2,
      hintQuad: { col: 1, row: 1 },
      message: 'Four found. Hint: one more is in the lower right quarter. 5 still to find.',
      cursor: { panel: 1, x: 280, y: 210, visible: false },
    },
    pier: {
      levelIndex: 0, foundIds: ['lamp', 'sign'],
      timeLeft: 58, score: 475, streak: 2, hints: 3,
      message: 'Found: the ferry board now says 7:40. +125. 5 still to find.',
      cursor: { panel: 0, x: 404, y: 196, visible: true },
    },
    warung: {
      levelIndex: 1, foundIds: ['menu', 'cup', 'flower'],
      timeLeft: 64, score: 820, streak: 3, hints: 2,
      message: 'Three found at the kopi stall. 5 still to find.',
      cursor: { panel: 1, x: 478, y: 128, visible: true },
    },
    kitchen: {
      levelIndex: 3, foundIds: ['sail', 'calendar', 'book', 'eggs', 'mug', 'toast'],
      timeLeft: 84, score: 2980, streak: 6, hints: 1,
      message: 'Six found in the keeper\u2019s kitchen. 4 still to find.',
      cursor: { panel: 1, x: 392, y: 132, visible: true },
    },
  };
  if (name === 'title' || !scenes[name]) {
    state.levelIndex = 0;
    showTitle();
    return;
  }
  const scene = scenes[name];
  startRun(scene.levelIndex);
  scene.foundIds.forEach((id, index) => {
    state.found.set(id, { order: index + 1, at: performance.now() - 4000 });
  });
  state.timeLeft = scene.timeLeft;
  state.score = scene.score;
  state.streak = scene.streak;
  state.hints = scene.hints;
  state.cursor = scene.cursor;
  if (scene.hintQuad) {
    state.hintQuad = scene.hintQuad;
    state.hintUntil = performance.now() + 60000;
  }
  say(scene.message);
  syncHud();
}

if (shot) stageShot(shot);
else showTitle();
syncHud();
requestAnimationFrame(frame);
