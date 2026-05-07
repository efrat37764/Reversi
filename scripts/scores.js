/**
 * Function to retrieve the list of records from LocalStorage
 */
const getTopScores = () => {
    const rawData = localStorage.getItem('reversi_scores');
    const scores = rawData ? JSON.parse(rawData) : [];
    
    return scores.sort((a, b) => b.score - a.score);
};


/**
 * A function that renders the table into HTML
 */
const renderScoreTable = () => {
    const tableBody = document.querySelector('#scores-table-body');
    if (!tableBody) 
        return;

    const topScores = getTopScores();
    tableBody.innerHTML = '';

    if (topScores.length === 0) {
        return;
    }

    topScores.forEach((entry, index) => {
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td>${index + 1}</td>
            <td>${entry.name}</td>
            <td>${entry.score}</td>
            <td>${entry.time || '--:--'}</td>
        `;
        
        tableBody.appendChild(row);
    });
};


/**
 * Function to clear all scores from storage
 */
const clearAllScores = () => {
        localStorage.removeItem('reversi_scores');
        renderScoreTable();
};


document.addEventListener('DOMContentLoaded', () => {
    renderScoreTable();

    const clearBtn = document.querySelector('#clear-scores-btn');
    if (clearBtn) {
        clearBtn.addEventListener('click', clearAllScores);
    }

    const backBtn = document.querySelector('#back-btn');
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            window.history.back(); 
        });
    }
});