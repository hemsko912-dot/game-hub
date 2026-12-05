/* ---------- Navigation ---------- */
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('screen-' + id).classList.add('active');
}
document.querySelectorAll('.menu-item').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.target;
    showScreen(target);
    if (target === 'guess') initGuess();
    if (target === 'hangman') initHangman();
    if (target === 'rps') initRps();
    if (target === 'scramble') initScramble();
    if (target === 'ttt') initTtt();
    if (target === 'tod') initTod();
    if (target === 'leaderboard') loadLeaderboard();
  });
});
document.querySelectorAll('[data-back]').forEach(btn => {
  btn.addEventListener('click', () => showScreen('home'));
});

/* ================= GUESS THE NUMBER ================= */
let guessSecret, guessAttempts;
const guessInput = document.getElementById('guessInput');
const guessBtn = document.getElementById('guessBtn');
const guessFeedback = document.getElementById('guessFeedback');
const guessAttemptsEl = document.getElementById('guessAttempts');
const guessHistoryEl = document.getElementById('guessHistory');
const guessPlayArea = document.getElementById('guessPlayArea');
const guessWinArea = document.getElementById('guessWinArea');
const guessWinMsg = document.getElementById('guessWinMsg');

function initGuess() {
  guessSecret = Math.floor(Math.random() * 100) + 1;
  guessAttempts = 0;
  guessAttemptsEl.textContent = '0';
  guessHistoryEl.innerHTML = '';
  guessFeedback.textContent = '';
  guessInput.value = '';
  guessPlayArea.classList.remove('hidden');
  guessWinArea.classList.add('hidden');
}
function submitGuessGame() {
  const val = guessInput.value.trim();
  if (val === '') return;
  const g = parseInt(val, 10);
  if (isNaN(g) || g < 1 || g > 100) {
    guessFeedback.textContent = 'Enter a number between 1 and 100!';
    guessFeedback.className = 'feedback high';
    return;
  }
  guessAttempts++;
  guessAttemptsEl.textContent = guessAttempts;
  const chip = document.createElement('span');
  chip.className = 'chip';
  if (g > guessSecret) {
    guessFeedback.textContent = '📈 Too High! Try again';
    guessFeedback.className = 'feedback high';
    chip.textContent = g + ' ↓';
  } else if (g < guessSecret) {
    guessFeedback.textContent = '📉 Too Low! Try again';
    guessFeedback.className = 'feedback low';
    chip.textContent = g + ' ↑';
  } else {
    chip.textContent = g + ' ✓';
    guessHistoryEl.appendChild(chip);
    guessWinMsg.textContent = `🎉 Correct! You guessed it in ${guessAttempts} attempt${guessAttempts > 1 ? 's' : ''}.`;
    guessPlayArea.classList.add('hidden');
    guessWinArea.classList.remove('hidden');
    saveScore('guess', guessAttempts);
    confetti();
    return;
  }
  guessHistoryEl.appendChild(chip);
  guessInput.value = '';
  guessInput.focus();
}
guessBtn.addEventListener('click', submitGuessGame);
guessInput.addEventListener('keypress', e => { if (e.key === 'Enter') submitGuessGame(); });
document.getElementById('guessPlayAgainBtn').addEventListener('click', initGuess);

/* ================= HANGMAN ================= */
const hangmanWords = ["python", "chennai", "school", "game", "hangman"];
const hangmanParts = ["part-head", "part-body", "part-arm-left", "part-arm-right", "part-leg-left", "part-leg-right"];
const hangmanMaxWrong = 6;
let hangmanSecret, hangmanGuessed, hangmanWrong, hangmanOver;
const hangmanWordDisplay = document.getElementById('hangmanWordDisplay');
const hangmanStatus = document.getElementById('hangmanStatus');
const hangmanKeyboard = document.getElementById('hangmanKeyboard');
const hangmanNewBtn = document.getElementById('hangmanNewBtn');

