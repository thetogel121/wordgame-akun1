// Renders the whole game screen from state. No game logic lives here:
// rules.js decides legality, main.js owns state and input.
import { wordInfo } from './rules.js';

const CAT_COLORS = {
  ANIMAL: '#2e7d32', FOOD: '#c2571b', PLACE: '#1565c0', THING: '#6a4c93',
  FEELING: '#ad1457', NATURE: '#00796b', BODY: '#795548', IDEA: '#455a64',
};

function badge(word) {
  const info = wordInfo(word);
  const color = CAT_COLORS[info.cat] || '#555';
  return `<span class="badge" style="background:${color}">${info.cat}</span>`;
}

function rungBox(word, cls) {
  const letters = word.split('').map((ch) => `<span class="tile">${ch}</span>`).join('');
  return `<div class="rung ${cls}"><div class="tiles">${letters}</div>${badge(word)}</div>`;
}

function letterBoxes(typed) {
  let boxes = '';
  for (let i = 0; i < 4; i++) {
    boxes += `<span class="tile input-tile${typed[i] ? ' filled' : ''}">${typed[i] || ''}</span>`;
  }
  return `<div class="tiles input-row" aria-label="Your word">${boxes}</div>`;
}

export function renderApp(root, state) {
  const p = state.puzzle;
  const steps = state.chain.length - 1;
  const last = state.chain[state.chain.length - 1];
  const lastCat = wordInfo(last).cat;

  const played = [...state.chain].slice(1).reverse()
    .map((w) => rungBox(w, w === p.target ? 'target-word' : 'played')).join('');

  const overlay = state.status === 'howto' ? `
    <div class="overlay" id="howto">
      <div class="card">
        <h2>How to play</h2>
        <p><b>SENSE LADDER.</b> Climb from <b>${p.start}</b> to <b>${p.target}</b>, one word at a time.</p>
        <p><b>The twist:</b> every rung must change the word's <b>meaning</b>, not just its spelling. Each step changes exactly one letter <i>and</i> names a different kind of thing than the word below it — a THING, then an IDEA, then an ANIMAL, never the same kind twice in a row.</p>
        <p><b>Controls:</b> type letters on the keyboard, <b>Enter</b> to climb, <b>Backspace</b> to erase. Mouse: click the buttons for a hint (costs 1 ink) or a restart. Finish in par (${p.par} steps) for 3 stars. Ink runs out after ${p.ink} steps.</p>
        <button class="big" data-action="start">Start climbing</button>
      </div>
    </div>` : '';

  const endCard = state.status === 'won' ? `
    <div class="overlay">
      <div class="card">
        <h2>Ladder complete!</h2>
        <p class="stars">${'★'.repeat(state.stars)}${'☆'.repeat(3 - state.stars)}</p>
        <p>You climbed ${p.start} → ${p.target} in <b>${steps} steps</b> (par ${p.par}).</p>
        <p class="chain-line">${state.chain.join(' → ')}</p>
        <button class="big" data-action="next">Next puzzle</button>
        <button data-action="restart">Play again</button>
      </div>
    </div>` : state.status === 'out' ? `
    <div class="overlay">
      <div class="card">
        <h2>Out of ink</h2>
        <p>The ladder ran dry at ${last}. Every rung still needs a meaning shift — try a different route.</p>
        <button class="big" data-action="restart">Try again</button>
      </div>
    </div>` : '';

  root.innerHTML = `
    <header>
      <h1>SENSE LADDER</h1>
      <p class="tagline">Change the meaning, not just the spelling.</p>
      <p class="puzzle-title">${p.title} &nbsp;·&nbsp; Puzzle ${state.puzzleIndex + 1} of 3</p>
    </header>
    <main>
      <section class="ladder" aria-label="The ladder">
        ${rungBox(p.target, 'target-word')}
        ${played}
        <div class="rung next-rung"><span>Next rung: one letter away, and not a ${lastCat}.</span></div>
        ${rungBox(p.start, 'start-word')}
      </section>
      <section class="panel">
        <div class="hud">
          <span>Ink: <b>${state.inkLeft}</b></span>
          <span>Par: <b>${p.par}</b></span>
          <span>Hints: <b>${state.hintsLeft}</b></span>
        </div>
        ${letterBoxes(state.typed)}
        <div class="buttons">
          <button data-action="submit">Climb ⏎</button>
          <button data-action="clear">Clear</button>
          <button data-action="hint">Hint</button>
          <button data-action="restart">Restart</button>
        </div>
        <p class="feedback ${state.messageKind}" role="status">${state.message}</p>
        <div class="rule-card">
          <h3>The twist</h3>
          <p>Each rung changes <b>one letter</b> and shifts to a <b>different kind of thing</b> than the word below. The badge on every rung names its kind.</p>
          <p class="small">Keyboard + mouse. No network. The word book holds ${state.wordCount} words.</p>
        </div>
      </section>
    </main>
    ${overlay}${endCard}`;
}
