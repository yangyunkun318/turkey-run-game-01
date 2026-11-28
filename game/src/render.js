// Drawing only: the world's state and the current screen in, pixels out.
// The 1280x720 playfield is scaled to fit the window and centred, the
// margin filled with the backdrop colour. Flat shapes (a running turkey, a
// farmer with a pitchfork, a brick oven, falling carving knives, corn and
// pumpkins), canvas text for the HUD and the panels.
import { FIELD, FONT, LIVES, PALETTE, STAGES } from './config.js';
import { KIND_BRANCH, KIND_CORN, KIND_FENCE, KIND_HAY, KIND_KNIFE, KIND_OVEN, KIND_PUMPKIN } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
export const SCREEN_ESCAPED = 'escaped';

const PANEL = { width: 640, top: 140, line: 34, bottom: 76 };
const HEART = 22;

function cachedLabel(prefix) {
  let value = -1;
  let text = '';
  return function label(next) {
    if (next !== value) {
      value = next;
      text = prefix + next;
    }
    return text;
  };
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const scoreLabel = cachedLabel('Score ');
  const distanceLabel = cachedLabel('Distance ');
  const finalLabel = cachedLabel('Score ');
  const bestLabel = cachedLabel('Best ');
  const stageLabel = cachedLabel('');

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align) {
    if (!fonts.has(size)) fonts.set(size, `${size}px ${FONT}`);
    context.font = fonts.get(size);
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  }

  function heart(x, y, size, filled) {
    context.fillStyle = filled ? PALETTE.wattle : '#3a4356';
    context.beginPath();
    context.moveTo(x + size / 2, y + size * 0.9);
    context.bezierCurveTo(x - size * 0.3, y + size * 0.35, x + size * 0.2, y - size * 0.25, x + size / 2, y + size * 0.15);
    context.bezierCurveTo(x + size * 0.8, y - size * 0.25, x + size * 1.3, y + size * 0.35, x + size / 2, y + size * 0.9);
    context.fill();
  }

  /** The turkey: a flat brown body under a fan of tail colours, a wing, a
   * small head, a red wattle and running legs. `runPhase` drives the legs. */
  function drawTurkey(turkey, runPhase) {
    const cx = turkey.x + turkey.width / 2;
    const base = turkey.y + turkey.height;
    const duck = turkey.height < 50;
    const legSwing = Math.sin(runPhase) * 10;
    // Legs.
    context.strokeStyle = PALETTE.beak;
    context.lineWidth = 4;
    context.beginPath();
    context.moveTo(cx - 8, base - 6);
    context.lineTo(cx - 8 + legSwing, base + 8);
    context.moveTo(cx + 8, base - 6);
    context.lineTo(cx + 8 - legSwing, base + 8);
    context.stroke();
    // Tail fan.
    for (let index = 0; index < 3; index += 1) {
      context.fillStyle = PALETTE.tail[index];
      context.beginPath();
      context.arc(cx - 12, base - 14, turkey.width * (0.6 - index * 0.11), Math.PI * 0.95, Math.PI * 2.05);
      context.fill();
    }
    // Body.
    context.fillStyle = PALETTE.turkeyBody;
    context.beginPath();
    context.ellipse(cx, base - (duck ? 12 : 20), turkey.width * 0.34, turkey.height * (duck ? 0.42 : 0.5), 0, 0, Math.PI * 2);
    context.fill();
    // Wing.
    context.fillStyle = PALETTE.turkeyDark;
    context.beginPath();
    context.ellipse(cx - 4, base - 20, 16, 10, -0.4, 0, Math.PI * 2);
    context.fill();
    // Head and wattle.
    const headY = base - (duck ? 26 : 52);
    context.fillStyle = PALETTE.head;
    context.beginPath();
    context.arc(cx + 14, headY, 11, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = PALETTE.beak;
    context.beginPath();
    context.moveTo(cx + 24, headY - 2);
    context.lineTo(cx + 36, headY + 3);
    context.lineTo(cx + 24, headY + 7);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.wattle;
    context.fillRect(cx + 20, headY + 6, 6, 11);
    context.fillStyle = '#222';
    context.beginPath();
    context.arc(cx + 17, headY - 3, 2, 0, Math.PI * 2);
    context.fill();
  }

  /** The farmer: straw hat, red shirt, blue overalls, a pitchfork, running
   * after the turkey. `close` is how near he is (0 far, 1 on the turkey). */
  function drawFarmer(x, close, runPhase) {
    const base = FIELD.groundY;
    const scale = 0.9 + close * 0.25;
    const legSwing = Math.sin(runPhase + 1.2) * 9 * scale;
    const cx = x + 30 * scale;
    context.strokeStyle = PALETTE.farmerOveralls;
    context.lineWidth = 6 * scale;
    context.beginPath();
    context.moveTo(cx - 6 * scale, base - 26 * scale);
    context.lineTo(cx - 6 * scale + legSwing, base);
    context.moveTo(cx + 6 * scale, base - 26 * scale);
    context.lineTo(cx + 6 * scale - legSwing, base);
    context.stroke();
    // Body and arms.
    context.fillStyle = PALETTE.farmerShirt;
    context.fillRect(cx - 14 * scale, base - 62 * scale, 28 * scale, 38 * scale);
    context.fillStyle = PALETTE.farmerOveralls;
    context.fillRect(cx - 12 * scale, base - 34 * scale, 24 * scale, 34 * scale);
    // Head and hat.
    context.fillStyle = PALETTE.farmerSkin;
    context.beginPath();
    context.arc(cx, base - 72 * scale, 12 * scale, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = PALETTE.farmerHat;
    context.beginPath();
    context.ellipse(cx, base - 80 * scale, 18 * scale, 5 * scale, 0, 0, Math.PI * 2);
    context.fill();
    context.fillRect(cx - 11 * scale, base - 92 * scale, 22 * scale, 12 * scale);
    // Pitchfork, held ahead.
    context.strokeStyle = '#8a6b3d';
    context.lineWidth = 3 * scale;
    context.beginPath();
    context.moveTo(cx + 16 * scale, base - 60 * scale);
    context.lineTo(cx + 34 * scale, base - 96 * scale);
    context.stroke();
    context.beginPath();
    context.moveTo(cx + 28 * scale, base - 96 * scale);
    context.lineTo(cx + 28 * scale, base - 110 * scale);
    context.moveTo(cx + 34 * scale, base - 96 * scale);
    context.lineTo(cx + 34 * scale, base - 110 * scale);
    context.moveTo(cx + 40 * scale, base - 96 * scale);
    context.lineTo(cx + 40 * scale, base - 110 * scale);
    context.stroke();
  }

  function drawOven(thing, flicker) {
    // Brick box with an arched door, a chimney and fire licking the top.
    context.fillStyle = PALETTE.ovenBrick;
    context.fillRect(thing.x, thing.y + 40, thing.width, thing.height - 40);
    context.fillStyle = PALETTE.ovenDark;
    context.beginPath();
    context.arc(thing.x + thing.width / 2, thing.y + 78, 26, Math.PI, 0);
    context.fill();
    context.fillRect(thing.x + thing.width / 2 - 26, thing.y + 78, 52, 32);
    context.fillStyle = PALETTE.ovenBrick;
    context.fillRect(thing.x + thing.width - 24, thing.y - 6, 16, 46);
    // Flames.
    for (let index = 0; index < 3; index += 1) {
      const wobble = Math.sin(flicker * 3 + index * 2) * 4;
      context.fillStyle = PALETTE.fire[index];
      context.beginPath();
      context.moveTo(thing.x + 12 + index * 34 + wobble, thing.y + 40);
      context.lineTo(thing.x + 24 + index * 34 + wobble, thing.y + 8);
      context.lineTo(thing.x + 36 + index * 34 + wobble, thing.y + 40);
      context.closePath();
      context.fill();
    }
  }

  function drawKnife(thing) {
    const handle = thing.height * 0.35;
    context.fillStyle = PALETTE.knifeHandle;
    context.fillRect(thing.x + thing.width * 0.4, thing.y, thing.width * 0.2, handle);
    context.fillStyle = PALETTE.knifeBlade;
    context.beginPath();
    context.moveTo(thing.x, thing.y + handle);
    context.lineTo(thing.x + thing.width, thing.y + handle);
    context.lineTo(thing.x + thing.width / 2, thing.y + thing.height);
    context.closePath();
    context.fill();
  }

  function drawCorn(thing) {
    context.fillStyle = PALETTE.cornHusk;
    context.beginPath();
    context.moveTo(thing.x + 4, thing.y + thing.height);
    context.lineTo(thing.x - 4, thing.y + thing.height + 8);
    context.lineTo(thing.x + thing.width + 4, thing.y + thing.height + 8);
    context.lineTo(thing.x + thing.width - 4, thing.y + thing.height);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.corn;
    context.beginPath();
    context.ellipse(thing.x + thing.width / 2, thing.y + thing.height / 2, thing.width / 3, thing.height / 2, 0, 0, Math.PI * 2);
    context.fill();
  }

  function drawPumpkin(thing) {
    context.fillStyle = PALETTE.pumpkin;
    context.beginPath();
    context.ellipse(thing.x + thing.width / 2, thing.y + thing.height / 2, thing.width / 2, thing.height / 2, 0, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = PALETTE.pumpkinDark;
    context.lineWidth = 3;
    context.beginPath();
    context.ellipse(thing.x + thing.width / 2, thing.y + thing.height / 2, thing.width / 4, thing.height / 2, 0, 0, Math.PI * 2);
    context.stroke();
    context.fillStyle = PALETTE.treeDark;
    context.fillRect(thing.x + thing.width / 2 - 3, thing.y - 6, 6, 10);
  }

  function drawField(state, elapsed) {
    const stage = STAGES[state.stage];
    const gradient = context.createLinearGradient(0, 0, 0, FIELD.height);
    gradient.addColorStop(0, stage.skyTop);
    gradient.addColorStop(1, stage.skyBottom);
    context.fillStyle = gradient;
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    // Sun.
    context.fillStyle = stage.sun;
    context.beginPath();
    context.arc(1120, 96, 44, 0, Math.PI * 2);
    context.fill();
    // Clouds drift with the run.
    context.fillStyle = 'rgba(255,255,255,0.85)';
    for (let index = 0; index < 4; index += 1) {
      const cx = ((index * 340 - state.distance * 6) % 1400 + 1400) % 1400 - 60;
      const cy = 70 + index * 46;
      context.beginPath();
      context.ellipse(cx, cy, 62, 18, 0, 0, Math.PI * 2);
      context.ellipse(cx + 40, cy + 6, 44, 14, 0, 0, Math.PI * 2);
      context.fill();
    }
    // Distant barn and silo, trees on the horizon.
    context.fillStyle = PALETTE.barn;
    context.fillRect(880, 470, 190, 130);
    context.fillStyle = PALETTE.barnRoof;
    context.beginPath();
    context.moveTo(870, 470);
    context.lineTo(975, 410);
    context.lineTo(1080, 470);
    context.closePath();
    context.fill();
    context.fillStyle = PALETTE.silo;
    context.fillRect(1090, 440, 46, 160);
    context.fillStyle = PALETTE.tree;
    for (let index = 0; index < 5; index += 1) {
      const tx = 90 + index * 90;
      context.beginPath();
      context.arc(tx, 596, 42, 0, Math.PI * 2);
      context.fill();
    }
    // The forest gate appears as the turkey nears the escape.
    if (state.distance > 1350) {
      const gateX = FIELD.width - (state.distance - 1350) * 2.4;
      context.fillStyle = PALETTE.treeDark;
      context.fillRect(gateX - 14, 380, 28, 260);
      context.fillRect(gateX + 220, 380, 28, 260);
      context.fillStyle = PALETTE.tree;
      context.beginPath();
      context.arc(gateX + 117, 392, 120, Math.PI, 0);
      context.fill();
      text('FOREST GATE', gateX + 117, 372, 26, PALETTE.treeDark, 'center');
    }
    // Ground: dirt with a grass strip, scrolling tufts.
    context.fillStyle = PALETTE.ground;
    context.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    context.fillStyle = PALETTE.grass;
    context.fillRect(0, FIELD.groundY, FIELD.width, 14);
    context.fillStyle = PALETTE.dirt;
    for (let index = 0; index < 14; index += 1) {
      const tx = ((index * 97 - state.distance * 40) % 1360 + 1360) % 1360 - 40;
      context.fillRect(tx, FIELD.groundY + 26 + (index % 3) * 14, 26, 5);
    }
    // The things themselves.
    for (let index = 0; index < state.things.length; index += 1) {
      const thing = state.things[index];
      if (!thing.active) continue;
      if (thing.kind === KIND_CORN) drawCorn(thing);
      else if (thing.kind === KIND_PUMPKIN) drawPumpkin(thing);
      else if (thing.kind === KIND_KNIFE) drawKnife(thing);
      else if (thing.kind === KIND_OVEN) drawOven(thing, elapsed);
      else if (thing.kind === KIND_BRANCH) {
        context.fillStyle = '#5b3a1e';
        context.fillRect(thing.x, thing.y, thing.width, thing.height);
        context.fillStyle = PALETTE.tree;
        context.beginPath();
        context.arc(thing.x + thing.width / 2, thing.y - 8, 26, 0, Math.PI * 2);
        context.fill();
      } else if (thing.kind === KIND_FENCE) {
        context.fillStyle = PALETTE.fence;
        context.fillRect(thing.x, thing.y, 6, thing.height);
        context.fillRect(thing.x + thing.width - 6, thing.y, 6, thing.height);
        context.fillRect(thing.x, thing.y + 12, thing.width, 8);
        context.fillRect(thing.x, thing.y + 38, thing.width, 8);
      } else if (thing.kind === KIND_HAY) {
        context.fillStyle = '#d9a441';
        context.beginPath();
        context.arc(thing.x + thing.width / 2, thing.y + thing.height, thing.width / 2, Math.PI, 0);
        context.fill();
        context.strokeStyle = '#b5822a';
        context.lineWidth = 3;
        context.beginPath();
        context.arc(thing.x + thing.width / 2, thing.y + thing.height, thing.width / 3, Math.PI, 0);
        context.stroke();
      }
    }
    // The farmer, then the turkey on top.
    const close = Math.min(1, Math.max(0, (state.farmer.x + 80) / 320));
    if (state.farmer.x > -70) drawFarmer(state.farmer.x, close, state.turkey.runPhase);
    const turkey = state.turkey;
    if (turkey.invulnerable === 0 || Math.floor(turkey.invulnerable * 10) % 2 === 1) {
      drawTurkey(turkey, turkey.runPhase);
    }
  }

  function drawHud(state, best) {
    context.fillStyle = 'rgba(20, 26, 38, 0.72)';
    context.fillRect(0, 0, FIELD.width, 64);
    context.textBaseline = 'top';
    text(scoreLabel(state.score), 24, 18, 28, PALETTE.text, 'left');
    text(distanceLabel(Math.floor(state.distance)) + ' m', FIELD.width / 2, 18, 28, PALETTE.text, 'center');
    text(stageLabel(STAGES[state.stage].name), FIELD.width / 2, 44, 18, PALETTE.muted, 'center');
    const firstHeart = FIELD.width - 24 - LIVES * (HEART + 8) + 8;
    text('Lives', firstHeart - 12, 18, 28, PALETTE.text, 'right');
    for (let life = 0; life < LIVES; life += 1) {
      heart(firstHeart + life * (HEART + 8), 20, HEART, life < state.lives);
    }
    text(bestLabel(best), 24, 48, 18, PALETTE.muted, 'left');
  }

  function drawPanel(title, lines, prompt, titleColor) {
    const height = PANEL.top + lines.length * PANEL.line + PANEL.bottom;
    const x = (FIELD.width - PANEL.width) / 2;
    const y = (FIELD.height - height) / 2;
    context.fillStyle = PALETTE.panel;
    context.fillRect(x, y, PANEL.width, height);
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 3;
    context.strokeRect(x, y, PANEL.width, height);
    context.textBaseline = 'alphabetic';
    text(title, FIELD.width / 2, y + 78, 46, titleColor || PALETTE.text, 'center');
    for (let index = 0; index < lines.length; index += 1) {
      text(lines[index], FIELD.width / 2, y + PANEL.top + index * PANEL.line, 22, PALETTE.muted, 'center');
    }
    text(prompt, FIELD.width / 2, y + height - 38, 24, PALETTE.gold, 'center');
  }

  /** Paint one frame: the field, then the HUD or a panel for the screen. */
  function draw(state, screen, best) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    drawField(state, state.elapsed);
    if (screen === SCREEN_TITLE) {
      drawPanel(
        'GOBBLE DASH',
        [
          'A turkey escapes becoming Thanksgiving dinner.',
          'Jump the fences, hay and ovens. Duck the branches.',
          'Dodge the carving knives. Grab corn and pumpkins.',
          'Outrun the farmer — reach the forest gate at 1500 m.',
          'Move: ← → or A D · Jump: Space or click · Duck: ↓ or S',
          bestLabel(best),
        ],
        'Press Space or click to start',
      );
      return;
    }
    drawHud(state, best);
    if (screen === SCREEN_PAUSED) {
      drawPanel('Paused', ['The farmer is waiting, but the knives are not.'], 'Press P to resume');
    } else if (screen === SCREEN_OVER) {
      drawPanel(
        'CAUGHT FOR DINNER',
        [finalLabel(state.score), `Distance ${Math.floor(state.distance)} m`, bestLabel(best), 'The farmer finally got his turkey.'],
        'Press Space or click to play again',
        PALETTE.danger,
      );
    } else if (screen === SCREEN_ESCAPED) {
      drawPanel(
        'ESCAPED!',
        [finalLabel(state.score), `Distance ${Math.floor(state.distance)} m`, bestLabel(best), 'Through the forest gate — no dinner tonight.'],
        'Press Space or click to play again',
        PALETTE.good,
      );
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