function initHangman() {
  hangmanSecret = hangmanWords[Math.floor(Math.random() * hangmanWords.length)];
  hangmanGuessed = [];
  hangmanWrong = 0;
  hangmanOver = false;
  hangmanParts.forEach(id => document.getElementById(id).classList.add('hidden'));
  hangmanStatus.textContent = 'Attempts left: ' + hangmanMaxWrong;
  hangmanStatus.className = 'feedback';
  hangmanNewBtn.classList.add('hidden');
  buildHangmanKeyboard();
  updateHangmanDisplay();
}
function buildHangmanKeyboard() {
  hangmanKeyboard.innerHTML = '';
  for (let i = 97; i <= 122; i++) {
    const letter = String.fromCharCode(i);
    const btn = document.createElement('button');
    btn.className = 'key';
    btn.textContent = letter;
    btn.addEventListener('click', () => handleHangmanGuess(letter, btn));
    hangmanKeyboard.appendChild(btn);
  }
}
function updateHangmanDisplay() {
  let display = '';
  for (const ch of hangmanSecret) display += hangmanGuessed.includes(ch) ? ch : '_';
  hangmanWordDisplay.textContent = display.split('').join(' ');
}
function handleHangmanGuess(letter, btn) {
  if (hangmanOver || hangmanGuessed.includes(letter)) return;
  hangmanGuessed.push(letter);
  btn.disabled = true;
  if (hangmanSecret.includes(letter)) {
    btn.classList.add('right');
    updateHangmanDisplay();
    if (!hangmanWordDisplay.textContent.includes('_')) endHangman(true);
  } else {
    btn.classList.add('wrong');
    document.getElementById(hangmanParts[hangmanWrong]).classList.remove('hidden');
    hangmanWrong++;
    hangmanStatus.textContent = 'Wrong! Attempts left: ' + (hangmanMaxWrong - hangmanWrong);
    hangmanStatus.className = 'feedback';
    if (hangmanWrong >= hangmanMaxWrong) endHangman(false);
  }
}
function endHangman(won) {
  hangmanOver = true;
  hangmanKeyboard.querySelectorAll('.key').forEach(k => k.disabled = true);
  if (won) {
    hangmanStatus.textContent = '🎉 Congratulations! You guessed: ' + hangmanSecret;
    hangmanStatus.className = 'feedback win';
    saveScore('hangman', 10 + (hangmanMaxWrong - hangmanWrong) * 2);
    confetti();
  } else {
    hangmanWordDisplay.textContent = hangmanSecret.split('').join(' ');
    hangmanStatus.textContent = '💀 Game over! The word was: ' + hangmanSecret;
    hangmanStatus.className = 'feedback lose';
  }
  hangmanNewBtn.classList.remove('hidden');
}
hangmanNewBtn.addEventListener('click', initHangman);

/* ================= ROCK PAPER SCISSORS ================= */
const rpsEmoji = { rock: '✊', paper: '✋', scissors: '✌️' };
const rpsOptions = ['rock', 'paper', 'scissors'];
let rpsWins = 0, rpsTies = 0, rpsLosses = 0;
const rpsUserEmoji = document.getElementById('rpsUserEmoji');
const rpsComputerEmoji = document.getElementById('rpsComputerEmoji');
const rpsResult = document.getElementById('rpsResult');
const rpsWinsEl = document.getElementById('rpsWins');
const rpsTiesEl = document.getElementById('rpsTies');
const rpsLossesEl = document.getElementById('rpsLosses');

