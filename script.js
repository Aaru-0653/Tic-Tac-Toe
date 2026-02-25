// Game State
const state = {
  board: ['', '', '', '', '', '', '', '', ''],
  currentPlayer: 'X',
  gameActive: true,
  scores: { X: 0, O: 0, draws: 0 },
  playerNames: { X: 'Player X', O: 'Player O' },
  vsAI: false,
  aiDifficulty: 'medium',
  soundEnabled: true,
  theme: 'dark'
};

// DOM Elements
const cells = document.querySelectorAll('.cell');
const statusText = document.getElementById('status');
const resetBtn = document.getElementById('resetBtn');
const resetScoreBtn = document.getElementById('resetScoreBtn');
const themeToggle = document.getElementById('themeToggle');
const soundToggle = document.getElementById('soundToggle');
const vsAICheckbox = document.getElementById('vsAI');
const aiDifficultySelect = document.getElementById('aiDifficulty');
const difficultySelect = document.getElementById('difficulty');
const playerXInput = document.getElementById('playerX');
const playerOInput = document.getElementById('playerO');
const scoreXElement = document.getElementById('scoreX');
const scoreOElement = document.getElementById('scoreO');

// Win Conditions
const winConditions = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
  [0, 4, 8], [2, 4, 6]             // diagonals
];

// Sound Effects (using Web Audio API)
const audioContext = new (window.AudioContext || window.webkitAudioContext)();

function playSound(type) {
  if (!state.soundEnabled) return;
  
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  switch (type) {
    case 'move':
      oscillator.frequency.value = 400;
      gainNode.gain.value = 0.1;
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.1);
      break;
    case 'win':
      oscillator.frequency.value = 600;
      gainNode.gain.value = 0.15;
      oscillator.start();
      setTimeout(() => oscillator.frequency.value = 800, 100);
      setTimeout(() => oscillator.frequency.value = 1000, 200);
      oscillator.stop(audioContext.currentTime + 0.3);
      break;
    case 'draw':
      oscillator.frequency.value = 300;
      gainNode.gain.value = 0.1;
      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.2);
      break;
  }
}

// Initialize
function init() {
  loadState();
  updateUI();
  setupEventListeners();
}

function loadState() {
  const saved = localStorage.getItem('tictactoe');
  if (saved) {
    const data = JSON.parse(saved);
    state.scores = data.scores || state.scores;
    state.playerNames = data.playerNames || state.playerNames;
    state.theme = data.theme || state.theme;
    state.soundEnabled = data.soundEnabled !== undefined ? data.soundEnabled : true;
    
    playerXInput.value = state.playerNames.X;
    playerOInput.value = state.playerNames.O;
    
    if (state.theme === 'light') {
      document.body.setAttribute('data-theme', 'light');
      document.querySelector('.moon').classList.add('hidden');
      document.querySelector('.sun').classList.remove('hidden');
    }
    
    if (!state.soundEnabled) {
      document.querySelector('.sound-on').classList.add('hidden');
      document.querySelector('.sound-off').classList.remove('hidden');
    }
  }
}

function saveState() {
  localStorage.setItem('tictactoe', JSON.stringify({
    scores: state.scores,
    playerNames: state.playerNames,
    theme: state.theme,
    soundEnabled: state.soundEnabled
  }));
}

function setupEventListeners() {
  cells.forEach(cell => {
    cell.addEventListener('click', handleCellClick);
  });
  
  resetBtn.addEventListener('click', resetGame);
  resetScoreBtn.addEventListener('click', resetScores);
  themeToggle.addEventListener('click', toggleTheme);
  soundToggle.addEventListener('click', toggleSound);
  vsAICheckbox.addEventListener('change', toggleAI);
  difficultySelect.addEventListener('change', (e) => {
    state.aiDifficulty = e.target.value;
  });
  playerXInput.addEventListener('change', (e) => {
    state.playerNames.X = e.target.value || 'Player X';
    updateScoreboard();
    saveState();
  });
  playerOInput.addEventListener('change', (e) => {
    state.playerNames.O = e.target.value || 'Player O';
    updateScoreboard();
    saveState();
  });
}

function handleCellClick(e) {
  const index = parseInt(e.target.dataset.index);
  
  if (state.board[index] !== '' || !state.gameActive) return;
  
  makeMove(index);
  
  // AI move
  if (state.vsAI && state.gameActive && state.currentPlayer === 'O') {
    setTimeout(() => {
      const aiMove = getAIMove();
      if (aiMove !== -1) {
        makeMove(aiMove);
      }
    }, 500);
  }
}

function makeMove(index) {
  state.board[index] = state.currentPlayer;
  const cell = cells[index];
  cell.textContent = state.currentPlayer;
  cell.classList.add('placed', 'taken', state.currentPlayer.toLowerCase());
  
  playSound('move');
  
  const result = checkGameEnd();
  
  if (!result && state.gameActive) {
    state.currentPlayer = state.currentPlayer === 'X' ? 'O' : 'X';
    updateStatus();
  }
}

function checkGameEnd() {
  // Check for winner
  for (const condition of winConditions) {
    const [a, b, c] = condition;
    if (state.board[a] && state.board[a] === state.board[b] && state.board[a] === state.board[c]) {
      state.gameActive = false;
      highlightWinner(condition);
      state.scores[state.board[a]]++;
      updateStatus(`🎉 ${state.playerNames[state.board[a]]} wins!`, 'winner');
      playSound('win');
      saveState();
      updateScoreboard();
      return 'win';
    }
  }
  
  // Check for draw
  if (!state.board.includes('')) {
    state.gameActive = false;
    state.scores.draws++;
    updateStatus("🤝 It's a Draw!", '');
    playSound('draw');
    saveState();
    updateScoreboard();
    return 'draw';
  }
  
  return null;
}

