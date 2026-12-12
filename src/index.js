import "./styles.css";
import Game from "./game.js";
import Gameboard from "./gameboard.js";
import {
  renderBoard,
  renderFleet,
  showPreview,
  setStatus,
  setLastMove,
  squareName,
  squareFromCell,
} from "./dom.js";

const playerBoard = document.querySelector("#player-board");
const enemyBoard = document.querySelector("#enemy-board");
const playerFleet = document.querySelector("#player-fleet");
const enemyFleet = document.querySelector("#enemy-fleet");
const placementControls = document.querySelector("#placement-controls");
const rotateButton = document.querySelector("#rotate");
const randomButton = document.querySelector("#random");
const clearButton = document.querySelector("#clear");
const startButton = document.querySelector("#start");
const newGameButton = document.querySelector("#new-game");

const COMPUTER_DELAY = 600;

let game;
let direction = "horizontal";
let hoveredSquare = null;
let computerTimer = null;

function render() {
  const placing = game.phase === "placing";
  const humansTurn = game.phase === "playing" && game.currentPlayer === game.human;

  renderBoard(playerBoard, game.human.gameboard, { showShips: true, disabled: !placing });
  // The enemy ships are only shown once the game is over
  renderBoard(enemyBoard, game.computer.gameboard, {
    showShips: game.phase === "over",
    disabled: !humansTurn,
  });
  renderFleet(playerFleet, game.human.gameboard);
  renderFleet(enemyFleet, game.computer.gameboard);

  placementControls.hidden = !placing;
  newGameButton.hidden = placing;
  startButton.disabled = !game.allShipsPlaced();
  rotateButton.textContent = `Rotate (${direction})`;
  document.body.dataset.phase = game.phase;
  updatePreview();
}

// ===== Placing ships =====

function placementStatus() {
  const ship = game.nextShipToPlace();

  if (ship) {
    setStatus(
      `Place your ${ship.name} (${ship.length} squares): click a square on your board. Press R to rotate.`
    );
  } else {
    setStatus("All of your ships are in place. Press Start game when you're ready!");
  }
}

function updatePreview() {
  const ship = game.nextShipToPlace();

  if (game.phase !== "placing" || ship === null || hoveredSquare === null) {
    showPreview(playerBoard);
    return;
  }

  const squares = Gameboard.shipSquares(ship.length, hoveredSquare, direction);
  showPreview(playerBoard, squares, game.human.gameboard.canPlaceShip(ship.length, hoveredSquare, direction));
}

function rotate() {
  direction = direction === "horizontal" ? "vertical" : "horizontal";
  rotateButton.textContent = `Rotate (${direction})`;
  updatePreview();
}

playerBoard.addEventListener("mouseover", (event) => {
  const cell = event.target.closest(".cell");
  if (cell && game.phase === "placing") {
    hoveredSquare = squareFromCell(cell);
    updatePreview();
  }
});

playerBoard.addEventListener("mouseleave", () => {
  hoveredSquare = null;
  updatePreview();
});

playerBoard.addEventListener("click", (event) => {
  const cell = event.target.closest(".cell");
  if (!cell || game.phase !== "placing" || game.allShipsPlaced()) {
    return;
  }

  const ship = game.nextShipToPlace();
  try {
    game.placeNextShip(squareFromCell(cell), direction);
    setLastMove(`${ship.name} placed at ${squareName(squareFromCell(cell))}.`);
  } catch {
    setLastMove(`The ${ship.name} doesn't fit there. Try another square or rotate it.`);
  }
  render();
  placementStatus();
});

rotateButton.addEventListener("click", rotate);

document.addEventListener("keydown", (event) => {
  if (event.key.toLowerCase() === "r" && game.phase === "placing") {
    rotate();
  }
});

randomButton.addEventListener("click", () => {
  game.randomizeShips();
  setLastMove("Ships placed randomly. Press again for a different layout.");
  render();
  placementStatus();
});

clearButton.addEventListener("click", () => {
  game.clearShips();
  setLastMove("");
  render();
  placementStatus();
});

startButton.addEventListener("click", () => {
  game.start();
  hoveredSquare = null;
  render();
  setStatus("Your turn: click a square in the enemy waters to fire.");
  setLastMove("");
});

// ===== Playing =====

function describeAttack(attacker, result, ship, square) {
  const where = squareName(square);

  if (attacker === game.human) {
    if (result === "miss") return `You missed at ${where}.`;
    if (result === "hit") return `You hit something at ${where}!`;
    return `You sank the enemy ${ship.name}!`;
  }

  if (result === "miss") return `The computer missed at ${where}.`;
  if (result === "hit") return `The computer hit your ${ship.name} at ${where}!`;
  return `The computer sank your ${ship.name}!`;
}

function showWinner() {
  if (game.winner === game.human) {
    setStatus("You win! You sank the whole enemy fleet.");
  } else {
    setStatus("The computer wins. All of your ships were sunk.");
  }
}

function playComputerTurn() {
  computerTimer = null;
  const { square, result } = game.computerTurn();
  const ship = game.human.gameboard.shipAt(square);

  render();
  setLastMove(describeAttack(game.computer, result, ship, square));

  if (game.phase === "over") {
    showWinner();
  } else {
    setStatus("Your turn: click a square in the enemy waters to fire.");
  }
}

enemyBoard.addEventListener("click", (event) => {
  const cell = event.target.closest(".cell");
  if (!cell || cell.disabled || game.phase !== "playing" || game.currentPlayer !== game.human) {
    return;
  }

  const square = squareFromCell(cell);
  const result = game.attack(square);
  const ship = game.computer.gameboard.shipAt(square);

  render();
  setLastMove(describeAttack(game.human, result, ship, square));

  if (game.phase === "over") {
    showWinner();
    return;
  }

  setStatus("The computer is taking aim...");
  computerTimer = setTimeout(playComputerTurn, COMPUTER_DELAY);
});

// ===== New game =====

function newGame() {
  clearTimeout(computerTimer);
  computerTimer = null;
  game = new Game();
  direction = "horizontal";
  hoveredSquare = null;
  render();
  placementStatus();
  setLastMove("");
}

newGameButton.addEventListener("click", newGame);

newGame();