function initRps() {
  // keep running score across visits; just reset the board display state
}
document.querySelectorAll('.choice-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.choice-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    playRps(btn.dataset.choice);
  });
});
function playRps(user) {
  const computer = rpsOptions[Math.floor(Math.random() * rpsOptions.length)];
  rpsUserEmoji.textContent = rpsEmoji[user];
  rpsComputerEmoji.textContent = rpsEmoji[computer];
  let outcome;
  if (user === computer) outcome = 'tie';
  else if ((user === 'rock' && computer === 'scissors') || (user === 'paper' && computer === 'rock') || (user === 'scissors' && computer === 'paper')) outcome = 'win';
  else outcome = 'lose';

  if (outcome === 'tie') {
    rpsResult.textContent = "It's a tie!";
    rpsResult.className = 'feedback tie';
    rpsTies++; rpsTiesEl.textContent = rpsTies;
  } else if (outcome === 'win') {
    rpsResult.textContent = 'You win! 🎉';
    confetti();
    rpsResult.className = 'feedback win';
    rpsWins++; rpsWinsEl.textContent = rpsWins;
  } else {
    rpsResult.textContent = 'Computer wins!';
    rpsResult.className = 'feedback lose';
    rpsLosses++; rpsLossesEl.textContent = rpsLosses;
  }
}
document.getElementById('rpsResetBtn').addEventListener('click', () => {
  rpsWins = 0; rpsTies = 0; rpsLosses = 0;
  rpsWinsEl.textContent = 0; rpsTiesEl.textContent = 0; rpsLossesEl.textContent = 0;
  rpsResult.textContent = ''; rpsResult.className = 'feedback';
  rpsUserEmoji.textContent = '❔'; rpsComputerEmoji.textContent = '❔';
  document.querySelectorAll('.choice-btn').forEach(b => b.classList.remove('selected'));
});

/* ================= WORD SCRAMBLE ================= */
const scrambleWords = ["COMPUTER","JOURNEY","RAINBOW","FRIENDSHIP","SUNSHINE","CREATIVE","ADVENTURE","LANGUAGE","FREEDOM","DREAMER"];
let scrambleCurrentWord, scrambleCorrect = 0, scrambleWrong = 0, scrambleRound = 0, scrambleAnswered = false;
const scrambledWordEl = document.getElementById('scrambledWord');
const scrambleInput = document.getElementById('scrambleInput');
const scrambleFeedback = document.getElementById('scrambleFeedback');
const scrambleCorrectEl = document.getElementById('scrambleCorrect');
const scrambleWrongEl = document.getElementById('scrambleWrong');
const scrambleRoundEl = document.getElementById('scrambleRound');

function scrambleWord(word) {
  let letters = word.split('');
  let scrambled;
  do {
    for (let i = letters.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [letters[i], letters[j]] = [letters[j], letters[i]];
    }
    scrambled = letters.join('');
  } while (scrambled === word);
  return scrambled;
}
function initScramble() {
  if (scrambleRound === 0) newScrambleRound();
}
function newScrambleRound() {
  scrambleCurrentWord = scrambleWords[Math.floor(Math.random() * scrambleWords.length)];
  scrambledWordEl.textContent = scrambleWord(scrambleCurrentWord);
  scrambleInput.value = '';
  scrambleFeedback.textContent = '';
  scrambleFeedback.className = 'feedback';
  scrambleAnswered = false;
  scrambleRound++;
  scrambleRoundEl.textContent = scrambleRound;
}
function submitScramble() {
  if (scrambleAnswered) { newScrambleRound(); return; }
  const guess = scrambleInput.value.trim().toUpperCase();
  if (guess === '') return;
  scrambleAnswered = true;
  if (guess === scrambleCurrentWord) {
    scrambleFeedback.textContent = '✅ Correct! The word was: ' + scrambleCurrentWord;
    scrambleFeedback.className = 'feedback correct';
    scrambleCorrect++; scrambleCorrectEl.textContent = scrambleCorrect;
    confetti();
  } else {
    scrambleFeedback.textContent = '❌ Wrong! The word was: ' + scrambleCurrentWord;
    scrambleFeedback.className = 'feedback wrong';
    scrambleWrong++; scrambleWrongEl.textContent = scrambleWrong;
  }
}
document.getElementById('scrambleSubmitBtn').addEventListener('click', submitScramble);
document.getElementById('scrambleSkipBtn').addEventListener('click', newScrambleRound);
scrambleInput.addEventListener('keypress', e => { if (e.key === 'Enter') submitScramble(); });

