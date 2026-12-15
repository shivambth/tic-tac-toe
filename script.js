const WIN_LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
];

const LINE_COORDS = {
    0: { x1: 0.5, y1: 0.166, x2: 0.5, y2: 0.833 },
    1: { x1: 0.5, y1: 0.5, x2: 0.5, y2: 0.833 },
    2: { x1: 0.5, y1: 0.833, x2: 0.5, y2: 0.5 },
    3: { x1: 0.166, y1: 0.5, x2: 0.833, y2: 0.5 },
    4: { x1: 0.5, y1: 0.5, x2: 0.833, y2: 0.5 },
    5: { x1: 0.833, y1: 0.5, x2: 0.166, y2: 0.5 },
    6: { x1: 0.166, y1: 0.166, x2: 0.833, y2: 0.833 },
    7: { x1: 0.833, y1: 0.166, x2: 0.166, y2: 0.833 }
};

const STORAGE_KEYS = {
    scores: 'tictactoe_scores',
    settings: 'tictactoe_settings',
    undoStack: 'tictactoe_undo'
};

const DEFAULT_SETTINGS = {
    gameMode: 'pvp',
    difficulty: 'medium',
    theme: 'system'
};

const DIFFICULTY_DEPTH = {
    easy: 1,
    medium: 5,
    hard: 9
};

let board = Array(9).fill(null);
let currentPlayer = 'X';
let scores = { x: 0, o: 0, draws: 0 };
let gameMode = 'pvp';
let difficulty = 'medium';
let theme = 'system';
let gameActive = true;
let undoStack = [];
let isAiTurn = false;

const cells = document.querySelectorAll('.cell');
const playerText = document.getElementById('player-text');
const playerIndicator = document.querySelector('.player-indicator');
const scoreX = document.getElementById('score-x');
const scoreO = document.getElementById('score-o');
const scoreDraws = document.getElementById('score-draws');
const undoBtn = document.getElementById('undo-btn');
const newGameBtn = document.getElementById('new-game-btn');
const resetScoresBtn = document.getElementById('reset-scores-btn');
const settingsBtn = document.getElementById('settings-btn');
const settingsModal = document.getElementById('settings-modal');
const modalClose = document.getElementById('modal-close');
const themeToggle = document.getElementById('theme-toggle');
const winLineSvg = document.querySelector('.win-line');
const winLinePath = document.getElementById('win-line-path');
const toastContainer = document.getElementById('toast-container');
const difficultyGroup = document.getElementById('difficulty-group');

function init() {
    loadSettings();
    loadScores();
    applyTheme();
    setupEventListeners();
    updateDisplay();
    setupKeyboardNavigation();
}

function loadSettings() {
    try {
        const saved = localStorage.getItem(STORAGE_KEYS.settings);
        if (saved) {
            const parsed = JSON.parse(saved);
            gameMode = parsed.gameMode || DEFAULT_SETTINGS.gameMode;
            difficulty = parsed.difficulty || DEFAULT_SETTINGS.difficulty;
            theme = parsed.theme || DEFAULT_SETTINGS.theme;
        }
    } catch (e) {
        console.warn('Failed to load settings:', e);
        gameMode = DEFAULT_SETTINGS.gameMode;
        difficulty = DEFAULT_SETTINGS.difficulty;
        theme = DEFAULT_SETTINGS.theme;
    }

    document.querySelector(`input[name="game-mode"][value="${gameMode}"]`).checked = true;
    document.querySelector(`input[name="difficulty"][value="${difficulty}"]`).checked = true;
    document.querySelector(`input[name="theme"][value="${theme}"]`).checked = true;
    difficultyGroup.hidden = gameMode !== 'pve';
}

function saveSettings() {
    try {
        localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify({
            gameMode,
            difficulty,
            theme
        }));
    } catch (e) {
        console.warn('Failed to save settings:', e);
    }
}

function loadScores() {
    try {
        const saved = localStorage.getItem(STORAGE_KEYS.scores);
        if (saved) {
            scores = JSON.parse(saved);
        }
    } catch (e) {
        console.warn('Failed to load scores:', e);
        scores = { x: 0, o: 0, draws: 0 };
    }
}

