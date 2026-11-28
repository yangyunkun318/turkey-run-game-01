// The game's rules and state, with no drawing and no browser in it: the
// turkey, the farmer chasing it, the obstacles and treats scrolling past,
// spawning, collisions, score, distance, lives, levels and stages. step()
// advances one fixed step and returns what happened as bit flags, so the
// caller can react without the world knowing about screens. Nothing here
// allocates after createWorld returns.

import {
  ESCAPE_DISTANCE,
  FIELD,
  LIVES,
  OBSTACLE,
  PX_PER_METRE,
  SPAWN,
  TURKEY,
  WORLD,
} from './config.js';

export const KIND_FENCE = 0;
export const KIND_HAY = 1;
export const KIND_OVEN = 2;
export const KIND_BRANCH = 3;
export const KIND_KNIFE = 4;
export const KIND_CORN = 5;
export const KIND_PUMPKIN = 6;

export const EVENT_HIT = 1;
export const EVENT_CORN = 2;
export const EVENT_PUMPKIN = 4;
export const EVENT_OVER = 8;
export const EVENT_ESCAPED = 16;
export const EVENT_LEVEL = 32;

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(random) {
  const turkey = {
    x: TURKEY.baseX,
    y: FIELD.groundY - TURKEY.height,
    width: TURKEY.width,
    height: TURKEY.height,
    vy: 0,
    onGround: true,
    ducking: false,
    invulnerable: 0,
    runPhase: 0,
  };
  const farmer = { x: -80 };
  const things = [];
  for (let index = 0; index < 96; index += 1) {
    things.push({
      active: false, kind: KIND_FENCE, x: 0, y: 0, width: 0, height: 0,
      vy: 0, vySpeed: 0, stick: 0, air: false, taken: false,
    });
  }
  const state = {
    turkey, farmer, things,
    score: 0, distance: 0, lives: LIVES, level: 1, stage: 0,
    elapsed: 0, speed: WORLD.speed, spawnTimer: 1.2,
    corn: 0, pumpkins: 0, escaped: false, over: false,
  };

  function reset() {
    turkey.x = TURKEY.baseX;
    turkey.y = FIELD.groundY - TURKEY.height;
    turkey.vy = 0;
    turkey.onGround = true;
    turkey.ducking = false;
    turkey.invulnerable = 0;
    turkey.runPhase = 0;
    farmer.x = -80;
    for (const thing of things) thing.active = false;
    state.score = 0;
    state.distance = 0;
    state.lives = LIVES;
    state.level = 1;
    state.stage = 0;
    state.elapsed = 0;
    state.speed = WORLD.speed;
    state.spawnTimer = 1.2;
    state.corn = 0;
    state.pumpkins = 0;
    state.escaped = false;
    state.over = false;
  }

  function freeThing() {
    for (let index = 0; index < things.length; index += 1) {
      if (!things[index].active) return things[index];
    }
    return null;
  }

  function spawnGround(kind, x) {
    const thing = freeThing();
    if (thing === null) return;
    const spec = kind === KIND_FENCE ? OBSTACLE.fence
      : kind === KIND_HAY ? OBSTACLE.hay
      : OBSTACLE.oven;
    thing.active = true;
    thing.kind = kind;
    thing.width = spec.width;
    thing.height = spec.height + (kind === KIND_OVEN ? OBSTACLE.oven.fire : 0);
    thing.x = x;
    thing.y = FIELD.groundY - thing.height;
    thing.vy = 0;
    thing.vySpeed = 0;
    thing.stick = 0;
    thing.air = false;
    thing.taken = false;
  }

  function spawnBranch(x) {
    const thing = freeThing();
    if (thing === null) return;
    thing.active = true;
    thing.kind = KIND_BRANCH;
    thing.width = OBSTACLE.branch.width;
    thing.height = OBSTACLE.branch.height;
    thing.x = x;
    thing.y = FIELD.groundY - OBSTACLE.branch.top;
    thing.vy = 0;
    thing.vySpeed = 0;
    thing.stick = 0;
    thing.air = false;
    thing.taken = false;
  }

  function spawnKnife() {
    const thing = freeThing();
    if (thing === null) return;
    thing.active = true;
    thing.kind = KIND_KNIFE;
    thing.width = OBSTACLE.knife.width;
    thing.height = OBSTACLE.knife.height;
    // It drops from the sky at the right edge, sticks in the ground and
    // waits there to be jumped: it spawns where every other thing spawns,
    // so it keeps its distance from the thing before it and never lands
    // on top of a branch the turkey is already ducking under.
    thing.x = FIELD.width + 40;
    thing.y = -thing.height;
    thing.vy = 0;
    thing.vySpeed = OBSTACLE.knife.gravity;
    thing.stick = 0;
    thing.air = true;
    thing.taken = false;
  }

  function spawnTreat(kind, air) {
    const thing = freeThing();
    if (thing === null) return;
    const spec = kind === KIND_CORN ? OBSTACLE.corn : OBSTACLE.pumpkin;
    thing.active = true;
    thing.kind = kind;
    thing.width = spec.size;
    thing.height = spec.size;
    thing.x = FIELD.width + 40 + random() * 120;
    thing.y = air ? FIELD.groundY - 165 : FIELD.groundY - spec.size;
    thing.vy = 0;
    thing.vySpeed = 0;
    thing.stick = 0;
    thing.air = air;
    thing.taken = false;
  }

  function spawnPattern() {
    const roll = random();
    const x = FIELD.width + 40;
    if (roll < 0.3) {
      // A ground obstacle, sometimes with corn floating above it.
      const kind = random() < 0.5 ? KIND_FENCE : random() < 0.5 ? KIND_HAY : KIND_OVEN;
      spawnGround(kind, x);
      if (random() < 0.5) spawnTreat(KIND_CORN, true);
    } else if (roll < 0.45) {
      spawnBranch(x);
    } else if (roll < 0.67) {
      spawnKnife();
    } else if (roll < 0.85) {
      spawnTreat(KIND_CORN, random() < 0.5);
      if (random() < 0.3) spawnTreat(KIND_CORN, false);
    } else if (roll < 0.93) {
      spawnTreat(KIND_PUMPKIN, true);
    } else {
      // A double: a fence, then a branch well behind it, so the turkey
      // lands from the fence jump before the branch arrives.
      spawnGround(KIND_FENCE, x);
      spawnBranch(x + 320);
    }
  }

  function spawnInterval() {
    return Math.max(
      SPAWN.minInterval,
      SPAWN.interval - SPAWN.intervalPerLevel * (state.level - 1) + random() * SPAWN.jitter,
    );
  }

  /**
   * One fixed step. `input` is { direction, jump, duck } (jump is an edge:
   * true only on the step the key was pressed). With `harmless` set (the
   * title screen's backdrop) things scroll past but nothing touches the
   * turkey and nothing scores.
   */
  function step(dt, input, harmless) {
    let events = 0;
    state.elapsed += dt;
    const level = Math.min(WORLD.maxLevel, 1 + Math.floor(state.distance / WORLD.metresPerLevel));
    if (level !== state.level) {
      state.level = level;
      events |= EVENT_LEVEL;
    }
    state.stage = Math.min(2, Math.floor(state.distance / 500));
    state.speed = Math.min(WORLD.maxSpeed, WORLD.speed + WORLD.speedPerLevel * (state.level - 1));

    // The turkey: run, steer, jump, duck, fall.
    turkey.x = Math.min(
      TURKEY.maxX,
      Math.max(TURKEY.minX, turkey.x + input.direction * TURKEY.moveSpeed * dt),
    );
    turkey.ducking = input.duck && turkey.onGround;
    turkey.height = turkey.ducking ? TURKEY.duckHeight : TURKEY.height;
    if (input.jump && turkey.onGround && !turkey.ducking) {
      turkey.vy = -TURKEY.jumpSpeed;
      turkey.onGround = false;
    }
    if (!turkey.onGround) {
      if (input.duck) turkey.vy += TURKEY.fastFall * dt;
      turkey.vy += TURKEY.gravity * dt;
      turkey.y += turkey.vy * dt;
      if (turkey.y >= FIELD.groundY - turkey.height) {
        turkey.y = FIELD.groundY - turkey.height;
        turkey.vy = 0;
        turkey.onGround = true;
      }
    } else {
      turkey.y = FIELD.groundY - turkey.height;
    }
    turkey.runPhase += dt * (turkey.onGround ? state.speed / 28 : 0);
    if (turkey.invulnerable > 0) turkey.invulnerable = Math.max(0, turkey.invulnerable - dt);

    // The world scrolls; the turkey's distance and score grow with it.
    if (!harmless) {
      state.distance += (state.speed * dt) / PX_PER_METRE;
      state.score = Math.floor(state.distance) + state.corn * OBSTACLE.corn.points
        + state.pumpkins * OBSTACLE.pumpkin.points;
      if (state.distance >= ESCAPE_DISTANCE && !state.escaped) {
        state.escaped = true;
        events |= EVENT_ESCAPED;
      }
    }

    // The farmer closes in as lives fall, and lags a little behind the run.
    const targetFarmer = turkey.x - 260 + (LIVES - state.lives) * 70;
    farmer.x += (targetFarmer - farmer.x) * Math.min(1, dt * 2);

    // Spawn the next thing.
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnPattern();
      state.spawnTimer += spawnInterval();
    }

    for (let index = 0; index < things.length; index += 1) {
      const thing = things[index];
      if (!thing.active) continue;
      if (thing.kind === KIND_KNIFE && thing.air) {
        thing.vy += thing.vySpeed * dt;
        thing.y += thing.vy * dt;
        if (thing.y >= FIELD.groundY - thing.height) {
          thing.y = FIELD.groundY - thing.height;
          thing.air = false;
          thing.stick = OBSTACLE.knife.stickSeconds;
        }
      } else {
        thing.x -= state.speed * dt;
        if (thing.kind === KIND_KNIFE && !thing.air) {
          thing.stick -= dt;
          if (thing.stick <= 0) thing.active = false;
        }
      }
      if (thing.x + thing.width < -40) {
        thing.active = false;
        continue;
      }
      if (harmless || thing.taken) continue;
      if ((thing.kind === KIND_CORN || thing.kind === KIND_PUMPKIN) && overlaps(thing, turkey)) {
        thing.active = false;
        if (thing.kind === KIND_CORN) {
          state.corn += 1;
          events |= EVENT_CORN;
        } else {
          state.pumpkins += 1;
          events |= EVENT_PUMPKIN;
        }
        continue;
      }
      if (thing.kind === KIND_CORN || thing.kind === KIND_PUMPKIN) continue;
      if (turkey.invulnerable > 0) continue;
      if (overlaps(thing, turkey)) {
        thing.active = thing.kind === KIND_KNIFE ? thing.active : false;
        state.lives -= 1;
        turkey.invulnerable = TURKEY.invulnerable;
        events |= EVENT_HIT;
        if (state.lives <= 0) {
          state.over = true;
          events |= EVENT_OVER;
          break;
        }
      }
    }
    return events;
  }

  reset();
  return { state, reset, step };
}
