/* script.js
   README (short):
   - Purpose: Provide game logic, UI bindings, AI (Minimax), persistence and accessibility.
   - Configuration (editable via UI and saved in localStorage):
     - mode: "single" | "local" (select element #modeSelect)
     - difficulty: "easy" | "medium" | "hard" (#difficultySelect)
     - playerSymbol: "X" | "O" (#playerSymbolSelect)
     - playerStarts: boolean (#playerStarts checkbox)
     - soundOn: boolean (#soundToggle checkbox)
   - Persistence: wins/losses/draws + last settings stored in localStorage under 't3_stats' and 't3_settings'.
   - Extra features:
     - Undo button (#undoBtn) undoes last move(s) while the game is still active.
     - Export stats (#exportStatsBtn) copies stats JSON to clipboard.
   - How to use:
     - Arrow keys move selection in the grid. Enter places your mark.
     - Start/Restart / Undo / Toggle sound / choose difficulty via UI.
*/

/* ============================
   Utility & Constants
   ============================ */
const WIN_COMBINATIONS = [
  [0,1,2],[3,4,5],[6,7,8],
  [0,3,6],[1,4,7],[2,5,8],
  [0,4,8],[2,4,6]
];

const LS_STATS_KEY = 't3_stats';
const LS_SETTINGS_KEY = 't3_settings';

/* ============================
   State
   ============================ */
let state = {
  board: Array(9).fill(null),   // 'X' | 'O' | null
  currentPlayer: 'X',
  humanSymbol: 'X',
  aiSymbol: 'O',
  mode: 'single',               // 'single' or 'local'
  difficulty: 'hard',           // 'easy' 'medium' 'hard'
  playerStarts: true,
  running: false,
  winner: null,                 // 'X' | 'O' | 'draw' | null
  winningCombo: null,
  lastMoves: [],                // for undo: array of {idx, symbol}
  soundOn: true,
  selectedIndex: 4              // keyboard selection index
};

/* Stats persisted */
let stats = {
  wins: 0,      // human wins vs AI or player1 wins in local
  losses: 0,    // human losses vs AI or player1 losses
  draws: 0
};

/* ============================
   DOM
   ============================ */
const boardEl = document.getElementById('board');
const currentPlayerEl = document.getElementById('currentPlayer');
const statusTextEl = document.getElementById('statusText');
const winsEl = document.getElementById('wins');
const lossesEl = document.getElementById('losses');
const drawsEl = document.getElementById('draws');

const modeSelect = document.getElementById('modeSelect');
const difficultySelect = document.getElementById('difficultySelect');
const playerSymbolSelect = document.getElementById('playerSymbolSelect');
const playerStartsCheckbox = document.getElementById('playerStarts');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const undoBtn = document.getElementById('undoBtn');
const soundToggle = document.getElementById('soundToggle');
const exportStatsBtn = document.getElementById('exportStatsBtn');

/* ============================
   Audio (WebAudio tone-based, small & dependency-free)
   ============================ */
const audioCtx = (typeof AudioContext !== 'undefined') ? new AudioContext() : null;
function playTone(freq=440, time=0.06, type='sine'){
  if(!audioCtx || !state.soundOn) return;
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.value = 0.0001;
  o.connect(g);
  g.connect(audioCtx.destination);
  const now = audioCtx.currentTime;
  g.gain.linearRampToValueAtTime(0.12, now + 0.005);
  o.start(now);
  g.gain.exponentialRampToValueAtTime(0.0001, now + time);
  o.stop(now + time + 0.02);
}

/* sound wrappers */
function sPlace(){ playTone(880, 0.06, 'triangle') }
function sWin(){ playTone(520, 0.18, 'sine'); setTimeout(()=>playTone(660,0.12,'sine'),120) }
function sDraw(){ playTone(320, 0.16, 'sine') }

/* ============================
   Initialization & Rendering
   ============================ */

