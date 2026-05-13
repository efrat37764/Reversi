/**
 * checks if a move is valid and returns the pieces to flip
 */
export const getPiecesToFlip = (board, row, col, color) => {
    const piecesToFlip = [];
    const opponent = (color === 1) ? 2 : 1;

    const directions = [
        [0, 1], [0, -1], [1, 0], [-1, 0],
        [1, 1], [1, -1], [-1, 1], [-1, -1]
    ];

    directions.forEach(([dr, dc]) => {
        let r = row + dr;
        let c = col + dc;
        let potentialFlip = [];

        while (r >= 0 && r < 8 && c >= 0 && c < 8 && board[r][c] === opponent) {
            potentialFlip.push({ r, c });
            r += dr;
            c += dc;
        }

        if (r >= 0 && r < 8 && c >= 0 && c < 8 && board[r][c] === color) {
            if (potentialFlip.length > 0) {
                piecesToFlip.push(...potentialFlip);
            }
        }
    });
    return piecesToFlip;
};


/**
 * Finds all valid moves for the computer (White)
 */
export const getAllValidMoves = (board, color) => {
    const validMoves = [];
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            if (board[r][c] === 0) {
                const flips = getPiecesToFlip(board, r, c, color);
                if (flips.length > 0) {
                    validMoves.push({ r, c });
                }
            }
        }
    }
    return validMoves;
};


/**
 * Creates an 8x8 matrix for Reversi
 */
export const createBoard = () => {
    const size = 8;
    let board = [];
    for (let i = 0; i < size; i++) {
        board[i] = new Array(size).fill(0);
    }
    board[3][3] = 2;
    board[3][4] = 1;
    board[4][3] = 1;
    board[4][4] = 2;

    return board;
};


/**
 * Logic for Hard Level: Finds the move that flips the most pieces
 */
export const getBestMove = (board, moves, level) => {
    let bestMove = moves[0];
    let maxScore = -1;

    moves.forEach(move => {
        let currentScore = getPiecesToFlip(board, move.r, move.c, 2).length;

        if (level === 'hard') {
            if ((move.r === 0 || move.r === 7) && (move.c === 0 || move.c === 7)) {
                currentScore += 100;
            }
        }

        if (currentScore > maxScore) {
            maxScore = currentScore;
            bestMove = move;
        }
    });
    return bestMove;
};


/**
 * Calculates the total score for a specific player color.
 * @param {number} color - The player color (1 for Black, 2 for White).
 * @returns {number} The total count of pieces on the board.
 */
export const calculateScore = (board, color) => {
    return board.flat().filter(cell => cell === color).length;
};