/* ================= TIC TAC TOE ================= */
const tttWinLines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
let tttBoardState, tttCurrentPlayer, tttActive, tttXWins = 0, tttOWins = 0, tttDraws = 0;
const tttBoardEl = document.getElementById('tttBoard');
const tttStatus = document.getElementById('tttStatus');
const tttXWinsEl = document.getElementById('tttXWins');
const tttOWinsEl = document.getElementById('tttOWins');
const tttDrawsEl = document.getElementById('tttDraws');

function initTtt() {
  if (!tttBoardState) newTttRound();
}
function buildTttBoard() {
  tttBoardEl.innerHTML = '';
  tttBoardState.forEach((val, i) => {
    const btn = document.createElement('button');
    btn.className = 'ttt-cell';
    btn.addEventListener('click', () => handleTttMove(i));
    tttBoardEl.appendChild(btn);
  });
}
function updateTttStatus() {
  const color = tttCurrentPlayer === 'X' ? 'var(--x-color)' : 'var(--o-color)';
  tttStatus.innerHTML = `<span style="color:${color}">${tttLabel(tttCurrentPlayer)}</span>'s turn`;
}
function checkTttWinner(player) {
  for (const line of tttWinLines) if (line.every(i => tttBoardState[i] === player)) return line;
  return null;
}
function handleTttMove(index) {
  if (!tttActive || tttBoardState[index] !== null) return;
  tttBoardState[index] = tttCurrentPlayer;
  const cellEl = tttBoardEl.children[index];
  cellEl.textContent = tttCurrentPlayer;
  cellEl.classList.add(tttCurrentPlayer.toLowerCase());
  cellEl.disabled = true;
  const winLine = checkTttWinner(tttCurrentPlayer);
  if (winLine) {
    tttActive = false;
    winLine.forEach(i => tttBoardEl.children[i].classList.add('win-cell'));
    const color = tttCurrentPlayer === 'X' ? 'var(--x-color)' : 'var(--o-color)';
    tttStatus.innerHTML = `🎉 <span style="color:${color}">${tttLabel(tttCurrentPlayer)}</span> wins!`;
    confetti();
    if (tttCurrentPlayer === 'X') { tttXWins++; tttXWinsEl.textContent = tttXWins; }
    else { tttOWins++; tttOWinsEl.textContent = tttOWins; }
    Array.from(tttBoardEl.children).forEach(c => c.disabled = true);
    return;
  }
  if (tttBoardState.every(c => c !== null)) {
    tttActive = false;
    tttStatus.textContent = "It's a draw!";
    tttDraws++; tttDrawsEl.textContent = tttDraws;
    return;
  }
  tttCurrentPlayer = tttCurrentPlayer === 'X' ? 'O' : 'X';
  updateTttStatus();
}
function newTttRound() {
  tttBoardState = Array(9).fill(null);
  tttCurrentPlayer = 'X';
  tttActive = true;
  buildTttBoard();
  updateTttStatus();
}
document.getElementById('tttNewRoundBtn').addEventListener('click', newTttRound);
/* ================= TRUTH OR DARE ================= */
let todPlayers = [], todCurrent = '', todTossing = false;
const todSetup = document.getElementById('todSetup');
const todPlay = document.getElementById('todPlay');
const todCountInput = document.getElementById('todCount');
const todNamesBox = document.getElementById('todNames');
const todSetupMsg = document.getElementById('todSetupMsg');
const todTurn = document.getElementById('todTurn');
const todCoin = document.getElementById('todCoin');
const todResult = document.getElementById('todResult');
const todHint = document.getElementById('todHint');
const todQuestion = document.getElementById('todQuestion');
const todAgainBtn = document.getElementById('todAgainBtn');
let todLastType = 'Truth';
const todTossBtn = document.getElementById('todTossBtn');
const todNextBtn = document.getElementById('todNextBtn');

