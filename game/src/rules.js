// The ladder rules: what makes a step legal, and the hint search.
// A step is legal when the word is in the list, differs from the last word by
// exactly one letter, and names a different category of thing than the last word.
// That last rule is the twist: spelling alone never climbs the ladder, the
// meaning must shift at every rung.
import { WORD_MAP, WORD_LIST } from './words.js';

export function letterDistance(a, b) {
  let d = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) d++;
  return d;
}

export function wordInfo(word) {
  return WORD_MAP.get(word) || null;
}

// Returns { ok, reason } — reason names the exact rule the step breaks.
export function checkStep(lastWord, guess) {
  const info = wordInfo(guess);
  if (!info) return { ok: false, reason: `"${guess}" is not in the word book.` };
  if (letterDistance(lastWord, guess) !== 1) {
    return { ok: false, reason: `"${guess}" is not one letter away from ${lastWord}.` };
  }
  const lastCat = wordInfo(lastWord).cat;
  if (info.cat === lastCat) {
    return { ok: false, reason: `"${guess}" is a ${info.cat} too — the meaning must shift, not stay a ${lastCat}.` };
  }
  return { ok: true, reason: '' };
}

// Breadth-first search for one legal next word on a shortest obeying path to the
// target. Powers the Hint button; the search runs over the game's own word list.
export function findHintWord(current, target) {
  const prev = new Map([[current, null]]);
  const queue = [current];
  while (queue.length) {
    const word = queue.shift();
    if (word === target) break;
    for (const next of WORD_LIST) {
      if (prev.has(next) || next === word) continue;
      if (checkStep(word, next).ok) {
        prev.set(next, word);
        queue.push(next);
      }
    }
  }
  if (!prev.has(target)) return null;
  let step = target;
  while (prev.get(step) !== current) step = prev.get(step);
  return step;
}

// Stars: 3 for par or better, 2 within two over par, else 1.
export function starsFor(steps, par) {
  if (steps <= par) return 3;
  if (steps <= par + 2) return 2;
  return 1;
}
