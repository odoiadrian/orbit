(() => {
  const $ = (selector) => document.querySelector(selector);
  const selected = new URLSearchParams(window.location.search).get('puzzle');
  const puzzle = puzzleForDate(new Date(), selected === null ? null : Number(selected));
  const dateKey = [new Date().getFullYear(), String(new Date().getMonth() + 1).padStart(2, '0'), String(new Date().getDate()).padStart(2, '0')].join('-');
  const storageKey = `orbit:${dateKey}:${puzzle.index}`;
  const defaults = { revealed: 0, solved: false, correct: false, redGuess: null, score: 0 };
  let state = defaults;
  try { state = { ...defaults, ...JSON.parse(localStorage.getItem(storageKey) || '{}') }; } catch { }
  const positions = [[50,8],[82,24],[89,59],[69,84],[30,84],[10,57],[18,25],[50,50]];
  const save = () => { try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch { } };
  function render() {
    $('#puzzle-number').textContent = String(puzzle.number).padStart(3, '0');
    $('#revealed-count').textContent = state.revealed;
    $('#empty-state').classList.toggle('hidden', state.revealed > 0);
    $('#potential').textContent = state.solved ? state.score : Math.floor(100 / 2 ** Math.max(0, state.revealed - 1));
    $('#live-points').textContent = Math.floor(100 / 2 ** Math.max(0, state.revealed - 1));
    $('#core-label').innerHTML = state.solved ? puzzle.answer : 'YOUR<br>GUESS';
    $('#core-label').classList.toggle('answer', state.solved);
    $('#reveal-button').disabled = state.revealed >= 8 || state.solved;
    $('#reveal-button').innerHTML = state.revealed >= 8 || state.solved ? '<span class="plus">✓</span><span>ALL CLUES REVEALED</span>' : '<span class="plus">+</span><span>REVEAL NEXT CLUE</span><span class="keyboard-hint">ENTER ↗</span>';
    $('#guess-input').disabled = state.solved;
    const list = $('#clue-list'); list.replaceChildren();
    for (let i = 0; i < 8; i++) {
      const row = document.createElement('li'); row.className = 'clue-row';
      row.innerHTML = `<span class="clue-index">${String(i + 1).padStart(2, '0')}</span><span class="clue-text ${i < state.revealed ? 'shown' : 'concealed'}">${i < state.revealed ? puzzle.clues[i] : '?????'}</span><span class="clue-points">${i < state.revealed ? '✳' : '—'}</span>`;
      list.append(row);
    }
    const satellites = $('#satellites'); satellites.replaceChildren();
    for (let i = 0; i < state.revealed; i++) {
      const node = document.createElement('div'); const [x,y] = positions[i];
      node.className = 'satellite'; node.style.left = `${x}%`; node.style.top = `${y}%`;
      node.innerHTML = `<span class="satellite-num">${String(i + 1).padStart(2, '0')}</span><span>${puzzle.clues[i]}</span>`;
      satellites.append(node);
    }
    if (state.solved) showResult();
  }
  function showResult() {
    const panel = $('#result-panel'); panel.classList.remove('hidden');
    panel.innerHTML = `<div class="result-top"><div><div class="date-line">${state.correct ? 'NICE ORBIT.' : 'PUZZLE COMPLETE.'}</div><h2>${state.correct ? 'You found the center.' : `The answer was ${puzzle.answer}.`}</h2></div><div class="total-score"><span>TOTAL SCORE</span><strong>${state.score}</strong></div></div><p class="answer-line">Find the deliberately deceptive clue for a 50 point bonus.</p><div class="red-herring-options">${puzzle.clues.map((clue,i)=>`<button class="red-option" data-index="${i}" ${state.redGuess !== null ? 'disabled' : ''}>${String(i+1).padStart(2,'0')} ${clue}</button>`).join('')}</div>`;
    panel.querySelectorAll('.red-option').forEach(button => button.addEventListener('click', () => { state.redGuess = Number(button.dataset.index); if (state.redGuess === puzzle.redHerring) state.score += 50; save(); render(); }));
  }
  $('#new-puzzle-button').addEventListener('click', () => {
    const nextIndex = (puzzle.index + 1) % puzzles.length;
    window.location.href = `${window.location.pathname}?puzzle=${nextIndex}`;
  });
  $('#reveal-button').addEventListener('click', () => {
    if (state.solved || state.revealed >= 8) return;
    state.revealed++;
    const points = Math.floor(100 / 2 ** Math.max(0, state.revealed - 1));
    $('#feedback').innerHTML = `Clue ${state.revealed}: <b>${puzzle.clues[state.revealed - 1]}</b>. Guess now for <b>${points}</b> points.`;
    save(); render();
  });
  $('#guess-form').addEventListener('submit', event => {
    event.preventDefault();
    if (state.solved) return;
    const guess = $('#guess-input').value.trim().toUpperCase();
    if (!guess) { $('#feedback').textContent = 'Type a guess first.'; return; }
    if (guess === puzzle.answer) {
      state.solved = true; state.correct = true;
      state.revealed = Math.max(1, state.revealed);
      state.score = Math.floor(100 / 2 ** Math.max(0, state.revealed - 1));
      $('#feedback').textContent = 'That’s the word. Find the red herring below.';
    } else $('#feedback').textContent = 'Not quite. Try another word or reveal a clue.';
    save(); render();
  });
  $('#how-button').addEventListener('click', () => $('#how-dialog').showModal());
  $('.dialog-close').addEventListener('click', () => $('#how-dialog').close());
  render();
})();