function createBoardElements(){
  boardEl.innerHTML = '';
  for(let i=0;i<9;i++){
    const btn = document.createElement('button');
    btn.className = 'cell';
    btn.setAttribute('role','gridcell');
    btn.setAttribute('aria-label', `Cell ${i+1}`);
    btn.setAttribute('data-index', i);
    btn.setAttribute('tabindex', '-1');
    // inner element to host mark
    const mark = document.createElement('span');
    mark.className = 'mark';
    btn.appendChild(mark);
    // event
    btn.addEventListener('click', onCellClick);
    btn.addEventListener('keydown', onCellKeydown);
    boardEl.appendChild(btn);
  }
}

/* Initialize from saved settings / stats */
function loadFromStorage(){
  try{
    const savedStats = JSON.parse(localStorage.getItem(LS_STATS_KEY));
    if(savedStats){
      stats = Object.assign(stats, savedStats);
    }
    const savedSettings = JSON.parse(localStorage.getItem(LS_SETTINGS_KEY));
    if(savedSettings){
      state = Object.assign(state, savedSettings);
    }
  }catch(e){ /* ignore parse errors */ }
  // apply to DOM controls
  modeSelect.value = state.mode;
  difficultySelect.value = state.difficulty;
  playerSymbolSelect.value = state.humanSymbol;
  playerStartsCheckbox.checked = !!state.playerStarts;
  soundToggle.checked = !!state.soundOn;
}

/* Save settings & stats */
function persist(){
  localStorage.setItem(LS_STATS_KEY, JSON.stringify(stats));
  const settings = {
    mode: state.mode,
    difficulty: state.difficulty,
    humanSymbol: state.humanSymbol,
    aiSymbol: state.aiSymbol,
    playerStarts: state.playerStarts,
    soundOn: state.soundOn
  };
  localStorage.setItem(LS_SETTINGS_KEY, JSON.stringify(settings));
}

/* Render UI from state */
function render(){
  // update cells
  const cells = boardEl.querySelectorAll('.cell');
  cells.forEach((cell, idx)=>{
    const markEl = cell.querySelector('.mark');
    const val = state.board[idx];
    cell.classList.remove('x','o','placed','win');
    cell.removeAttribute('aria-pressed');
    cell.setAttribute('tabindex', '-1');
    markEl.textContent = '';
    if(val){
      cell.classList.add(val.toLowerCase());
      cell.classList.add('placed');
      markEl.textContent = val;
      cell.setAttribute('aria-pressed','true');
    }
    if(state.winningCombo && state.winningCombo.includes(idx)){
      cell.classList.add('win');
    }
    // selected index highlight for keyboard focus
    if(idx === state.selectedIndex && !state.running){
      // when not running, still show selection on focusable board
    }
  });

  // update status text & current player
  if(!state.running){
    statusTextEl.textContent = 'Press Start to begin';
    currentPlayerEl.textContent = '—';
  } else if(state.winner){
    if(state.winner === 'draw'){
      statusTextEl.textContent = 'It\'s a draw';
      currentPlayerEl.textContent = '—';
    } else {
      statusTextEl.textContent = (state.winner === state.humanSymbol) ? 'You win!' : (state.winner === state.aiSymbol && state.mode === 'single') ? 'AI wins' : `${state.winner} wins`;
      currentPlayerEl.textContent = '—';
    }
  } else {
    statusTextEl.textContent = (state.mode === 'single' && state.currentPlayer === state.aiSymbol) ? 'AI thinking...' : 'Your turn';
    currentPlayerEl.textContent = state.currentPlayer;
  }

  // scoreboard
  winsEl.textContent = stats.wins;
  lossesEl.textContent = stats.losses;
  drawsEl.textContent = stats.draws;

  // show/hide difficulty for local mode
  difficultySelect.disabled = (state.mode === 'local');
  playerSymbolSelect.disabled = (state.mode === 'local');

  // aria focus management: set tabindex=0 for selectedIndex if running
  const allCells = Array.from(boardEl.querySelectorAll('.cell'));
  allCells.forEach((c) => c.setAttribute('tabindex','-1'));
  if(state.running){
    const sel = allCells[state.selectedIndex];
    if(sel){
      sel.setAttribute('tabindex','0');
      sel.focus({preventScroll:true});
    }
  } else {
    // focus board container so arrow keys still work
    boardEl.setAttribute('tabindex','0');
    boardEl.focus({preventScroll:true});
  }
}

