// The screenshot scenes behind ?shot=start|play|chase|end. Each one plays
// the real rules forward from a fresh world for a fixed number of steps,
// steered by a simple autopilot (jump the ground hazards, duck the low
// branches, step away from a falling knife, grab corn when it is safe), so
// the frame is what a short game really looks like and the same seed always
// gives the same frame. The end scene's pilot never dodges, so the turkey
// is caught quickly, as a hurried player is.
import { FIELD, STEP, TURKEY } from './config.js';
import {
  EVENT_OVER,
  KIND_BRANCH,
  KIND_CORN,
  KIND_KNIFE,
  KIND_PUMPKIN,
} from './world.js';
import { SCREEN_ESCAPED, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 26;
const CHASE_SECONDS = 40;
const END_LIMIT_SECONDS = 120;
const JUMP_RANGE = 130;
const BRANCH_RANGE = 160;
const KNIFE_RANGE = 320;

/** Every thing that still matters, nearest first: not yet fully behind the
 * turkey, and not too far ahead. A falling knife counts while it hangs
 * over the turkey, not only while it is still ahead of it. */
function ahead(state, range) {
  const turkey = state.turkey;
  const front = turkey.x + turkey.width;
  const found = [];
  for (let index = 0; index < state.things.length; index += 1) {
    const thing = state.things[index];
    if (!thing.active) continue;
    if (thing.x + thing.width < turkey.x - 20) continue;
    if (thing.x > front + range) continue;
    found.push(thing);
  }
  found.sort((a, b) => a.x - b.x);
  return found;
}

function isGroundHazard(kind) {
  return kind !== KIND_BRANCH && kind !== KIND_CORN && kind !== KIND_PUMPKIN;
}

/**
 * One step of steering for a careful pilot. It answers the single most
 * imminent threat — the nearest branch or ground hazard — because a turkey
 * cannot jump and duck at once. A jump always wins over a duck: jumping
 * clears a branch too if it is timed right, while ducking never clears a
 * knife stuck in the ground. A knife is only a threat once it sticks in
 * the ground, and then it is a ground hazard like any other; while it
 * falls it lands far ahead, never on the turkey.
 */
function autopilot(state) {
  const turkey = state.turkey;
  const input = { direction: 0, jump: false, duck: false };
  const things = ahead(state, KNIFE_RANGE);
  let jump = false;
  let duck = false;
  for (let index = 0; index < things.length; index += 1) {
    const thing = things[index];
    const gap = thing.x - (turkey.x + turkey.width);
    if (thing.kind === KIND_KNIFE && thing.air) continue;
    if (isGroundHazard(thing.kind)) {
      if (gap < JUMP_RANGE && turkey.onGround) jump = true;
    } else if (thing.kind === KIND_BRANCH) {
      if (gap < BRANCH_RANGE && turkey.onGround) duck = true;
    }
  }
  if (jump) {
    input.jump = true;
    input.duck = false;
  } else if (duck) {
    input.duck = true;
  }
  return input;
}

/**
 * Set `world` to the named scene and return the screen to draw over it and
 * the best score to show. `start` is the title over a live backdrop; `play`
 * and `chase` are mid-run frames at different moments; `end` is the turkey
 * caught, because its pilot never dodges.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'chase' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) {
      world.step(STEP, { direction: 0, jump: false, duck: false }, true);
    }
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'end') {
    const idle = { direction: 0, jump: false, duck: false };
    for (let index = 0; index < END_LIMIT_SECONDS / STEP; index += 1) {
      if (world.step(STEP, idle, false) & EVENT_OVER) break;
    }
    return { screen: SCREEN_OVER, best: world.state.score };
  }
  const seconds = name === 'chase' ? CHASE_SECONDS : PLAY_SECONDS;
  for (let index = 0; index < seconds / STEP; index += 1) {
    const events = world.step(STEP, autopilot(world.state), false);
    if (events & EVENT_OVER) break;
  }
  if (world.state.escaped) return { screen: SCREEN_ESCAPED, best: world.state.score };
  if (world.state.over) return { screen: SCREEN_OVER, best: world.state.score };
  return { screen: SCREEN_PLAY, best: world.state.score };
}
