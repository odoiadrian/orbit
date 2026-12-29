<<<<<<< HEAD
const $ = (selector) => document.querySelector(selector);
const requestedPuzzle = new URLSearchParams(location.search).get("puzzle");
const puzzle = puzzleForDate(new Date(), requestedPuzzle === null ? null : Number(requestedPuzzle));
const localDate = (date) => date.getFullYear() + '-' + String(date.getMonth()+1).padStart(2,'0') + '-' + String(date.getDate()).padStart(2,'0');
const key = 'orbit:' + localDate(new Date()) + ':' + puzzle.index;
const saved = JSON.parse(localStorage.getItem(key) || 'null');
const state = saved || { revealed: 0, solved: false, correct: false, redGuess: null, score: 0 };
const positions = [[50,8],[82,24],[89,59],[69,84],[30,84],[10,57],[18,25],[50,50]];
const stage = $('#orbit-stage');

$('#puzzle-number').textContent = String(puzzle.number).padStart(3, '0');
$('#today-date').textContent = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date()).toUpperCase();
$('#streak').textContent = localStorage.getItem('orbit-streak') || '0';

function save() { localStorage.setItem(key, JSON.stringify(state)); }
function render() {
  $('#revealed-count').textContent = state.revealed;
  const points = Math.floor(100 / 2 ** Math.max(0, state.revealed - 1));
  $('#potential').textContent = state.solved ? state.score : points;
  $('#live-points').textContent = points;
  $('#empty-state').classList.toggle('hidden', state.revealed > 0);
  $('#core-label').innerHTML = state.solved ? puzzle.answer : 'YOUR<br>GUESS';
  $('#core-label').classList.toggle('answer', state.solved);
  $('#reveal-button').disabled = state.revealed >= 8 || state.solved;
  $('#reveal-button').innerHTML = state.solved ? '<span class="plus">✓</span><span>ORBIT COMPLETE</span>' : state.revealed >= 8 ? '<span class="plus">✓</span><span>ALL CLUES REVEALED</span>' : `<span class="plus">+</span><span>REVEAL NEXT CLUE</span><span class="keyboard-hint">ENTER ↗</span>`;
  $('#guess-input').disabled = state.solved;
  $('#guess-input').placeholder = state.solved ? 'Puzzle complete' : 'Type a word…';
  const list = $('#clue-list'); list.replaceChildren();
  for (let i=0; i<8; i++) {
    const li = document.createElement('li'); li.className = 'clue-row';
    li.innerHTML = `<span class="clue-index">${String(i+1).padStart(2,'0')}</span><span class="clue-text ${i < state.revealed ? 'shown' : 'concealed'}">${i < state.revealed ? puzzle.clues[i] : '?????'}</span><span class="clue-points">${i < state.revealed ? '✳' : '—'}</span>`;
    list.append(li);
  }
  const nodes = $('#satellites'); nodes.replaceChildren();
  for (let i=0; i<state.revealed; i++) {
    const [x,y] = positions[i]; const chip = document.createElement('div');
    chip.className = `satellite ${state.solved && i === puzzle.redHerring ? 'deceptive' : ''}`;
    chip.style.left = `${x}%`; chip.style.top = `${y}%`; chip.style.setProperty('--delay', `${i*60}ms`);
    chip.innerHTML = `<span class="satellite-num">${String(i+1).padStart(2,'0')}</span><span>${puzzle.clues[i]}</span>`; nodes.append(chip);
  }
  if (state.solved) showResult();
}
function showResult() {
  const result = $('#result-panel'); result.classList.remove('hidden');
  const bonusDone = state.redGuess !== null;
  result.innerHTML = `<div class="result-top"><div><div class="date-line">${state.correct ? 'NICE ORBIT.' : 'PUZZLE COMPLETE.'}</div><h2>${state.correct ? 'You found the center.' : `The answer was ${puzzle.answer}.`}</h2></div><div class="total-score"><span>TOTAL SCORE</span><strong>${state.score}</strong></div></div><p class="answer-line">The hidden word was <strong>${puzzle.answer}</strong>. Which clue was deliberately deceptive?</p><div class="red-herring-options">${puzzle.clues.map((clue,i)=>`<button class="red-option ${state.redGuess===i?'selected':''} ${bonusDone&&i===puzzle.redHerring?'correct':''}" data-index="${i}" ${bonusDone?'disabled':''}><span>${String(i+1).padStart(2,'0')}</span>${clue}${bonusDone&&i===puzzle.redHerring?'<b>+50</b>':''}</button>`).join('')}</div><div class="share-row"><span>${bonusDone ? `${state.redGuess===puzzle.redHerring?'RED HERRING FOUND +50':'NO BONUS THIS TIME'} · ${state.score} POINTS` : 'BONUS ROUND · FIND THE RED HERRING FOR +50'}</span><button id="share-button">SHARE RESULT ↗</button></div>`;
  result.querySelectorAll('.red-option').forEach(button=>button.addEventListener('click',()=>{state.redGuess=Number(button.dataset.index);if(state.redGuess===puzzle.redHerring)state.score+=50;save();render();}));
  $('#share-button').addEventListener('click', async()=>{const text=`ORBIT #${String(puzzle.number).padStart(3,'0')}\n${'🟢'.repeat(Math.max(1,Math.ceil(state.score/25)))} ${state.score} points\nCan you find the word at the center?`;try{await navigator.clipboard.writeText(text);$('#share-button').textContent='COPIED ✓';}catch{ $('#share-button').textContent=text; }});
}
$('#guess-form').addEventListener('submit',(event)=>{event.preventDefault();if(state.solved)return;const guess=$('#guess-input').value.trim().toUpperCase();if(!guess)return; if(guess===puzzle.answer){state.solved=true;state.correct=true;state.score=Math.floor(100/2**Math.max(0,state.revealed-1));state.revealed=Math.max(1,state.revealed);const yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);const previous=localDate(yesterday);localStorage.setItem('orbit-streak',String(localStorage.getItem('orbit:last-play')===previous?Number(localStorage.getItem('orbit-streak')||0)+1:1));localStorage.setItem('orbit:last-play',localDate(new Date()));$('#feedback').textContent='That’s the word. Now find the red herring.';save();render();}else{$('#feedback').textContent='Not quite. Try another word or reveal a clue.';$('#guess-input').classList.add('shake');setTimeout(()=>$('#guess-input').classList.remove('shake'),350);}});
$('#how-button').addEventListener('click',()=>$('#how-dialog').showModal());
$('.dialog-close').addEventListener('click',()=>$('#how-dialog').close());
$('#how-dialog').addEventListener('click',(event)=>{if(event.target===$('#how-dialog'))$('#how-dialog').close();});
document.addEventListener('keydown',(event)=>{if(event.key==='Enter'&&document.activeElement!==$('#guess-input')&&!state.solved)$('#reveal-button').click();});
=======
const $ = (selector) => document.querySelector(selector);
const requestedPuzzle = new URLSearchParams(location.search).get('puzzle');
const puzzle = puzzleForDate(new Date(), requestedPuzzle === null ? null : Number(requestedPuzzle));
const localDate = (date) => date.getFullYear() + '-' + String(date.getMonth()+1).padStart(2,'0') + '-' + String(date.getDate()).padStart(2,'0');
const key = 'orbit:' + localDate(new Date()) + ':' + puzzle.index;
const saved = JSON.parse(localStorage.getItem(key) || 'null');
const state = saved || { revealed: 0, solved: false, correct: false, redGuess: null, score: 0 };
const positions = [[50,8],[82,24],[89,59],[69,84],[30,84],[10,57],[18,25],[50,50]];
const stage = $('#orbit-stage');