/* ============================
   Game flow functions
   ============================ */

function startGame(){
  // Reset board and state for a new game
  state.board = Array(9).fill(null);
  state.winner = null;
  state.winningCombo = null;
  state.lastMoves = [];
  state.running = true;

  // set player/AI symbols from settings
  state.humanSymbol = (playerSymbolSelect.value === 'X') ? 'X' : 'O';
  state.aiSymbol = (state.humanSymbol === 'X') ? 'O' : 'X';
  state.mode = modeSelect.value;
  state.difficulty = difficultySelect.value;
  state.playerStarts = !!playerStartsCheckbox.checked;
  state.soundOn = !!soundToggle.checked;
  state.selectedIndex = 4;

  // who starts
  if(state.mode === 'local'){
    state.currentPlayer = 'X';
  } else {
    // single player
    state.currentPlayer = state.playerStarts ? state.humanSymbol : state.aiSymbol;
  }

  persist();
  render();

  // If AI starts, trigger AI move
  if(state.mode === 'single' && state.currentPlayer === state.aiSymbol){
    setTimeout(()=> aiTurn(), 250);
  }
}

function resetGame(){
  // restart current game but preserve stats and settings
  startGame();
}

/* Make a human move at index if valid */
function makeMove(idx){
  if(!state.running) return false;
  if(state.board[idx] !== null) return false;
  if(state.winner) return false;

  // If single-player, ensure it's human's turn
  if(state.mode === 'single' && state.currentPlayer !== state.humanSymbol) return false;

  // Place
  state.board[idx] = state.currentPlayer;
  state.lastMoves.push({idx, symbol: state.currentPlayer});
  animatePlace(idx);
  if(state.soundOn) sPlace();

  // Check for win/draw
  const result = checkForWinner(state.board);
  if(result){
    endGame(result);
    return true;
  }

  // Switch player
  switchTurn();
  render();

  // If AI and single-player, schedule AI move
  if(state.mode === 'single' && state.currentPlayer === state.aiSymbol){
    // slight delay for UX
    setTimeout(()=> aiTurn(), 300);
  }
  return true;
}

/* Switch current player */
function switchTurn(){
  state.currentPlayer = (state.currentPlayer === 'X') ? 'O' : 'X';
  render();
}

/* End game with result: {winner: 'X'|'O'|'draw', combo: [idx,..] || null} */
function endGame(result){
  state.running = false;
  if(result.winner === 'draw'){
    state.winner = 'draw';
    state.winningCombo = null;
    stats.draws += 1;
    if(state.soundOn) sDraw();
  } else {
    state.winner = result.winner;
    state.winningCombo = result.combo;
    // update stats: human wins vs AI (or in local we treat X as player1/human)
    if(state.mode === 'single'){
      if(result.winner === state.humanSymbol) stats.wins += 1;
      else stats.losses += 1;
    } else {
      // local: attribute wins to 'wins' only if current winner matches humanSymbol
      // here we treat "wins" as player1 wins for scoreboard simplicity (consistent across sessions)
      if(result.winner === state.humanSymbol) stats.wins += 1;
      else if(result.winner === state.aiSymbol) stats.losses += 1;
    }
    if(state.soundOn) sWin();
  }
  persist();
  render();
}

/* Check winner or draw; returns object or null */
function checkForWinner(board){
  for(const combo of WIN_COMBINATIONS){
    const [a,b,c] = combo;
    if(board[a] && board[a] === board[b] && board[a] === board[c]){
      return {winner: board[a], combo};
    }
  }
  if(board.every(Boolean)) return {winner:'draw', combo:null};
  return null;
}

/* ============================
   AI (Minimax)
   ============================ */