function saveScores() {
    try {
        localStorage.setItem(STORAGE_KEYS.scores, JSON.stringify(scores));
    } catch (e) {
        console.warn('Failed to save scores:', e);
    }
}

function applyTheme() {
    const root = document.documentElement;
    if (theme === 'system') {
        root.removeAttribute('data-theme');
        if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
            root.setAttribute('data-theme', 'dark');
        }
    } else {
        root.setAttribute('data-theme', theme);
    }
}

function setupEventListeners() {
    cells.forEach((cell, index) => {
        cell.addEventListener('click', () => handleCellClick(index));
        cell.addEventListener('keydown', (e) => handleCellKeydown(e, index));
    });

    undoBtn.addEventListener('click', handleUndo);
    newGameBtn.addEventListener('click', startNewGame);
    resetScoresBtn.addEventListener('click', handleResetScores);
    settingsBtn.addEventListener('click', openModal);
    modalClose.addEventListener('click', closeModal);
    themeToggle.addEventListener('click', toggleTheme);

    settingsModal.querySelector('.modal-backdrop').addEventListener('click', closeModal);

    document.querySelectorAll('input[name="game-mode"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            gameMode = e.target.value;
            saveSettings();
            difficultyGroup.hidden = gameMode !== 'pve';
            startNewGame();
            closeModal();
            showToast(`Game mode: ${gameMode === 'pvp' ? 'Player vs Player' : 'Player vs AI'}`, 'info');
        });
    });

    document.querySelectorAll('input[name="difficulty"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            difficulty = e.target.value;
            saveSettings();
            showToast(`AI difficulty: ${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}`, 'info');
        });
    });

    document.querySelectorAll('input[name="theme"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            theme = e.target.value;
            saveSettings();
            applyTheme();
            showToast(`Theme: ${theme.charAt(0).toUpperCase() + theme.slice(1)}`, 'info');
        });
    });

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        if (theme === 'system') applyTheme();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !settingsModal.hidden) closeModal();
    });
}

function setupKeyboardNavigation() {
    cells.forEach((cell, index) => {
        cell.addEventListener('keydown', (e) => {
            if (e.key >= '1' && e.key <= '9') {
                const num = parseInt(e.key) - 1;
                if (!cells[num].disabled && gameActive) {
                    handleCellClick(num);
                }
            }
        });
    });
}

function handleCellClick(index) {
    if (!gameActive || board[index] || isAiTurn) return;

    makeMove(index, currentPlayer);

    if (gameMode === 'pve' && gameActive && currentPlayer === 'O') {
        isAiTurn = true;
        undoBtn.disabled = true;
        setTimeout(makeAiMove, 500);
    }
}

function makeMove(index, player) {
    undoStack.push({
        board: [...board],
        currentPlayer,
        scores: { ...scores }
    });

    if (undoStack.length > 10) undoStack.shift();

    board[index] = player;
    cells[index].textContent = player;
    cells[index].classList.add(player.toLowerCase());
    cells[index].disabled = true;

    const winResult = checkWin(board);
    if (winResult) {
        handleWin(winResult, player);
        return;
    }

    if (board.every(cell => cell !== null)) {
        handleDraw();
        return;
    }

    currentPlayer = player === 'X' ? 'O' : 'X';
    updateDisplay();
    undoBtn.disabled = undoStack.length === 0;
}

function checkWin(boardState) {
    for (let i = 0; i < WIN_LINES.length; i++) {
        const [a, b, c] = WIN_LINES[i];
        if (boardState[a] && boardState[a] === boardState[b] && boardState[a] === boardState[c]) {
            return { winner: boardState[a], line: i, cells: [a, b, c] };
        }
    }
    return null;
}

function handleWin(winResult, player) {
    gameActive = false;
    isAiTurn = false;

    winResult.cells.forEach(idx => cells[idx].classList.add('win'));

    if (player === 'X') {
        scores.x++;
    } else {
        scores.o++;
    }

    saveScores();
    updateDisplay();
    drawWinLine(winResult.line);
    launchConfetti();

    setTimeout(() => {
        showToast(`Player ${player} wins!`, 'success');
        startNewGame(false);
    }, 1200);
}