$('#puzzle-number').textContent = String(puzzle.number).padStart(3, '0');
$('#today-date').textContent = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date()).toUpperCase();
$('#streak').textContent = localStorage.getItem('orbit-streak') || '0';

function save() { localStorage.setItem(key, JSON.stringify(state)); }
function render() {
  $('#revealed-count').textContent = state.revealed;
  const points = Math.floor(100 / 2 ** Math.max(0, state.revealed - 1));
  $('#potential').textContent = state.solved ? state.score : points;
  $('#live-points').textContent = points;
  $('#empty-state').classList.toggle('hidden', state.revealed > 0);
  $('#core-label').innerHTML = state.solved ? puzzle.answer : 'YOUR<br>GUESS';
  $('#core-label').classList.toggle('answer', state.solved);
  $('#reveal-button').disabled = state.revealed >= 8 || state.solved;
  $('#reveal-button').innerHTML = state.solved ? '<span class="plus">✓</span><span>ORBIT COMPLETE</span>' : state.revealed >= 8 ? '<span class="plus">✓</span><span>ALL CLUES REVEALED</span>' : `<span class="plus">+</span><span>REVEAL NEXT CLUE</span><span class="keyboard-hint">ENTER ↗</span>`;
  $('#guess-input').disabled = state.solved;
  $('#guess-input').placeholder = state.solved ? 'Puzzle complete' : 'Type a word…';
  const list = $('#clue-list'); list.replaceChildren();
  for (let i=0; i<8; i++) {
    const li = document.createElement('li'); li.className = 'clue-row';
    li.innerHTML = `<span class="clue-index">${String(i+1).padStart(2,'0')}</span><span class="clue-text ${i < state.revealed ? 'shown' : 'concealed'}">${i < state.revealed ? puzzle.clues[i] : '?????'}</span><span class="clue-points">${i < state.revealed ? '✳' : '—'}</span>`;
    list.append(li);
  }
  const nodes = $('#satellites'); nodes.replaceChildren();
  for (let i=0; i<state.revealed; i++) {
    const [x,y] = positions[i]; const chip = document.createElement('div');
    chip.className = `satellite ${state.solved && i === puzzle.redHerring ? 'deceptive' : ''}`;
    chip.style.left = `${x}%`; chip.style.top = `${y}%`; chip.style.setProperty('--delay', `${i*60}ms`);
    chip.innerHTML = `<span class="satellite-num">${String(i+1).padStart(2,'0')}</span><span>${puzzle.clues[i]}</span>`; nodes.append(chip);
  }
  if (state.solved) showResult();
}
function showResult() {
  const result = $('#result-panel'); result.classList.remove('hidden');
  const bonusDone = state.redGuess !== null;
  result.innerHTML = `<div class="result-top"><div><div class="date-line">${state.correct ? 'NICE ORBIT.' : 'PUZZLE COMPLETE.'}</div><h2>${state.correct ? 'You found the center.' : `The answer was ${puzzle.answer}.`}</h2></div><div class="total-score"><span>TOTAL SCORE</span><strong>${state.score}</strong></div></div><p class="answer-line">The hidden word was <strong>${puzzle.answer}</strong>. Which clue was deliberately deceptive?</p><div class="red-herring-options">${puzzle.clues.map((clue,i)=>`<button class="red-option ${state.redGuess===i?'selected':''} ${bonusDone&&i===puzzle.redHerring?'correct':''}" data-index="${i}" ${bonusDone?'disabled':''}><span>${String(i+1).padStart(2,'0')}</span>${clue}${bonusDone&&i===puzzle.redHerring?'<b>+50</b>':''}</button>`).join('')}</div><div class="share-row"><span>${bonusDone ? `${state.redGuess===puzzle.redHerring?'RED HERRING FOUND +50':'NO BONUS THIS TIME'} · ${state.score} POINTS` : 'BONUS ROUND · FIND THE RED HERRING FOR +50'}</span><button id="share-button">SHARE RESULT ↗</button></div>`;
  result.querySelectorAll('.red-option').forEach(button=>button.addEventListener('click',()=>{state.redGuess=Number(button.dataset.index);if(state.redGuess===puzzle.redHerring)state.score+=50;save();render();}));
  $('#share-button').addEventListener('click', async()=>{const text=`ORBIT #${String(puzzle.number).padStart(3,'0')}\n${'🟢'.repeat(Math.max(1,Math.ceil(state.score/25)))} ${state.score} points\nCan you find the word at the center?`;try{await navigator.clipboard.writeText(text);$('#share-button').textContent='COPIED ✓';}catch{ $('#share-button').textContent=text; }});
}
$('#new-puzzle-button').addEventListener('click',()=>{const next=(puzzle.index+1)%puzzles.length;localStorage.removeItem(key);location.href='?puzzle='+next;});
$('#reveal-button').addEventListener('click',()=>{if(state.revealed>=8||state.solved)return;state.revealed++;const points=Math.floor(100/2**Math.max(0,state.revealed-1));$('#feedback').innerHTML='Clue '+state.revealed+': <b>'+puzzle.clues[state.revealed-1]+'</b>. Guess now for <b>'+points+'</b> points.';save();render();});
$('#guess-form').addEventListener('submit',(event)=>{event.preventDefault();if(state.solved)return;const guess=$('#guess-input').value.trim().toUpperCase();if(!guess)return; if(guess===puzzle.answer){state.solved=true;state.correct=true;state.score=Math.floor(100/2**Math.max(0,state.revealed-1));state.revealed=Math.max(1,state.revealed);const yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);const previous=localDate(yesterday);localStorage.setItem('orbit-streak',String(localStorage.getItem('orbit:last-play')===previous?Number(localStorage.getItem('orbit-streak')||0)+1:1));localStorage.setItem('orbit:last-play',localDate(new Date()));$('#feedback').textContent='That’s the word. Now find the red herring.';save();render();}else{$('#feedback').textContent='Not quite. Try another word or reveal a clue.';$('#guess-input').classList.add('shake');setTimeout(()=>$('#guess-input').classList.remove('shake'),350);}});
$('#how-button').addEventListener('click',()=>$('#how-dialog').showModal());
$('.dialog-close').addEventListener('click',()=>$('#how-dialog').close());
$('#how-dialog').addEventListener('click',(event)=>{if(event.target===$('#how-dialog'))$('#how-dialog').close();});
document.addEventListener('keydown',(event)=>{if(event.key==='Enter'&&document.activeElement!==$('#guess-input')&&!state.solved)$('#reveal-button').click();});
>>>>>>> a1b4ba4951c8754cb8660e86b60d134a11e67f38
render();







  const nextPuzzle = (puzzle.index + 1) % puzzles.length;
  localStorage.removeItem(key);
  location.href = '?puzzle=' + nextPuzzle;
});
  if (state.revealed >= 8 || state.solved) return;
  state.revealed += 1;
  const points = Math.floor(100 / 2 ** Math.max(0, state.revealed - 1));
  $('#feedback').innerHTML = 'Clue ' + state.revealed + ': <b>' + puzzle.clues[state.revealed - 1] + '</b>. Guess now for <b>' + points + '</b> points.';
  save();
  render();$('#new-puzzle-button').addEventListener('click', () => {
  const nextPuzzle = (puzzle.index + 1) % puzzles.length;
  localStorage.removeItem(key);
  location.href = '?puzzle=' + nextPuzzle;
});
$('#reveal-button').addEventListener('click', () => {
  if (state.revealed >= 8 || state.solved) return;
  state.revealed += 1;
  const points = Math.floor(100 / 2 ** Math.max(0, state.revealed - 1));
  $('#feedback').innerHTML = 'Clue ' + state.revealed + ': <b>' + puzzle.clues[state.revealed - 1] + '</b>. Guess now for <b>' + points + '</b> points.';
  save();
  render();
});
$('#new-puzzle-button').addEventListener('click', () => {
  const nextPuzzle = (puzzle.index + 1) % puzzles.length;
  localStorage.removeItem(key);
  location.href = '?puzzle=' + nextPuzzle;
});
$('#reveal-button').addEventListener('click', () => {
  if (state.revealed >= 8 || state.solved) return;
  state.revealed += 1;
  const points = Math.floor(100 / 2 ** Math.max(0, state.revealed - 1));
  $('#feedback').innerHTML = 'Clue ' + state.revealed + ': <b>' + puzzle.clues[state.revealed - 1] + '</b>. Guess now for <b>' + points + '</b> points.';
  save();
  render();
});
