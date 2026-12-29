# Orbit

A daily word puzzle: uncover the planet word that eight satellite clues orbit, then spot the red herring.

## Run locally

Open `index.html` in a modern browser. No build step or account is needed.

## Game rules

Reveal up to eight clues and guess the shared answer. A correct guess is worth 100 points on clue one, halving for each revealed clue after the first. After the answer is revealed, pick the clue marked as the red herring for 50 bonus points. The daily puzzle rotates from the local calendar date; your progress is saved in this browser.

## Puzzle data

Daily puzzles live in `src/puzzles.js`. Each puzzle has a date, answer, eight clues, and one deceptive clue index.