function drawWinLine(lineIndex) {
    const coords = LINE_COORDS[lineIndex];
    const size = cells[0].parentElement.clientWidth;

    winLinePath.setAttribute('d', `M ${coords.x1 * size} ${coords.y1 * size} L ${coords.x2 * size} ${coords.y2 * size}`);
    winLinePath.style.strokeDashoffset = winLinePath.getTotalLength();
    winLineSvg.style.display = 'block';

    requestAnimationFrame(() => {
        winLinePath.style.animation = 'none';
        winLinePath.offsetHeight;
        winLinePath.style.animation = '';
    });
}

function hideWinLine() {
    winLineSvg.style.display = 'none';
    winLinePath.style.animation = 'none';
}

function handleDraw() {
    gameActive = false;
    isAiTurn = false;
    scores.draws++;
    saveScores();
    updateDisplay();

    setTimeout(() => {
        showToast("It's a draw!", 'info');
        startNewGame(false);
    }, 800);
}

function makeAiMove() {
    if (!gameActive) return;

    const depth = DIFFICULTY_DEPTH[difficulty] || 5;
    const bestMove = findBestMove(board, 'O', depth);

    if (bestMove !== -1) {
        makeMove(bestMove, 'O');
    }

    isAiTurn = false;
    undoBtn.disabled = undoStack.length === 0;
}

function findBestMove(boardState, player, depth) {
    const opponent = player === 'X' ? 'O' : 'X';
    let bestScore = -Infinity;
    let bestMove = -1;
    const availableMoves = boardState.map((v, i) => v === null ? i : null).filter(v => v !== null);

    if (availableMoves.length === 0) return -1;
    if (availableMoves.length === 9) return 4;

    if (difficulty === 'easy') {
        const randomMoves = availableMoves.filter(i => {
            const testBoard = [...boardState];
            testBoard[i] = player;
            return !checkWin(testBoard);
        });
        if (randomMoves.length > 0) {
            return randomMoves[Math.floor(Math.random() * randomMoves.length)];
        }
        return availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }

    for (const move of availableMoves) {
        boardState[move] = player;
        const score = minimax(boardState, depth - 1, false, -Infinity, Infinity, player, opponent);
        boardState[move] = null;

        if (score > bestScore) {
            bestScore = score;
            bestMove = move;
        }
    }

    return bestMove;
}

function minimax(boardState, depth, isMaximizing, alpha, beta, aiPlayer, humanPlayer) {
    const winResult = checkWin(boardState);
    if (winResult) {
        return winResult.winner === aiPlayer ? 10 - (DIFFICULTY_DEPTH[difficulty] - depth) : -10 + (DIFFICULTY_DEPTH[difficulty] - depth);
    }

    if (boardState.every(cell => cell !== null) || depth === 0) {
        return 0;
    }

    const availableMoves = boardState.map((v, i) => v === null ? i : null).filter(v => v !== null);

    if (isMaximizing) {
        let maxScore = -Infinity;
        for (const move of availableMoves) {
            boardState[move] = aiPlayer;
            const score = minimax(boardState, depth - 1, false, alpha, beta, aiPlayer, humanPlayer);
            boardState[move] = null;
            maxScore = Math.max(maxScore, score);
            alpha = Math.max(alpha, score);
            if (beta <= alpha) break;
        }
        return maxScore;
    } else {
        let minScore = Infinity;
        for (const move of availableMoves) {
            boardState[move] = humanPlayer;
            const score = minimax(boardState, depth - 1, true, alpha, beta, aiPlayer, humanPlayer);
            boardState[move] = null;
            minScore = Math.min(minScore, score);
            beta = Math.min(beta, score);
            if (beta <= alpha) break;
        }
        return minScore;
    }
}

function handleUndo() {
    if (undoStack.length === 0 || isAiTurn) return;

    if (gameMode === 'pve' && currentPlayer === 'X' && undoStack.length >= 2) {
        const aiState = undoStack.pop();
        const playerState = undoStack.pop();

        board = playerState.board;
        currentPlayer = playerState.currentPlayer;
        scores = playerState.scores;
    } else {
        const prevState = undoStack.pop();
        board = prevState.board;
        currentPlayer = prevState.currentPlayer;
        scores = prevState.scores;
    }

    saveScores();
    renderBoard();
    updateDisplay();
    hideWinLine();
    gameActive = true;
    isAiTurn = false;
    undoBtn.disabled = undoStack.length === 0;
}

