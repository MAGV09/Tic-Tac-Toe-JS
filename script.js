'use strict';

const gameboard = (function () {
  const board = [];
  function fillBoard() {
    for (let i = 0; i < 3; i++) {
      board[i] = [];
      for (let j = 0; j < 3; j++) {
        board[i].push('');
      }
    }
  }
  fillBoard();

  function resetBoard() {
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        board[i][j] = '';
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
  let score = 0;
  const getScore = () => score;
  const increaseScore = () => score++;
  const resetScore = () => (score = 0);
  return { name, marker, getScore, increaseScore, resetScore };
}

const gameController = (function () {
  const board = gameboard.getBoard();
  const player1 = createPlayer('player1', 'X');
  const player2 = createPlayer('player2', 'O');
  let currentPlayer = player1;
  let gameover = false;
  let result = '';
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

    // Diagonal (top-right to bottom-left)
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
    return board.every((row) => row.every((cell) => cell !== ''));
  }
  function announceResult() {
    if (result === 'Draw') {
      return result;
    }
    if (result) {
      return `${result} Won`;
    }
  }
  function restart() {
    nextRound();
    player1.resetScore();
    player2.resetScore();
  }
  const getCurrentPlayer = () => currentPlayer;
  function nextRound() {
    gameboard.resetBoard();
    currentPlayer = player1;
    gameover = false;
    result = '';
  }
  function playRound(markerPosition) {
    if (gameover) {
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
      result = currentPlayer.name;
      currentPlayer.increaseScore();
      gameover = true;
    } else if (checkDraw()) {
      result = 'Draw';
      gameover = true;
    } else {
      togglePlayerTurn();
    }
  }
  return {
    playRound,
    restart,
    nextRound,
    getCurrentPlayer,
    announceResult,
    player1,
    player2,
  };
})();

const gameRender = function () {
  const gridsContainer = document.querySelector('#gameboard-el');
  const player1El = document.querySelector('#player1-el');
  const player1Score = document.querySelector('#player1-score');
  const player2El = document.querySelector('#player2-el');
  const player2Score = document.querySelector('#player2-score');
  const announcement = document.querySelector('#announcements-el');
  const restartBtn = document.querySelector('#restart-btn');
  const nextRoundBtn = document.querySelector('#nextRound-btn');

  const board = gameboard.getBoard();
  player1El.textContent = `${gameController.player1.name} (${gameController.player1.marker})`;
  player2El.textContent = `${gameController.player2.name} (${gameController.player2.marker})`;

  function createGrids() {
    board.forEach((row, i) => {
      row.forEach((cell, j) => {
        const grid = document.createElement('div');
        grid.dataset.row = i;
        grid.dataset.col = j;
        grid.classList.add('grid');
        gridsContainer.appendChild(grid);
        grid.textContent = cell;
      });
    });
  }
  function updateScore() {
    player1Score.textContent = gameController.player1.getScore();
    player2Score.textContent = gameController.player2.getScore();
  }
  createGrids();
  updateScore();
  announcement.textContent = `${gameController.getCurrentPlayer().name}'s turn`;

  gridsContainer.addEventListener('click', updateScreen);

  function updateScreen(e) {
    if (e.target.matches('.grid')) {
      const col = e.target.dataset.col;
      const row = e.target.dataset.row;
      gameController.playRound([row, col]);
      e.target.textContent = board[row][col];
      updateScore();
      handleAnnouncment();
      const result = gameController.announceResult();
      if (result) {
        restartBtn.classList.replace('hide', 'show');
        nextRoundBtn.classList.replace('hide', 'show');
      }
    }
  }
  function handleAnnouncment() {
    const result = gameController.announceResult();
    if (result) {
      announcement.textContent = result;
    } else {
      const currentPlayer = gameController.getCurrentPlayer();
      announcement.textContent = `${currentPlayer.name}'s turn`;
    }
  }
  restartBtn.addEventListener('click', () => {
    gameController.restart();
    handleRoundEnd();
  });

  nextRoundBtn.addEventListener('click', () => {
    gameController.nextRound();
    handleRoundEnd();
  });
  function handleRoundEnd() {
    handleAnnouncment();
    resetGrids();
    updateScore();
    toggleClass(restartBtn);
    toggleClass(nextRoundBtn);
  }
  function toggleClass(button) {
    button.classList.contains('hide')
      ? button.classList.replace('hide', 'show')
      : button.classList.replace('show', 'hide');
  }
  function resetGrids() {
    const grids = document.querySelectorAll('.grid');
    grids.forEach((grid) => (grid.textContent = ''));
  }
};

const gameStart = (function () {
  const startMenu = document.querySelector('#start-menu-el');
  const container = document.querySelector('#container-el');
  const player1Name = document.querySelector('#player1-name');
  const player2Name = document.querySelector('#player2-name');
  const startBtn = document.querySelector('#start-btn');

  startBtn.addEventListener('click', startGame);
  function startGame() {
    container.classList.remove('hide');
    startMenu.classList.add('hide');
    gameController.player1.name = player1Name.value
      ? player1Name.value
      : gameController.player1.name;
    gameController.player2.name = player2Name.value
      ? player2Name.value
      : gameController.player2.name;
    gameRender();
  }
})();
