
// 1. GAMEBOARD MODULE (IIFE)
// Encapsulates array state so outer scripts cannot mutate it directly.

const GameBoard = (function() {
    let board = ["", "", "", "", "", "", "", "", ""];

    const getBoard = () => board;

    const setCell = (index, marker) => {
        if (board[index] === "") {
            board[index] = marker;
            return true;
        }
        return false;
    };

    const resetBoard = () => {
        board = ["", "", "", "", "", "", "", "", ""];
    };

    return { getBoard, resetBoard, setCell };
})();



// 2. PLAYER FACTORY
// Instantiates player objects cleanly.

function createPlayer(name, marker) {
    return { name, marker };
}



// 3. GAME CONTROLLER MODULE (IIFE)
// Manages game state rules, turn alternation, and outcome detection.

const GameController = (function() {
    let players = [];
    let activePlayerIndex = 0;
    let isGameOver = false;

    // All 8 possible 3-in-a-row combinations
    const winConditions = [
        [0, 1, 2], 
        [3, 4, 5],
        [6, 7, 8], // Rows
        [0, 3, 6],
        [1, 4, 7], 
        [2, 5, 8], // Columns
        [0, 4, 8],
        [2, 4, 6] // Diagonals
    ];

    const startNewGame = (player1Name, player2Name) => {
        players = [
            createPlayer(player1Name || "Player X", "X"),
            createPlayer(player2Name || "Player O", "O")
        ];
        activePlayerIndex = 0;
        isGameOver = false;
        GameBoard.resetBoard();
    };

    const getActivePlayer = () => players[activePlayerIndex];

    const switchTurn = () => {
        activePlayerIndex = activePlayerIndex === 0 ? 1 : 0;
    };

    const playTurn = (index) => {
        if (isGameOver) return "ended";

        const currentMarker = getActivePlayer().marker;
        const moveSuccessful = GameBoard.setCell(index, currentMarker);

        if (!moveSuccessful) return "invalid";

        const currentBoard = GameBoard.getBoard();

        // Check if current board satisfies any winning condition
        const isWin = winConditions.some(condition => {
            const [a, b, c] = condition;
            return (
                currentBoard[a] !== "" &&
                currentBoard[a] === currentBoard[b] &&
                currentBoard[a] === currentBoard[c]
            );
        });

        if (isWin) {
            isGameOver = true;
            return "win";
        }

        // Check for tie if no empty slots remain
        if (!currentBoard.includes("")) {
            isGameOver = true;
            return "tie";
        }

        switchTurn();
        return "continue";
    };

    return { startNewGame, playTurn, getActivePlayer };
})();


// 4. DISPLAY CONTROLLER MODULE (IIFE)
// Renders the board and binds user interactions to game actions.

const DisplayController = (function() {
    const cells = document.querySelectorAll(".cell");
    const statusText = document.querySelector("#status");
    const startBtn = document.querySelector("#start-btn");
    const restartBtn = document.querySelector("#restart-btn");
    const inputP1 = document.querySelector("#p1-input");
    const inputP2 = document.querySelector("#p2-input");

    const updateDisplay = () => {
        const board = GameBoard.getBoard();
        cells.forEach((cell, i) => {
            cell.textContent = board[i];
        });
    };

    const handleClick = (e) => {
        const index = e.target.getAttribute("data-index");
        const result = GameController.playTurn(index);

        if (result === "invalid" || result === "ended") return;

        updateDisplay();

        if (result === "win") {
            statusText.textContent = `${GameController.getActivePlayer().name} Wins!`;
        } else if (result === "tie") {
            statusText.textContent = "It's a draw!";
        } else {
            statusText.textContent = `${GameController.getActivePlayer().name}'s turn!`;
        }
    };

    const handleGameStart = () => {
        GameController.startNewGame(inputP1.value, inputP2.value);
        updateDisplay();
        statusText.textContent = `${GameController.getActivePlayer().name}'s turn`;
    };

    const init = () => {
        cells.forEach(cell => cell.addEventListener("click", handleClick));
        startBtn.addEventListener("click", handleGameStart);
        restartBtn.addEventListener("click", handleGameStart);
        handleGameStart();
    };

    return { init };
})();

// Initialize the app
DisplayController.init();