const todTruths = [
  "What is the most embarrassing thing that has happened to you in college?",
  "What is your biggest fear?",
  "Have you ever pretended to be sick to skip a class or an exam?",
  "What is the silliest thing you have ever cried about?",
  "Which subject do you secretly dislike the most?",
  "What is the last lie you told?",
  "What is one habit of yours that annoys other people?",
  "What is the worst gift you have ever received?",
  "What is the most embarrassing nickname you have ever had?",
  "What is the funniest thing you have done in front of a teacher?",
  "Which song do you secretly love but never admit to?",
  "What is something you have never told your parents?",
  "If you could swap lives with someone here for a day, who would it be and why?",
  "What is the most childish thing you still do?",
  "What is the longest time you have gone without bathing or sleeping?"
];
const todDares = [
  "Sing the chorus of your favourite song out loud.",
  "Dance for 30 seconds without any music.",
  "Speak only in rhymes for the next 2 minutes.",
  "Do your best impression of a teacher or a famous actor.",
  "Do 10 jumping jacks right now.",
  "Tell a joke and make at least one person laugh.",
  "Talk in a funny accent until your next turn.",
  "Let the group choose a new nickname for you for the rest of the game.",
  "Act like a monkey for 20 seconds.",
  "Balance a pen on your nose for 10 seconds.",
  "Say the alphabet backwards as fast as you can.",
  "Make the weirdest face you can and hold it for 10 seconds.",
  "Pretend to be a news reader and read out today's headlines in a dramatic voice.",
  "Walk like a model across the room.",
  "Give a genuine compliment to everyone in the group."
];
function todPickQuestion(type) {
  const bank = type === 'Truth' ? todTruths : todDares;
  let q;
  do { q = bank[Math.floor(Math.random() * bank.length)]; }
  while (q === todQuestion.textContent && bank.length > 1);
  return q;
}
function todBuildNames() {
  const n = parseInt(todCountInput.value, 10);
  if (isNaN(n) || n < 2 || n > 20) return;
  const old = Array.from(todNamesBox.querySelectorAll('input')).map(i => i.value);
  todNamesBox.innerHTML = '';
  for (let i = 0; i < n; i++) {
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.className = 'tod-name-input';
    inp.placeholder = 'Player ' + (i + 1) + ' name';
    inp.value = old[i] || '';
    todNamesBox.appendChild(inp);
  }
}
function initTod() {
  if (players.length > 1) {   // multiplayer: use the players chosen at the start
    todPlayers = players.slice();
    todSetup.classList.add('hidden');
    todPlay.classList.remove('hidden');
    todNewTurn();
    return;
  }
  todSetup.classList.remove('hidden');
  todPlay.classList.add('hidden');
  todSetupMsg.textContent = '';
  todSetupMsg.className = 'feedback';
  todBuildNames();
}
function todNewTurn() {
  todCurrent = todPlayers[Math.floor(Math.random() * todPlayers.length)];
  todTurn.textContent = '👉 ' + todCurrent + ", it's your turn!";
  todCoin.textContent = '🪙';
  todResult.textContent = '';
  todResult.className = 'feedback';
  todHint.textContent = '';
  todQuestion.textContent = '';
  todAgainBtn.classList.add('hidden');
  todTossBtn.classList.remove('hidden');
  todNextBtn.classList.add('hidden');
}
todCountInput.addEventListener('input', todBuildNames);
document.getElementById('todStartBtn').addEventListener('click', () => {
  const n = parseInt(todCountInput.value, 10);
  if (isNaN(n) || n < 2 || n > 20) {
    todSetupMsg.textContent = 'Please enter a number between 2 and 20.';
    todSetupMsg.className = 'feedback wrong';
    return;
  }
  todPlayers = Array.from(todNamesBox.querySelectorAll('input')).map((inp, i) => inp.value.trim() || ('Player ' + (i + 1)));
  todSetup.classList.add('hidden');
  todPlay.classList.remove('hidden');
  todNewTurn();
});
todTossBtn.addEventListener('click', () => {
  if (todTossing) return;
  todTossing = true;
  todTossBtn.disabled = true;
  todResult.textContent = '';
  todHint.textContent = '';
  todQuestion.textContent = '';
  todCoin.classList.remove('flipping');
  void todCoin.offsetWidth;
  todCoin.classList.add('flipping');
  setTimeout(() => {
    const heads = Math.random() < 0.5;
    const pick = heads ? 'Truth' : 'Dare';
    todCoin.textContent = heads ? 'HEADS' : 'TAILS';
    todResult.textContent = todCurrent + ' got ' + pick + '!';
    todResult.className = 'feedback ' + (heads ? 'tod-truth' : 'tod-dare');
    todLastType = pick;
    todQuestion.textContent = 'Loading...';
    fetchQuestion(pick.toLowerCase()).then(q => { todQuestion.textContent = q || todPickQuestion(pick); });
    todTossBtn.classList.add('hidden');
    todTossBtn.disabled = false;
    todNextBtn.classList.remove('hidden');
    todAgainBtn.classList.remove('hidden');
    todTossing = false;
  }, 1000);
});
todNextBtn.addEventListener('click', todNewTurn);
todAgainBtn.addEventListener('click', () => {
  fetchQuestion(todLastType.toLowerCase()).then(q => { todQuestion.textContent = q || todPickQuestion(todLastType); });
});
document.getElementById('todStopBtn').addEventListener('click', () => {
  if (players.length > 1) { showScreen('home'); return; }
  initTod();
  todSetupMsg.textContent = 'Game ended. Thanks for playing!';
  todSetupMsg.className = 'feedback correct';
});

