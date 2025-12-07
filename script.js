'use strict';

//gameboard module
//gameboard consists of 9 grids which is an array (3 rows and 3 columns)
//each grid will take player marker
//grids need to be checked to see if it's empty or not
//if it's empty you can put the player marker on it and push it's value the array

//gameController
//player has name and marker
//player has turn so i need to keep track of that
//player puts his marker in the gameboard
//each time player puts a marker the values of the gameboards need to be checked to see if it achieves the winning pattern.
//winning pattern is 3 diagonal or vertical or horizontal wins.
//after putting a marker we need to switch player's turn
//after the round's end we need to announce the result of the round
//we need a button to restart the game after the announcment
//when we restart the announcment dissappears and grids are resetted

const gameboard = (function () {
  const board = [];
  function fillBoard() {
    for (let i = 0; i < 3; i++) {
      board[i] = [];
      for (let j = 0; j < 3; j++) {
        board[i].push(0);
      }
    }
  }
  fillBoard();
  function resetBoard() {
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        board[i][j] = 0;
      }
    }
  }
  const getBoard = () => board;
  function putMarker(cell, marker) {
    const [row, col] = cell;
    if (board[row][col]) {
      return false;
    } else {
      board[row][col] = marker;
      return true;
    }
  }
  return { putMarker, getBoard, resetBoard };
})();

function createPlayer(name, marker) {
  return { name, marker };
}

const gameController = (function () {
  const board = gameboard.getBoard();
  const player1 = createPlayer('player1', 'X');
  const player2 = createPlayer('player2', 'O');
  let currentPlayer = player1;
  let gameover = false;

  function togglePlayerTurn() {
    currentPlayer = currentPlayer === player1 ? player2 : player1;
  }
  function winningPattern(marker) {
    //horizontal
    for (const row of board) {
      if (row.every((cell) => cell === marker)) {
        return true;
      }
    }
    //vertical
    for (let i = 0; i < 3; i++) {
      if (
        board[0][i] === marker &&
        board[1][i] === marker &&
        board[2][i] === marker
      ) {
        return true;
      }
    }
    //diagonal
    if (
      board[0][0] === marker &&
      board[1][1] === marker &&
      board[2][2] === marker
    ) {
      return true;
    }

    // Diagonal check (top-right to bottom-left)
    if (
      board[0][2] === marker &&
      board[1][1] === marker &&
      board[2][0] === marker
    ) {
      return true;
    }
    return false;
  }
  function checkDraw() {
    return board.every((row) => row.every((cell) => cell !== 0));
  }
  function announceWinner(marker) {
    console.log(marker);
  }
  function restart() {
    gameboard.resetBoard();
    currentPlayer = player1;
    gameover = false;
  }
  function playRound(markerPosition) {
    if (gameover) {
      console.log('GameOver');
      return;
    }
    if (markerPosition.some((pos) => pos > 2 || pos < 0)) return;
    const isPutMarker = gameboard.putMarker(
      markerPosition,
      currentPlayer.marker
    );

    if (!isPutMarker) {
      return;
    }

    if (winningPattern(currentPlayer.marker)) {
      announceWinner(currentPlayer.name);
      gameover = true;
    } else if (checkDraw()) {
      announceWinner('Draw');
      gameover = true;
    } else {
      togglePlayerTurn();
    }

    console.log(board);
  }
  return { playRound, restart };
})();
gameController.playRound([1, 1]);
gameController.playRound([1, 2]);
gameController.playRound([1, 0]);
gameController.playRound([0, 1]);
gameController.playRound([0, 2]);
gameController.playRound([0, 0]);
gameController.playRound([2, 1]);
gameController.playRound([2, 0]);
gameController.playRound([2, 2]);

gameController.restart()
gameController.playRound([1, 1]);
gameController.playRound([1, 2]);
gameController.playRound([1, 0]);
gameController.playRound([0, 1]);
gameController.playRound([0, 2]);
gameController.playRound([0, 0]);
gameController.playRound([2, 1]);
gameController.playRound([2, 0]);
gameController.playRound([2, 2]);

