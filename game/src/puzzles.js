// Puzzle definitions for SENSE LADDER.
// Each puzzle is a start word, a target word, one verified solution path
// (from the dev solver over the game's own word list), a par, and an ink limit.
// The meaning rule: every step must change one letter AND shift to a different
// category of thing than the word before it. The stored solution obeys the rule;
// the hint search in rules.js finds other obeying paths too.
export const PUZZLES = [
  {
    id: 'cold-warm',
    title: 'From icy COLD to cozy WARM',
    start: 'COLD',
    target: 'WARM',
    par: 4,
    ink: 10,
    solution: ['COLD', 'CORD', 'WORD', 'WARD', 'WARM'],
  },
  {
    id: 'fish-fire',
    title: 'From FISH in the sea to FIRE in the sky',
    start: 'FISH',
    target: 'FIRE',
    par: 5,
    ink: 10,
    solution: ['FISH', 'WISH', 'WISP', 'WISE', 'WIRE', 'FIRE'],
  },
  {
    id: 'dark-gold',
    title: 'From DARK night to GOLD morning',
    start: 'DARK',
    target: 'GOLD',
    par: 6,
    ink: 12,
    solution: ['DARK', 'DARE', 'MARE', 'MALE', 'MOLE', 'MOLD', 'GOLD'],
  },
];