function renderBoard() {
    cells.forEach((cell, index) => {
        cell.textContent = board[index] || '';
        cell.className = 'cell';
        if (board[index]) {
            cell.classList.add(board[index].toLowerCase());
            cell.disabled = true;
        } else {
            cell.disabled = false;
        }
    });
}

function startNewGame(resetUndo = true) {
    board = Array(9).fill(null);
    currentPlayer = 'X';
    gameActive = true;
    isAiTurn = false;

    if (resetUndo) {
        undoStack = [];
    }

    cells.forEach(cell => {
        cell.textContent = '';
        cell.className = 'cell';
        cell.disabled = false;
    });

    hideWinLine();
    updateDisplay();
    undoBtn.disabled = undoStack.length === 0;

    if (gameMode === 'pve' && currentPlayer === 'O') {
        isAiTurn = true;
        undoBtn.disabled = true;
        setTimeout(makeAiMove, 500);
    }
}

function handleResetScores() {
    scores = { x: 0, o: 0, draws: 0 };
    saveScores();
    updateDisplay();
    showToast('Scores reset', 'success');
}

function updateDisplay() {
    playerText.textContent = `Player ${currentPlayer}'s turn`;
    playerIndicator.classList.toggle('o-turn', currentPlayer === 'O');

    scoreX.textContent = scores.x;
    scoreO.textContent = scores.o;
    scoreDraws.textContent = scores.draws;

    undoBtn.disabled = undoStack.length === 0 || !gameActive || isAiTurn;
}

function openModal() {
    settingsModal.hidden = false;
    document.body.style.overflow = 'hidden';
    modalClose.focus();
}

function closeModal() {
    settingsModal.hidden = true;
    document.body.style.overflow = '';
    settingsBtn.focus();
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    theme = newTheme;
    saveSettings();
    applyTheme();
    document.querySelector(`input[name="theme"][value="${newTheme}"]`).checked = true;
    showToast(`Theme: ${newTheme.charAt(0).toUpperCase() + newTheme.slice(1)}`, 'info');
}

function launchConfetti() {
    const colors = ['#e63946', '#4361ee', '#28a745', '#ffc107', '#f0a500', '#8338ec'];
    const confettiContainer = document.createElement('div');
    confettiContainer.className = 'confetti';
    document.body.appendChild(confettiContainer);

    for (let i = 0; i < 50; i++) {
        const piece = document.createElement('div');
        piece.className = 'confetti-piece';
        piece.style.left = `${Math.random() * 100}%`;
        piece.style.background = colors[Math.floor(Math.random() * colors.length)];
        piece.style.width = `${6 + Math.random() * 8}px`;
        piece.style.height = piece.style.width;
        piece.style.animationDelay = `${Math.random() * 0.5}s`;
        piece.style.animationDuration = `${2 + Math.random() * 2}s`;
        piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
        piece.style.transform = `rotate(${Math.random() * 360}deg)`;
        confettiContainer.appendChild(piece);
    }

    setTimeout(() => confettiContainer.remove(), 4000);
}

function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = {
        success: '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>',
        error: '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>',
        info: '<svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>'
    };

    toast.innerHTML = `${icons[type]}<span>${message}</span>`;
    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('exiting');
        toast.addEventListener('animationend', () => toast.remove());
    }, 3000);
}

function handleCellKeydown(e, index) {
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleCellClick(index);
    }

    const directions = {
        ArrowUp: index - 3,
        ArrowDown: index + 3,
        ArrowLeft: index % 3 === 0 ? index + 2 : index - 1,
        ArrowRight: index % 3 === 2 ? index - 2 : index + 1
    };

    if (directions[e.key] !== undefined) {
        e.preventDefault();
        const target = directions[e.key];
        if (target >= 0 && target < 9) {
            cells[target].focus();
        }
    }
}

document.addEventListener('DOMContentLoaded', init);