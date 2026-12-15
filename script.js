/**
 * Tic-Tac-Toe
 * Play vs friend or AI (minimax). Difficulty: easy / medium / hard.
 */

(function () {
    'use strict';

    const WINS = [
        [0,1,2],[3,4,5],[6,7,8],
        [0,3,6],[1,4,7],[2,5,8],
        [0,4,8],[2,4,6]
    ];

    const state = {
        board: Array(9).fill(null),
        currentPlayer: 'X',
        mode: 'pvp',          // 'pvp' | 'ai'
        difficulty: 'hard',
        gameOver: false,
        scores: { X: 0, O: 0, draw: 0 },
        history: [],
    };

    const $ = (s) => document.querySelector(s);
    const cells = () => document.querySelectorAll('.cell');

    function checkWinner(b) {
        for (const [a,c,d] of WINS) {
            if (b[a] && b[a] === b[c] && b[a] === b[d]) return b[a];
        }
        if (b.every(Boolean)) return 'draw';
        return null;
    }

    function minimax(b, isMax, depth, maxDepth) {
        const result = checkWinner(b);
        if (result === 'O') return 10 - depth;
        if (result === 'X') return depth - 10;
        if (result === 'draw') return 0;
        if (depth >= maxDepth) return 0;

        if (isMax) {
            let best = -Infinity;
            for (let i = 0; i < 9; i++) {
                if (!b[i]) {
                    b[i] = 'O';
                    best = Math.max(best, minimax(b, false, depth + 1, maxDepth));
                    b[i] = null;
                }
            }
            return best;
        } else {
            let best = Infinity;
            for (let i = 0; i < 9; i++) {
                if (!b[i]) {
                    b[i] = 'X';
                    best = Math.min(best, minimax(b, true, depth + 1, maxDepth));
                    b[i] = null;
                }
            }
            return best;
        }
    }

    function bestMove() {
        let bestScore = -Infinity;
        let move = -1;
        const maxDepth = state.difficulty === 'hard' ? 9 : state.difficulty === 'medium' ? 3 : 1;
        for (let i = 0; i < 9; i++) {
            if (!state.board[i]) {
                state.board[i] = 'O';
                const score = minimax(state.board, false, 0, maxDepth);
                state.board[i] = null;
                if (score > bestScore) {
                    bestScore = score;
                    move = i;
                }
            }
        }
        return move;
    }

    function randomMove() {
        const empty = state.board.map((v,i) => v ? null : i).filter(v => v !== null);
        return empty[Math.floor(Math.random() * empty.length)];
    }

    function aiMove() {
        if (state.gameOver) return;
        setTimeout(() => {
            let move;
            if (state.difficulty === 'easy' && Math.random() < 0.6) {
                move = randomMove();
            } else if (state.difficulty === 'medium' && Math.random() < 0.3) {
                move = randomMove();
            } else {
                move = bestMove();
            }
            makeMove(move, 'O');
        }, 400);
    }

    function makeMove(index, player) {
        if (state.gameOver || state.board[index]) return;
        state.board[index] = player;
        const cell = cells()[index];
        cell.textContent = player;
        cell.classList.add(player.toLowerCase());
        cell.disabled = true;

        const result = checkWinner(state.board);
        if (result) {
            endGame(result);
            return;
        }
        state.currentPlayer = player === 'X' ? 'O' : 'X';
        updateStatus();
        if (state.mode === 'ai' && state.currentPlayer === 'O') {
            aiMove();
        }
    }

    function endGame(result) {
        state.gameOver = true;
        let message;
        if (result === 'draw') {
            message = "It's a draw!";
            state.scores.draw++;
            $('#score-draw').textContent = state.scores.draw;
        } else {
            message = `Player ${result} wins!`;
            state.scores[result]++;
            $(`#score-${result.toLowerCase()}`).textContent = state.scores[result];
            // Highlight winning line
            for (const [a,c,d] of WINS) {
                if (state.board[a] === result && state.board[c] === result && state.board[d] === result) {
                    cells()[a].classList.add('win');
                    cells()[c].classList.add('win');
                    cells()[d].classList.add('win');
                }
            }
        }
        $('#status').textContent = message;
        addHistory(message);
    }

    function updateStatus() {
        const name = state.mode === 'ai' && state.currentPlayer === 'O' ? 'AI' : `Player ${state.currentPlayer}`;
        $('#status').textContent = `${name}'s turn`;
    }

    function newGame() {
        state.board = Array(9).fill(null);
        state.currentPlayer = 'X';
        state.gameOver = false;
        cells().forEach(c => {
            c.textContent = '';
            c.className = 'cell';
            c.disabled = false;
        });
        updateStatus();
        if (state.mode === 'ai' && state.currentPlayer === 'O') aiMove();
    }

    function resetScores() {
        state.scores = { X: 0, O: 0, draw: 0 };
        $('#score-x').textContent = '0';
        $('#score-o').textContent = '0';
        $('#score-draw').textContent = '0';
        state.history = [];
        renderHistory();
    }

    function addHistory(msg) {
        const time = new Date().toLocaleTimeString();
        state.history.unshift(`${time} — ${msg}`);
        if (state.history.length > 20) state.history.pop();
        renderHistory();
    }

    function renderHistory() {
        const list = $('#history-list');
        if (state.history.length === 0) {
            list.innerHTML = '<div class="history-empty">No games played yet</div>';
            return;
        }
        list.innerHTML = state.history.map(h => `<div class="history-item">${h}</div>`).join('');
    }

    function setMode(mode) {
        state.mode = mode;
        $('#mode-pvp').classList.toggle('active', mode === 'pvp');
        $('#mode-ai').classList.toggle('active', mode === 'ai');
        $('#ai-difficulty').hidden = mode !== 'ai';
        newGame();
        resetScores();
    }

    function init() {
        cells().forEach(cell => {
            cell.addEventListener('click', () => {
                if (state.mode === 'ai' && state.currentPlayer === 'O') return;
                makeMove(parseInt(cell.dataset.index, 10), state.currentPlayer);
            });
        });
        $('#mode-pvp').addEventListener('click', () => setMode('pvp'));
        $('#mode-ai').addEventListener('click', () => setMode('ai'));
        $('#difficulty-select').addEventListener('change', (e) => {
            state.difficulty = e.target.value;
            newGame();
        });
        $('#reset-btn').addEventListener('click', newGame);
        $('#reset-scores-btn').addEventListener('click', resetScores);

        // Keyboard
        document.addEventListener('keydown', (e) => {
            if (e.key >= '1' && e.key <= '9') {
                const idx = parseInt(e.key, 10) - 1;
                if (state.mode === 'ai' && state.currentPlayer === 'O') return;
                makeMove(idx, state.currentPlayer);
            } else if (e.key === 'r' || e.key === 'R') {
                newGame();
            }
        });

        renderHistory();
        updateStatus();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
