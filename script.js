// 1. Player Factory
const createplayer = (name, marker) => {
  return {
    name,
    marker
  };
};

// 2. Cell Factory
function Cell() {
  let value = "";
  return { 
    getValue: () => value,
    placeMarker: (placeMarker) => { value = placeMarker; }   
  };
}

// 3. GameBoard Module (IIFE)
const GameBoard = (() => {
  const board = Array.from({ length: 9 }, () => Cell());

  return {
    getBoard: () => board,
    markCell: (index, playerMarker) => {
      if (board[index].getValue() !== "") return false;
      board[index].placeMarker(playerMarker);
      return true;
    },
    resetBoard: () => {
      board.forEach((cell) => cell.placeMarker(""));
    }
  };
})();

// 4. GameController Factory
function GameController(playerOneName = "Player 1", playerTwoName = "Player 2") {
  const players = [
    createplayer(playerOneName, "X"),
    createplayer(playerTwoName, "O")
  ];

  let activePlayer = players[0];
  let isGameOver = false;

  const winConditions = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
    [0, 4, 8], [2, 4, 6]             // diagonals
  ];

  const switchPlayerTurn = () => {
    activePlayer = activePlayer === players[0] ? players[1] : players[0];
  };

  const getActivePlayer = () => activePlayer;

  const checkWinner = () => {
    const board = GameBoard.getBoard().map((cell) => cell.getValue());
    return winConditions.some(([a, b, c]) => 
      board[a] !== "" &&
      board[a] === board[b] &&
      board[a] === board[c]
    );
  };

  const checkTie = () => {
    return GameBoard.getBoard().every((cell) => cell.getValue() !== "");
  };

  const playRound = (index) => {
    if (isGameOver) return "ended";

    const validMove = GameBoard.markCell(index, activePlayer.marker);
    if (!validMove) return "invalid";

    if (checkWinner()) {
      isGameOver = true;
      return "win";
    }

    if (checkTie()) {
      isGameOver = true;
      return "tie";
    }

    switchPlayerTurn();
    return "next";
  };

  const restartGame = (p1, p2) => {
    players[0].name = p1 || "Player 1";
    players[1].name = p2 || "Player 2";
    GameBoard.resetBoard();
    activePlayer = players[0];
    isGameOver = false;
  };

  return {
    playRound, getActivePlayer, restartGame
  };
}

// 5. ScreenController Module (IIFE)
const ScreenController = (() => {
  let game = GameController();
  const statusEl = document.querySelector("#status");
  const boardEl = document.querySelector("#board");
  const restartBtn = document.querySelector("#restart-btn");
  const p1Input = document.querySelector("#p1-input");
  const p2Input = document.querySelector("#p2-input");

  const updateScreen = (result) => {
    boardEl.textContent = "";

    const board = GameBoard.getBoard();
    const activePlayer = game.getActivePlayer();

    if (result === "win") statusEl.textContent = `${activePlayer.name} Wins 🕺💃🍷! Please restart the game to play again. `;
    else if (result === "tie") statusEl.textContent = "Its a tie 🫢🤗! Please restart the game to play again. ";
    else if (result === "ended") statusEl.textContent = "🚫 Game over! click 'Start / Restart' to play anew game"
    else statusEl.textContent = `${activePlayer.name}'s Turn (${activePlayer.marker})`;

    board.forEach((cell, index) => {
      const btn = document.createElement("button");
      btn.classList.add("cell");
      btn.dataset.index = index;
      btn.textContent = cell.getValue();
      boardEl.appendChild(btn);
    });
  };

  function clickHandlerBoard(e) {
    const selectedIndex = e.target.dataset.index;
    if (selectedIndex === undefined) return;

    const move = game.playRound(selectedIndex);
    if (move === "invalid") return;
    updateScreen(move);
  }

  function handleRestart() {
    game.restartGame(p1Input.value, p2Input.value);
    updateScreen();
  }

  boardEl.addEventListener("click", clickHandlerBoard);
  restartBtn.addEventListener("click", handleRestart);

  // Initial render when screen loads
  updateScreen();
})();