/* ================= BACKEND (Flask API) ================= */
// Backend address. Served by Flask on port 5000 -> same origin (''); opened any other way
// (Live Server, double-click file) -> call the Flask server directly.
const API_BASE = window.location.port === "https://game-hub-1-hx5y.onrender.com";


const toastEl = document.getElementById('toast');
let toastTimer;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2500);
}

async function saveScore(game, score) {
  const player = players[activePlayer];
  if (!player) { toast('Enter your player name on the home screen to save scores'); return; }
  if (!(score > 0)) { toast('Win at least once before saving a score'); return; }
  try {
    const res = await fetch(API_BASE + '/api/scores', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ player, game, score })
    });
    if (!res.ok) throw new Error('bad response');
    toast('Score saved to leaderboard ✅');
  } catch (e) {
    toast('Could not save score (is the server running?)');
  }
}

async function fetchQuestion(type) {
  try {
    const res = await fetch(API_BASE + '/api/questions?type=' + type);
    if (!res.ok) throw new Error('bad response');
    const data = await res.json();
    return data.text;
  } catch (e) {
    return null; // server unreachable: caller falls back to the local question bank
  }
}

const leaderboardGame = document.getElementById('leaderboardGame');
const leaderboardBody = document.getElementById('leaderboardBody');
const lbUnit = document.getElementById('lbUnit');

function lbRow(cells) {
  const tr = document.createElement('tr');
  cells.forEach(c => {
    const td = document.createElement('td');
    td.textContent = c;
    tr.appendChild(td);
  });
  return tr;
}
async function loadLeaderboard() {
  leaderboardBody.innerHTML = '';
  leaderboardBody.appendChild(lbRow(['', 'Loading...', '']));
  try {
    const res = await fetch(API_BASE + '/api/leaderboard?game=' + leaderboardGame.value);
    if (!res.ok) throw new Error('bad response');
    const data = await res.json();
    lbUnit.textContent = data.unit;
    leaderboardBody.innerHTML = '';
    if (data.leaderboard.length === 0) {
      leaderboardBody.appendChild(lbRow(['', 'No scores yet - be the first!', '']));
    }
    data.leaderboard.forEach((r, i) => {
      leaderboardBody.appendChild(lbRow([i + 1, r.player, r.score]));
    });
  } catch (e) {
    leaderboardBody.innerHTML = '';
    leaderboardBody.appendChild(lbRow(['', 'Could not load (is the server running?)', '']));
  }
}
leaderboardGame.addEventListener('change', loadLeaderboard);

