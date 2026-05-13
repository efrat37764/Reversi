/**
 * Saves the player's win and time to local storage.
 */
window.saveWinToScores = (playerName, finalScore, playTime) => {
    const rawData = localStorage.getItem('reversi_scores');
    let scores = rawData ? JSON.parse(rawData) : [];

    const newEntry = {
        name: playerName,
        score: finalScore,
        time: playTime
    };
    scores.push(newEntry);

    scores.sort((a, b) => {
        if (b.score !== a.score) {
            return b.score - a.score;
        }
        return a.time.localeCompare(b.time);
    });

    const topTen = scores.slice(0, 8);
    localStorage.setItem('reversi_scores', JSON.stringify(topTen));
};


/**
 * Extracts the play level from the URL query parameters.
 */
export const getLevelFromURL = () => {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('level') || "easy";
};


/**
 * Gets the player name from LocalStorage (saved during login).
 */
export const getPlayerNameFromStorage = () => {
    return localStorage.getItem('active_user') || "Player";
};


/**
 * Converts total seconds into a formatted string (MM:SS).
 * @param {number} totalSeconds 
 * @returns {string} Formatted time string
 */
export const formatTime = (totalSeconds) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};