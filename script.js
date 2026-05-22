
// Cell Factory


function Cell() {

  let value = "";

  const addMarker = (player) => {
    value = player;
  };

  const getValue = () => value;

  return {
    addMarker,
    getValue,
  };

}



// Gameboard Factory


function Gameboard() {

  const rows = 3;
  const columns = 3;

  const board = [];



  // Create board
  for (let i = 0; i < rows; i++) {

    board[i] = [];

    for (let j = 0; j < columns; j++) {

      board[i].push(Cell());

    }

  }



  // Get board
  const getBoard = () => board;



  // Place marker
  const placeMarker = (row, column, player) => {

    const selectedCell = board[row][column];



    // Prevent overwriting
    if (selectedCell.getValue() !== "") {

      return false;

    }



    selectedCell.addMarker(player);

    return true;

  };



  // Reset board
  const resetBoard = () => {

    board.forEach((row) => {

      row.forEach((cell) => {

        cell.addMarker("");

      });

    });

  };



  // Print board to console
  const printBoard = () => {

    const boardValues = board.map((row) =>
      row.map((cell) => cell.getValue())
    );

    console.log(boardValues);

  };



  return {

    getBoard,
    placeMarker,
    resetBoard,
    printBoard,

  };

}




// Game Controller


function GameController(

  playerOneName = "Player One",
  playerTwoName = "Player Two"

) {

  const board = Gameboard();



  const players = [

    {
      name: playerOneName,
      marker: "X",
    },

    {
      name: playerTwoName,
      marker: "O",
    },

  ];



  let activePlayer = players[0];

  let gameOver = false;

  let winner = null;



  const winningPatterns = [

    // Rows
    [[0, 0], [0, 1], [0, 2]],
    [[1, 0], [1, 1], [1, 2]],
    [[2, 0], [2, 1], [2, 2]],

    // Columns
    [[0, 0], [1, 0], [2, 0]],
    [[0, 1], [1, 1], [2, 1]],
    [[0, 2], [1, 2], [2, 2]],

    // Diagonals
    [[0, 0], [1, 1], [2, 2]],
    [[0, 2], [1, 1], [2, 0]],

  ];



  // Switch turns
  const switchPlayerTurn = () => {

    activePlayer =
      activePlayer === players[0]
        ? players[1]
        : players[0];

  };



  const getActivePlayer = () => activePlayer;

  const getGameOver = () => gameOver;

  const getWinner = () => winner;



  // Check winner
  const checkWinner = () => {

    const currentBoard = board.getBoard();



    const boardValues = currentBoard.map((row) =>
      row.map((cell) => cell.getValue())
    );



    for (let pattern of winningPatterns) {

      const [a, b, c] = pattern;



      const firstCell =
        boardValues[a[0]][a[1]];

      const secondCell =
        boardValues[b[0]][b[1]];

      const thirdCell =
        boardValues[c[0]][c[1]];



      if (

        firstCell !== "" &&
        firstCell === secondCell &&
        secondCell === thirdCell

      ) {

        winner = activePlayer;

        gameOver = true;

        return true;

      }

    }



    return false;

  };



  // Check tie
  const checkTie = () => {

    const currentBoard = board.getBoard();



    const boardValues = currentBoard.map((row) =>
      row.map((cell) => cell.getValue())
    );



    const allFilled = boardValues.every((row) =>
      row.every((cell) => cell !== "")
    );



    if (allFilled) {

      gameOver = true;

      return true;

    }



    return false;

  };



  // Play one round
  const playRound = (row, column) => {

    if (gameOver) return;



    const successfulMove = board.placeMarker(

      row,
      column,
      activePlayer.marker

    );



    // Stop if cell already occupied
    if (!successfulMove) {

      return;

    }



    board.printBoard();



    // Check winner
    if (checkWinner()) {

      console.log(`${activePlayer.name} wins!`);

      return;

    }



    // Check tie
    if (checkTie()) {

      console.log("It's a tie!");

      return;

    }



    switchPlayerTurn();

    console.log(`${activePlayer.name}'s turn`);

  };



  // Restart game
  const restartGame = () => {

    board.resetBoard();

    activePlayer = players[0];

    gameOver = false;

    winner = null;

  };



  return {

    playRound,
    getActivePlayer,
    getBoard: board.getBoard,
    getGameOver,
    getWinner,
    restartGame,

  };

}




// Screen Controller Module


const ScreenController = (() => {

  const game = GameController();



  const boardDiv =
    document.querySelector(".board");

  const turnDiv =
    document.querySelector(".turn");

  const restartBtn =
    document.querySelector(".restart");



  // Render board
  const updateScreen = () => {

    boardDiv.textContent = "";



    const board =
      game.getBoard();

    const activePlayer =
      game.getActivePlayer();



    // Display turn
    if (game.getGameOver()) {

      const winner =
        game.getWinner();



      turnDiv.textContent = winner
        ? `${winner.name} wins!`
        : "It's a tie!";

    }

    else {

      turnDiv.textContent =
        `${activePlayer.name}'s turn`;

    }



    // Render board
    board.forEach((row, rowIndex) => {

      row.forEach((cell, columnIndex) => {

        const button =
          document.createElement("button");



        button.classList.add("cell");



        button.dataset.row =
          rowIndex;

        button.dataset.column =
          columnIndex;



        button.textContent =
          cell.getValue();



        boardDiv.appendChild(button);

      });

    });

  };



  // Handle board click
  const clickHandlerBoard = (e) => {

    const selectedRow =
      e.target.dataset.row;

    const selectedColumn =
      e.target.dataset.column;



    // Ignore empty board clicks
    if (

      selectedRow === undefined ||
      selectedColumn === undefined

    ) {

      return;

    }



    game.playRound(

      Number(selectedRow),
      Number(selectedColumn)

    );



    updateScreen();

  };



  // Restart game
  const clickRestart = () => {

    game.restartGame();

    updateScreen();

  };



  boardDiv.addEventListener(
    "click",
    clickHandlerBoard
  );



  restartBtn.addEventListener(
    "click",
    clickRestart
  );



  // Initial render
  updateScreen();

})();