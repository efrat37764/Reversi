import { createBoard, getAllValidMoves, getPiecesToFlip, getBestMove, calculateScore } from './play-logic.js';
import { getLevelFromURL, getPlayerNameFromStorage, formatTime } from './ui-utils.js';

let playBoard = [];

let playerName = "Player";
let currentPlayer = 1;
let currentLevel = 'easy';

let playInterval;
let totalSeconds = 0;
let modalTimeout;

const moveSound = document.getElementById('moveSound');
const winSound = document.getElementById('winSound');

if (moveSound) moveSound.volume = 0.2;
if (winSound) winSound.volume = 0.4;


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
        blackScoreEl.textContent = calculateScore(playBoard, 1);
    if (whiteScoreEl)
        whiteScoreEl.textContent = calculateScore(playBoard, 2);
        
    document.body.className = (currentPlayer === 1) ? 'play-page turn-black' : 'play-page turn-white';
};


/**
 * Timer display update function
 */
const updateTimerDisplay = () => {
    const timerElement = document.querySelector('#play-timer');
    if (timerElement) {
        timerElement.textContent = formatTime(totalSeconds);
    }
};


/**
 * Timer stop function
 */
const stopTimer = () => {
    clearInterval(playInterval);
};


/**
 * Timer start function
 */
const startTimer = () => {
    stopTimer();
    totalSeconds = 0;
    updateTimerDisplay();

    playInterval = setInterval(() => {
        totalSeconds++;
        updateTimerDisplay();
    }, 1000);
};


/**
 *  * Displays a custom modal message
 * @param {string} title - Message title
 * @param {string} text - Message content
 * @param {boolean} isplayOver - Whether to close automatically (default: true)
 */
const showMessage = (title, text, isplayOver = false) => {
    const modal = document.querySelector('#message-modal');
    const titleEl = document.querySelector('#modal-title');
    const textEl = document.querySelector('#modal-text');

    const playAgainBtn = document.querySelector('#play-again-btn');
    const scoresBtn = document.querySelector('#go-to-scores-btn');
    const backHomeBtn = document.querySelector('#back-home-btn');

    clearTimeout(modalTimeout);

    titleEl.textContent = title;
    textEl.textContent = text;

    if (isplayOver) {
        playAgainBtn.style.display = 'block';
        scoresBtn.style.display = 'block';
        backHomeBtn.style.display = 'block';

        playAgainBtn.onclick = () => {
            modal.style.display = 'none';
            startplay();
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
 * Handles the end-of-play event
 * @param {number} blackScore - The number of discs of the black player.
 * @param {number} whiteScore - The number of discs of the white player.
 * @param {string} finalTime - The final elapsed time in MM:SS format.
 */
const handleplayOver = (blackScore, whiteScore, finalTime) => {
    stopTimer();

    const isPlayerWinner = blackScore > whiteScore;

    if (isPlayerWinner) {
        saveWinToScores(playerName, blackScore, finalTime);
    }

    if (winSound) {
        winSound.play().catch(e => console.log("Audio play blocked"));
    }

    let line1 = (blackScore > whiteScore) ? `כל הכבוד ${playerName} ניצחת` : 
                (whiteScore > blackScore) ? "...המחשב ניצח הפעם" : "תיקו! איזה קרב צמוד.";
    
    let line2 = `זמן כולל: ${finalTime}`;
    let line3 = `ניקוד סופי - שחור: ${blackScore} | לבן: ${whiteScore}`;
    
    showMessage("Game Over", `${line1}\n${line2}\n${line3}`, true);
};


/**
 * Monitors play status: checks for play over, skips turns, or triggers computer moves.
 */
const checkplayStatus = () => {
    const nextMoves = getAllValidMoves(playBoard, currentPlayer);

    if (nextMoves.length === 0) {
        const otherPlayer = (currentPlayer === 1) ? 2 : 1;
        const otherMoves = getAllValidMoves(playBoard, otherPlayer);

        if (otherMoves.length === 0) {
            const finalTime = document.querySelector('#play-timer').textContent;
            handleplayOver(calculateScore(playBoard, 1), calculateScore(playBoard, 2), finalTime);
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
    const moves = getAllValidMoves(playBoard, 2);

    if (moves.length > 0) {
        let selectedMove;

        if (currentLevel === 'easy') {
            const randomIndex = Math.floor(Math.random() * moves.length);
            selectedMove = moves[randomIndex];
        }
        else {
            selectedMove = getBestMove(playBoard, moves, currentLevel);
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

    if (playBoard[row][col] !== 0) {
        return;
    }

    const flips = getPiecesToFlip(playBoard, row, col, currentPlayer);

    if (flips.length === 0) {
        return;
    }

    playBoard[row][col] = currentPlayer;
    flips.forEach(pos => {
        playBoard[pos.r][pos.c] = currentPlayer;
    });

    if (moveSound) {
        moveSound.currentTime = 0;
        moveSound.play().catch(e => console.log("Audio play blocked"));
    }

    renderBoard(playBoard);
    currentPlayer = (currentPlayer === 1) ? 2 : 1;
    updateStatusMessage();

    setTimeout(() => {
        checkplayStatus();
    }, 100);
};


/**
 * Renders the virtual board array into the physical DOM.
 * @param {Array[]} board - The 2D array representing the board.
 */
const renderBoard = (board) => {
    const boardElement = document.querySelector('#play-board');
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
 * Function that actually starts the play logic
 */
const startplay = () => {
    playBoard = createBoard();
    renderBoard(playBoard);
    currentPlayer = 1;
    updateStatusMessage();
    checkplayStatus();
    startTimer();
};


/**
 * Handles the play pause logic.
 */
const handlePause = () => {
    stopTimer();

    showMessage("game Paused", "The game is on hold. Ready to continue?", true);

    const playAgainBtn = document.querySelector('#play-again-btn');
    playAgainBtn.textContent = "Resume";
    document.querySelector('#go-to-scores-btn').style.display = 'none';

    playAgainBtn.onclick = () => {
        const modal = document.querySelector('#message-modal');
        modal.style.display = 'none';

        playInterval = setInterval(() => {
            totalSeconds++;
            updateTimerDisplay();
        }, 1000);
    };
};


/**
 * Initializes the play UI, handles modals and player name.
 */
const initializeplay = () => {
    playerName = getPlayerNameFromStorage();
    currentLevel = getLevelFromURL();

    const nameDisplay = document.querySelector('#player-name-display');
    if (nameDisplay) 
        nameDisplay.textContent = playerName;

    const levelModal = document.querySelector('#level-modal');
    const urlParams = new URLSearchParams(window.location.search);

    if (urlParams.has('level')) {
        levelModal.style.display = 'none';
        startplay();
    }
    else {
        levelModal.style.display = 'flex';
    }

    const levelButtons = document.querySelectorAll('.level-btn');
    levelButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            currentLevel = btn.getAttribute('data-level');
            const newUrl = new URL(window.location);
            newUrl.searchParams.delete('user'); 
            newUrl.searchParams.set('level', currentLevel);
            window.history.pushState({}, '', newUrl);

            levelModal.style.display = 'none';
            startplay();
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
            startplay();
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
            
            playInterval = setInterval(() => {
                totalSeconds++;
                updateTimerDisplay();
            }, 1000);
        }
    }
});

window.addEventListener('DOMContentLoaded', initializeplay);