document.getElementById('rpsSaveBtn').addEventListener('click', () => saveScore('rps', rpsWins));
document.getElementById('scrambleSaveBtn').addEventListener('click', () => saveScore('scramble', scrambleCorrect));

/* ================= INTRO + PLAYERS + EXTRAS ================= */
let players = ['Player 1'];     // names chosen on the "Who's playing?" screen
let activePlayer = 0;           // whose scores are saved to the leaderboard
let playMode = 'single';
let playCount = 2;

const nameFields = document.getElementById('nameFields');
const countRow = document.getElementById('countRow');
const playerBar = document.getElementById('playerBar');

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function tttLabel(sym) {
  if (players.length < 2) return 'Player ' + sym;
  const name = sym === 'X' ? players[activePlayer] : players[(activePlayer + 1) % players.length];
  return escapeHtml(name) + ' (' + sym + ')';
}

function renderNameFields() {
  const n = playMode === 'single' ? 1 : playCount;
  const old = Array.from(nameFields.querySelectorAll('input')).map(i => i.value);
  nameFields.innerHTML = '';
  for (let i = 0; i < n; i++) {
    const inp = document.createElement('input');
    inp.type = 'text';
    inp.maxLength = 20;
    inp.className = 'name-input';
    inp.placeholder = playMode === 'single' ? 'Your name' : 'Player ' + (i + 1) + ' name';
    inp.value = old[i] || '';
    nameFields.appendChild(inp);
  }
}
function renderPlayerBar() {
  playerBar.innerHTML = '';
  if (players.length === 1) {
    const me = document.createElement('span');
    me.textContent = '👤 ' + players[0];
    playerBar.appendChild(me);
  } else {
    const lbl = document.createElement('span');
    lbl.textContent = 'Playing now:';
    playerBar.appendChild(lbl);
    players.forEach((name, i) => {
      const b = document.createElement('button');
      b.className = 'player-chip' + (i === activePlayer ? ' active' : '');
      b.textContent = (i + 1) + '. ' + name;
      b.addEventListener('click', () => { activePlayer = i; renderPlayerBar(); });
      playerBar.appendChild(b);
    });
  }
  const change = document.createElement('button');
  change.className = 'link-btn';
  change.textContent = 'Change players';
  change.addEventListener('click', () => showScreen('players'));
  playerBar.appendChild(change);
}

document.getElementById('playBtn').addEventListener('click', () => { renderNameFields(); showScreen('players'); });
document.querySelectorAll('.mode-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    playMode = btn.dataset.mode;
    countRow.classList.toggle('hidden', playMode === 'single');
    renderNameFields();
  });
});
document.querySelectorAll('.count-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.count-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    playCount = parseInt(btn.dataset.count, 10);
    renderNameFields();
  });
});
document.getElementById('startGamesBtn').addEventListener('click', () => {
  const single = playMode === 'single';
  players = Array.from(nameFields.querySelectorAll('input')).map((inp, i) =>
    inp.value.trim() || (single ? 'Player 1' : 'Player ' + (i + 1)));
  activePlayer = 0;
  renderPlayerBar();
  showScreen('home');
});

function confetti() {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const icons = ['🎉', '✨', '🎊', '⭐', '💫'];
  for (let i = 0; i < 24; i++) {
    const s = document.createElement('span');
    s.className = 'confetti';
    s.textContent = icons[Math.floor(Math.random() * icons.length)];
    s.style.left = Math.random() * 100 + 'vw';
    s.style.animationDelay = Math.random() * 0.4 + 's';
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 2400);
  }
}
