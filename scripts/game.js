import { createBoard, getAllValidMoves, getPiecesToFlip, getBestMove, calculateScore } from './game-logic.js';
import { getPlayerNameFromURL, formatTime } from './ui-utils.js';

let gameBoard = [];

let playerName = "Player";
let currentPlayer = 1;
let currentLevel = 'easy';

let gameInterval;
let totalSeconds = 0;
let modalTimeout;


/**
 * Updates the turn message at the top
 */
const updateStatusMessage = () => {
    const statusDiv = document.querySelector('#status-message');
    const blackScoreEl = document.querySelector('#black-score');
    const whiteScoreEl = document.querySelector('#white-score');

    if (statusDiv) {
        statusDiv.textContent = (currentPlayer === 1) ? "Black's Turn" : "White's Turn";
    }
    if (blackScoreEl)
        blackScoreEl.textContent = calculateScore(gameBoard, 1);
    if (whiteScoreEl)
        whiteScoreEl.textContent = calculateScore(gameBoard, 2);
        
    document.body.className = (currentPlayer === 1) ? 'game-page turn-black' : 'game-page turn-white';
};


/**
 * Timer display update function
 */
const updateTimerDisplay = () => {
    const timerElement = document.querySelector('#game-timer');
    if (timerElement) {
        timerElement.textContent = formatTime(totalSeconds);
    }
};


/**
 * Timer stop function
 */
const stopTimer = () => {
    clearInterval(gameInterval);
};


/**
 * Timer start function
 */
const startTimer = () => {
    stopTimer();
    totalSeconds = 0;
    updateTimerDisplay();

    gameInterval = setInterval(() => {
        totalSeconds++;
        updateTimerDisplay();
    }, 1000);
};


/**
 *  * Displays a custom modal message
 * @param {string} title - Message title
 * @param {string} text - Message content
 * @param {boolean} isGameOver - Whether to close automatically (default: true)
 */
const showMessage = (title, text, isGameOver = false) => {
    const modal = document.querySelector('#message-modal');
    const titleEl = document.querySelector('#modal-title');
    const textEl = document.querySelector('#modal-text');

    const playAgainBtn = document.querySelector('#play-again-btn');
    const scoresBtn = document.querySelector('#go-to-scores-btn');
    const backHomeBtn = document.querySelector('#back-home-btn');

    clearTimeout(modalTimeout);

    titleEl.textContent = title;
    textEl.textContent = text;

    if (isGameOver) {
        playAgainBtn.style.display = 'block';
        scoresBtn.style.display = 'block';
        backHomeBtn.style.display = 'block';

        playAgainBtn.onclick = () => {
            modal.style.display = 'none';
            startGame();
        };

        scoresBtn.onclick = () => {
            window.location.href = 'scores.html';
        };

        backHomeBtn.onclick = () => {
            window.location.href = '../index.html';
        };
    }
    else {
        playAgainBtn.style.display = 'none';
        scoresBtn.style.display = 'none';
        backHomeBtn.style.display = 'none';

        setTimeout(() => {
            modal.style.display = 'none';
        }, 2500);
    }
    modal.style.display = 'flex';
};


/**
 * Handles the end-of-game event
 * @param {number} blackScore - The number of discs of the black player.
 * @param {number} whiteScore - The number of discs of the white player.
 * @param {string} finalTime - The final elapsed time in MM:SS format.
 */
const handleGameOver = (blackScore, whiteScore, finalTime) => {
    stopTimer();

    const isPlayerWinner = blackScore > whiteScore;

    if (isPlayerWinner) {
        saveWinToScores(playerName, blackScore, finalTime);
    }

    let line1 = (blackScore > whiteScore) ? `כל הכבוד ${playerName}, ניצחת` : 
                (whiteScore > blackScore) ? "המחשב ניצח הפעם..." : "תיקו! איזה קרב צמוד.";
    
    let line2 = `זמן כולל: ${finalTime}`;
    let line3 = `ניקוד סופי - שחור: ${blackScore} | לבן: ${whiteScore}`;
    
    showMessage("Game Over", `${line1}\n${line2}\n${line3}`, true);
};


/**
 * Monitors game status: checks for game over, skips turns, or triggers computer moves.
 */
const checkGameStatus = () => {
    const nextMoves = getAllValidMoves(gameBoard, currentPlayer);

    if (nextMoves.length === 0) {
        const otherPlayer = (currentPlayer === 1) ? 2 : 1;
        const otherMoves = getAllValidMoves(gameBoard, otherPlayer);

        if (otherMoves.length === 0) {
            const finalTime = document.querySelector('#game-timer').textContent;
            handleGameOver(calculateScore(gameBoard, 1), calculateScore(gameBoard, 2), finalTime);
            return;
        }

        const winnerName = (currentPlayer === 1 ? "Black" : "White");
        showMessage("Turn Skipped", `${winnerName} has no moves. Passing turn.`, false);

        currentPlayer = otherPlayer;
        updateStatusMessage();

        if (currentPlayer === 2) {
            setTimeout(computerMove, 600);
        }
    } 
    else {
        if (currentPlayer === 2) {
            setTimeout(computerMove, 600);
        }
    }
};