function highlightWinner(condition) {
  condition.forEach(index => {
    cells[index].classList.add('winner', 'win-line');
  });
}

function updateStatus(text = null, extraClass = '') {
  if (text) {
    statusText.textContent = text;
    statusText.className = 'status ' + extraClass;
  } else {
    const playerName = state.playerNames[state.currentPlayer];
    statusText.textContent = `${playerName}'s turn (${state.currentPlayer})`;
    statusText.className = 'status';
  }
  
  // Update active player highlight
  scoreXElement.classList.toggle('active', state.currentPlayer === 'X' && state.gameActive);
  scoreOElement.classList.toggle('active', state.currentPlayer === 'O' && state.gameActive);
}

function updateScoreboard() {
  scoreXElement.querySelector('.player-name').textContent = state.playerNames.X;
  scoreOElement.querySelector('.player-name').textContent = state.playerNames.O;
  scoreXElement.querySelector('.score-value').textContent = state.scores.X;
  scoreOElement.querySelector('.score-value').textContent = state.scores.O;
  document.getElementById('draws').textContent = state.scores.draws;
}

function updateUI() {
  updateStatus();
  updateScoreboard();
}

function resetGame() {
  state.board = ['', '', '', '', '', '', '', '', ''];
  state.currentPlayer = 'X';
  state.gameActive = true;
  
  cells.forEach(cell => {
    cell.textContent = '';
    cell.className = 'cell';
  });
  
  updateStatus();
}

function resetScores() {
  state.scores = { X: 0, O: 0, draws: 0 };
  saveState();
  updateScoreboard();
  resetGame();
}

function toggleTheme() {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  
  if (state.theme === 'light') {
    document.body.setAttribute('data-theme', 'light');
    document.querySelector('.moon').classList.add('hidden');
    document.querySelector('.sun').classList.remove('hidden');
  } else {
    document.body.removeAttribute('data-theme');
    document.querySelector('.moon').classList.remove('hidden');
    document.querySelector('.sun').classList.add('hidden');
  }
  
  saveState();
}

function toggleSound() {
  state.soundEnabled = !state.soundEnabled;
  
  document.querySelector('.sound-on').classList.toggle('hidden', !state.soundEnabled);
  document.querySelector('.sound-off').classList.toggle('hidden', state.soundEnabled);
  
  saveState();
  
  if (state.soundEnabled) {
    // Resume audio context if suspended
    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }
    playSound('move');
  }
}

function toggleAI() {
  state.vsAI = vsAICheckbox.checked;
  aiDifficultySelect.classList.toggle('hidden', !state.vsAI);
  
  if (state.vsAI) {
    playerOInput.value = 'AI';
    playerOInput.disabled = true;
    state.playerNames.O = 'AI';
  } else {
    playerOInput.value = 'Player O';
    playerOInput.disabled = false;
    state.playerNames.O = 'Player O';
  }
  
  saveState();
  updateScoreboard();
  resetGame();
}

// AI Logic
function getAIMove() {
  if (state.aiDifficulty === 'easy') {
    return getRandomMove();
  } else if (state.aiDifficulty === 'medium') {
    return getMediumMove();
  } else {
    return getBestMove();
  }
}

function getRandomMove() {
  const available = state.board.map((cell, i) => cell === '' ? i : -1).filter(i => i !== -1);
  return available[Math.floor(Math.random() * available.length)];
}

function getMediumMove() {
  // Try to win
  const winMove = findWinningMove('O');
  if (winMove !== -1) return winMove;
  
  // Block player
  const blockMove = findWinningMove('X');
  if (blockMove !== -1) return blockMove;
  
  // Take center if available
  if (state.board[4] === '') return 4;
  
  // Random move
  return getRandomMove();
}

function findWinningMove(player) {
  for (let i = 0; i < 9; i++) {
    if (state.board[i] === '') {
      state.board[i] = player;
      const isWin = checkWin(player);
      state.board[i] = '';
      if (isWin) return i;
    }
  }
  return -1;
}

function checkWin(player) {
  for (const condition of winConditions) {
    const [a, b, c] = condition;
    if (state.board[a] === player && state.board[b] === player && state.board[c] === player) {
      return true;
    }
  }
  return false;
}

// Minimax algorithm for unbeatable AI
function getBestMove() {
  let bestScore = -Infinity;
  let bestMove = -1;
  
  for (let i = 0; i < 9; i++) {
    if (state.board[i] === '') {
      state.board[i] = 'O';
      const score = minimax(state.board, 0, false);
      state.board[i] = '';
      if (score > bestScore) {
        bestScore = score;
        bestMove = i;
      }
    }
  }
  
  return bestMove;
}

function minimax(board, depth, isMaximizing) {
  const winner = checkWinner(board);
  if (winner === 'O') return 10 - depth;
  if (winner === 'X') return depth - 10;
  if (!board.includes('')) return 0;
  
  if (isMaximizing) {
    let bestScore = -Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] === '') {
        board[i] = 'O';
        const score = minimax(board, depth + 1, false);
        board[i] = '';
        bestScore = Math.max(score, bestScore);
      }
    }
    return bestScore;
  } else {
    let bestScore = Infinity;
    for (let i = 0; i < 9; i++) {
      if (board[i] === '') {
        board[i] = 'X';
        const score = minimax(board, depth + 1, true);
        board[i] = '';
        bestScore = Math.min(score, bestScore);
      }
    }
    return bestScore;
  }
}

function checkWinner(board) {
  for (const condition of winConditions) {
    const [a, b, c] = condition;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }
  return null;
}

// Start the game
init();