/* Determine AI move based on difficulty */
function aiTurn(){
  if(!state.running) return;
  // slight "thinking"
  render();
  // difficulty behavior
  const diff = state.difficulty;
  if(diff === 'easy'){
    return performRandomMove();
  } else if(diff === 'medium'){
    // 60% optimal vs 40% random
    if(Math.random() < 0.6) return performMinimaxMove();
    else return performRandomMove();
  } else {
    return performMinimaxMove();
  }
}

/* perform a random legal move */
function performRandomMove(){
  const empty = state.board.map((v,i)=>v===null?i:null).filter(v=>v!==null);
  if(!empty.length) return;
  const idx = empty[Math.floor(Math.random()*empty.length)];
  state.board[idx] = state.aiSymbol;
  state.lastMoves.push({idx, symbol: state.aiSymbol});
  animatePlace(idx);
  if(state.soundOn) sPlace();
  const res = checkForWinner(state.board);
  if(res){ endGame(res); return; }
  switchTurn();
}

/* perform optimal minimax move */
function performMinimaxMove(){
  const best = minimax(state.board.slice(), state.aiSymbol, state.aiSymbol);
  // best.index holds move
  if(best && typeof best.index === 'number'){
    state.board[best.index] = state.aiSymbol;
    state.lastMoves.push({idx: best.index, symbol: state.aiSymbol});
    animatePlace(best.index);
    if(state.soundOn) sPlace();
  } else {
    // fallback random
    performRandomMove();
    return;
  }
  const res = checkForWinner(state.board);
  if(res){ endGame(res); return; }
  switchTurn();
}

/* Minimax algorithm
   Returns object {score, index}
   Scores: +10 for ai win, -10 for human win, 0 draw
*/
function minimax(board, player, aiPlayer){
  // player: who's moving this turn in simulation
  const huPlayer = state.humanSymbol;
  const avail = board.map((v,i)=>v===null?i:null).filter(v=>v!==null);

  const winnerCheck = checkForWinner(board);
  if(winnerCheck){
    if(winnerCheck.winner === aiPlayer) return {score: 10};
    if(winnerCheck.winner === huPlayer) return {score: -10};
    if(winnerCheck.winner === 'draw') return {score: 0};
  }

  const moves = [];
  for(const i of avail){
    const move = {index: i};
    board[i] = player;

    const nextPlayer = (player === 'X') ? 'O' : 'X';
    const result = minimax(board, nextPlayer, aiPlayer);
    move.score = result.score;

    // undo
    board[i] = null;
    moves.push(move);
  }

  // if it's aiPlayer's turn in this frame, maximize; otherwise minimize
  const isMaximizing = (player === aiPlayer);
  let bestMove;
  if(isMaximizing){
    let bestScore = -Infinity;
    for(const m of moves){
      if(m.score > bestScore){ bestScore = m.score; bestMove = m; }
    }
  } else {
    let bestScore = Infinity;
    for(const m of moves){
      if(m.score < bestScore){ bestScore = m.score; bestMove = m; }
    }
  }
  return bestMove || {score:0};
}

/* ============================
   Interaction & Events
   ============================ */

function onCellClick(e){
  const idx = Number(e.currentTarget.getAttribute('data-index'));
  // if running & it's player's turn
  if(state.mode === 'single' && state.currentPlayer !== state.humanSymbol) return;
  if(state.board[idx] !== null) return;
  makeMove(idx);
  render();
}

function onCellKeydown(e){
  // prevents accidental spacebar scroll
  if(e.key === ' '){ e.preventDefault(); }
}

