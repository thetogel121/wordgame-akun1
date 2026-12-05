// Boots SENSE LADDER: owns state, keyboard/mouse input, and the screenshot
// presets (?shot=start|play|end) that pose the game for its own screenshots.
import { PUZZLES } from './puzzles.js';
import { WORD_LIST } from './words.js';
import { checkStep, findHintWord, starsFor, wordInfo } from './rules.js';
import { renderApp } from './render.js';

const root = document.getElementById('app');

function freshState(puzzleIndex) {
  const puzzle = PUZZLES[puzzleIndex];
  return {
    puzzleIndex,
    puzzle,
    chain: [puzzle.start],
    typed: '',
    message: `Climb from ${puzzle.start} to ${puzzle.target}. First rung: one letter away, and not a ${wordInfo(puzzle.start).cat}.`,
    messageKind: 'info',
    inkLeft: puzzle.ink,
    hintsLeft: 2,
    status: 'howto',
    stars: 0,
    wordCount: WORD_LIST.length,
  };
}

let state = freshState(0);

function draw() { renderApp(root, state); }

function submitWord() {
  if (state.status !== 'playing') return;
  const guess = state.typed.toUpperCase();
  if (guess.length !== 4) {
    state.message = 'Four letters, then climb.';
    state.messageKind = 'bad';
    draw();
    return;
  }
  const last = state.chain[state.chain.length - 1];
  const verdict = checkStep(last, guess);
  if (!verdict.ok) {
    state.message = verdict.reason;
    state.messageKind = 'bad';
    state.typed = '';
    draw();
    return;
  }
  state.chain.push(guess);
  state.typed = '';
  state.inkLeft -= 1;
  const info = wordInfo(guess);
  const article = /^[AEIOU]/.test(info.cat) ? 'An' : 'A';
  if (guess === state.puzzle.target) {
    state.stars = starsFor(state.chain.length - 1, state.puzzle.par);
    state.status = 'won';
    state.message = `${guess} — the top of the ladder!`;
    state.messageKind = 'good';
  } else if (state.inkLeft <= 0) {
    state.status = 'out';
    state.message = 'Out of ink.';
    state.messageKind = 'bad';
  } else {
    state.message = `"${guess}" fits! ${article} ${info.cat} — the meaning shifted. ${state.inkLeft} ink left.`;
    state.messageKind = 'good';
  }
  draw();
}

function useHint() {
  if (state.status !== 'playing') return;
  if (state.hintsLeft <= 0) {
    state.message = 'No hints left — trust the badges.';
    state.messageKind = 'bad';
    draw();
    return;
  }
  const last = state.chain[state.chain.length - 1];
  const hint = findHintWord(last, state.puzzle.target);
  if (!hint) {
    state.message = 'No road from here — restart and try another route.';
    state.messageKind = 'bad';
    draw();
    return;
  }
  state.hintsLeft -= 1;
  state.inkLeft -= 1;
  state.message = `Hint: try ${hint} — a ${wordInfo(hint).cat}.`;
  state.messageKind = 'info';
  if (state.inkLeft <= 0 && hint !== state.puzzle.target) {
    state.status = 'out';
  }
  draw();
}

function handleAction(action) {
  if (action === 'start') { state.status = 'playing'; }
  else if (action === 'submit') submitWord();
  else if (action === 'clear') state.typed = '';
  else if (action === 'hint') useHint();
  else if (action === 'restart') state = freshState(state.puzzleIndex), state.status = 'playing';
  else if (action === 'next') state = freshState((state.puzzleIndex + 1) % PUZZLES.length), state.status = 'playing';
  draw();
}

root.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (button) handleAction(button.dataset.action);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    if (state.status === 'howto') { state.status = 'playing'; draw(); }
    else handleAction('submit');
    return;
  }
  if (event.key === 'Backspace') { state.typed = state.typed.slice(0, -1); draw(); return; }
  if (state.status !== 'playing') return;
  const key = event.key.toUpperCase();
  if (/^[A-Z]$/.test(key) && state.typed.length < 4) {
    state.typed += key;
    draw();
  }
});

// Screenshot poses: real states of the app itself, driven by its own code.
function poseForShot(shot) {
  const puzzle = PUZZLES[0];
  if (shot === 'start') { state = freshState(0); return; }
  if (shot === 'play') {
    state = freshState(0);
    state.status = 'playing';
    state.chain = ['COLD', 'CORD', 'WORD'];
    state.inkLeft = puzzle.ink - 2;
    state.message = '"WORD" fits! An IDEA — the meaning shifted. 8 ink left.';
    state.messageKind = 'good';
    state.typed = 'WA';
    return;
  }
  if (shot === 'end') {
    state = freshState(0);
    state.status = 'won';
    state.chain = [...puzzle.solution];
    state.stars = 3;
    state.inkLeft = puzzle.ink - puzzle.par;
    state.message = 'WARM — the top of the ladder!';
    state.messageKind = 'good';
  }
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) poseForShot(shot);
draw();