/**
 * Computer logic for making a move
 */
const computerMove = () => {
    const moves = getAllValidMoves(gameBoard, 2);

    if (moves.length > 0) {
        let selectedMove;

        if (currentLevel === 'easy') {
            const randomIndex = Math.floor(Math.random() * moves.length);
            selectedMove = moves[randomIndex];
        }
        else {
            selectedMove = getBestMove(gameBoard, moves, currentLevel);
        }

        setTimeout(() => {
            handleSquareClick(selectedMove.r, selectedMove.c, true);
        }, 1000);
    }
};


/**
 * Handles a click on a board square.
 * @param {number} row 
 * @param {number} col 
 */
const handleSquareClick = (row, col, isComputer = false) => {

    if (!isComputer && currentPlayer === 2) {
        return;
    }

    if (gameBoard[row][col] !== 0) {
        return;
    }

    const flips = getPiecesToFlip(gameBoard, row, col, currentPlayer);

    if (flips.length === 0) {
        return;
    }

    gameBoard[row][col] = currentPlayer;
    flips.forEach(pos => {
        gameBoard[pos.r][pos.c] = currentPlayer;
    });

    renderBoard(gameBoard);
    currentPlayer = (currentPlayer === 1) ? 2 : 1;
    updateStatusMessage();

    setTimeout(() => {
        checkGameStatus();
    }, 100);
};


/**
 * Renders the virtual board array into the physical DOM.
 * @param {Array[]} board - The 2D array representing the board.
 */
const renderBoard = (board) => {
    const boardElement = document.querySelector('#game-board');
    if (!boardElement) return;

    boardElement.innerHTML = '';

    board.forEach((row, rowIndex) => {
        row.forEach((cellValue, colIndex) => {
            const square = document.createElement('div');
            square.classList.add('square');

            square.dataset.row = rowIndex;
            square.dataset.col = colIndex;

            square.addEventListener('click', () => handleSquareClick(rowIndex, colIndex));

            if (cellValue !== 0) {
                const disc = document.createElement('div');
                disc.classList.add('disc');
                disc.classList.add(cellValue === 1 ? 'black' : 'white');
                square.appendChild(disc);
            }
            boardElement.appendChild(square);
        });
    });
};


/**
 * Function that actually starts the game logic
 */
const startGame = () => {
    gameBoard = createBoard();
    renderBoard(gameBoard);
    currentPlayer = 1;
    updateStatusMessage();
    checkGameStatus();
    startTimer();
};


/**
 * Handles the game pause logic.
 */
const handlePause = () => {
    stopTimer();

    showMessage("Game Paused", "The game is on hold. Ready to continue?", true);

    const playAgainBtn = document.querySelector('#play-again-btn');
    playAgainBtn.textContent = "Resume";
    document.querySelector('#go-to-scores-btn').style.display = 'none';

    playAgainBtn.onclick = () => {
        const modal = document.querySelector('#message-modal');
        modal.style.display = 'none';

        gameInterval = setInterval(() => {
            totalSeconds++;
            updateTimerDisplay();
        }, 1000);
    };
};


/**
 * Initializes the game UI, handles modals and player name.
 */
const initializeGame = () => {

    playerName = getPlayerNameFromURL();
    const nameDisplay = document.querySelector('#player-name-display');
    if (nameDisplay) 
        nameDisplay.textContent = playerName;

    const levelButtons = document.querySelectorAll('.level-btn');
    const levelModal = document.querySelector('#level-modal');

    levelButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            currentLevel = btn.getAttribute('data-level');
            console.log("Level selected:", currentLevel);
            
            levelModal.style.display = 'none';
            startGame();
        });
    });

    const openRulesLink = document.querySelector('#open-rules');
    const rulesModal = document.querySelector('#rules-modal');

    if (openRulesLink) {
        openRulesLink.addEventListener('click', (e) => {
            e.preventDefault();
            rulesModal.style.display = 'flex';
        });
    }

    const closeX = document.querySelector('#close-rules-x');
    if (closeX) {
        closeX.addEventListener('click', () => {
            rulesModal.style.display = 'none';
        });
    }

    const restartBtn = document.querySelector('#restart-btn');
    if (restartBtn) {
        restartBtn.addEventListener('click', () => {
            startGame();
        });
    }

    const pauseBtn = document.querySelector('#pause-btn');
    if (pauseBtn) {
        pauseBtn.addEventListener('click', handlePause);
    }
};


window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        const modal = document.querySelector('#message-modal');
        if (modal) {
            modal.style.display = 'none';
            
            gameInterval = setInterval(() => {
                totalSeconds++;
                updateTimerDisplay();
            }, 1000);
        }
    }
});

window.addEventListener('DOMContentLoaded', initializeGame);