/* Keyboard navigation on board (arrow keys + enter) */
boardEl.addEventListener('keydown', (e) => {
  if(!state.running) return;
  const idx = state.selectedIndex;
  if(typeof idx !== 'number') return;
  const row = Math.floor(idx / 3);
  const col = idx % 3;

  switch(e.key){
    case 'ArrowUp': {
      e.preventDefault();
      const newRow = (row + 2) % 3;
      state.selectedIndex = newRow * 3 + col;
      render();
      break;
    }
    case 'ArrowDown': {
      e.preventDefault();
      const newRow = (row + 1) % 3;
      state.selectedIndex = newRow * 3 + col;
      render();
      break;
    }
    case 'ArrowLeft': {
      e.preventDefault();
      const newCol = (col + 2) % 3;
      state.selectedIndex = row * 3 + newCol;
      render();
      break;
    }
    case 'ArrowRight': {
      e.preventDefault();
      const newCol = (col + 1) % 3;
      state.selectedIndex = row * 3 + newCol;
      render();
      break;
    }
    case 'Enter': {
      e.preventDefault();
      // try to place
      makeMove(state.selectedIndex);
      break;
    }
    default: break;
  }
});

/* Global hotkeys for accessibility */
document.addEventListener('keydown', (e) => {
  // If board not focused and game running, allow arrow navigation by focusing the board
  if(e.key === 'Tab') return;
  // If board has focus, above listener handles it
});

/* Control bindings */
startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', resetGame);

modeSelect.addEventListener('change', (e) => {
  state.mode = e.target.value;
  persist();
  render();
});

difficultySelect.addEventListener('change', (e) => {
  state.difficulty = e.target.value;
  persist();
});

playerSymbolSelect.addEventListener('change', (e) => {
  state.humanSymbol = e.target.value;
  state.aiSymbol = (state.humanSymbol === 'X') ? 'O' : 'X';
  persist();
});

playerStartsCheckbox.addEventListener('change', (e) => {
  state.playerStarts = e.target.checked;
  persist();
});

soundToggle.addEventListener('change', (e) => {
  state.soundOn = e.target.checked;
  // resume context on some browsers if needed
  if(state.soundOn && audioCtx && audioCtx.state === 'suspended'){
    audioCtx.resume();
  }
  persist();
});

undoBtn.addEventListener('click', handleUndo);

exportStatsBtn.addEventListener('click', async () => {
  const payload = {
    stats,
    settings: {
      mode: state.mode,
      difficulty: state.difficulty,
      humanSymbol: state.humanSymbol,
      playerStarts: state.playerStarts
    },
    timestamp: new Date().toISOString()
  };
  try{
    await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
    statusTextEl.textContent = 'Stats copied to clipboard';
  }catch(e){
    statusTextEl.textContent = 'Unable to copy (clipboard permission)';
  }
});

/* Undo behavior:
   - If game not over and there are moves, undo last move.
   - In single-player mode, undo both last AI and last human move if last was AI to return to player's turn.
   - Only allowed while game is running.
*/
function handleUndo(){
  if(state.lastMoves.length === 0) return;
  if(!state.running) return;
  // pop last move
  const last = state.lastMoves.pop();
  state.board[last.idx] = null;

  // If single and last was AI, also undo human move (so player gets to try different move)
  if(state.mode === 'single' && last.symbol === state.aiSymbol){
    const prev = state.lastMoves.pop();
    if(prev){
      state.board[prev.idx] = null;
    }
    state.currentPlayer = state.humanSymbol;
  } else {
    // else switch back currentPlayer
    state.currentPlayer = last.symbol;
  }
  state.winner = null;
  state.winningCombo = null;
  render();
}

/* Animation helper for placing mark: add class and slight delay */
function animatePlace(idx){
  const cell = boardEl.querySelector(`.cell[data-index="${idx}"]`);
  if(!cell) return;
  requestAnimationFrame(() => {
    const mark = cell.querySelector('.mark');
    // small delay for nice pop
    setTimeout(()=> {
      cell.classList.add('placed');
      if(state.board[idx]) cell.classList.add(state.board[idx].toLowerCase());
      mark.textContent = state.board[idx];
    }, 10);
  });
}

/* ============================
   Boot
   ============================ */
(function boot(){
  createBoardElements();
  loadFromStorage();
  render();

  // attach click on board to focus for keyboard navigation
  boardEl.addEventListener('click', () => {
    boardEl.focus();
  });

  // ensure accessible initial focus
  boardEl.setAttribute('tabindex', '0');

  // small guidance: start game automatically if there are saved settings? we let user start manually
})();
