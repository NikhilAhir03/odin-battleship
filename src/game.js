import Player from "./player.js";
import { FLEET } from "./gameboard.js";

// Runs one game: placing ships, taking turns and deciding the winner.
// It doesn't touch the page, so all of it can be tested.
export default class Game {
  constructor() {
    this.human = new Player("You", "human");
    this.computer = new Player("Computer", "computer");
    this.computer.gameboard.placeShipsRandomly();

    this.phase = "placing"; // "placing", then "playing", then "over"
    this.currentPlayer = this.human;
    this.winner = null;
  }

  opponentOf(player) {
    return player === this.human ? this.computer : this.human;
  }

  // ===== Placing ships =====

  nextShipToPlace() {
    return FLEET[this.human.gameboard.ships.length] ?? null;
  }

  allShipsPlaced() {
    return this.nextShipToPlace() === null;
  }

  placeNextShip(start, direction) {
    this.#requirePhase("placing");
    const ship = this.nextShipToPlace();

    if (ship === null) {
      throw new Error("All of your ships are already placed");
    }
    return this.human.gameboard.placeShip(ship.length, start, direction, ship.name);
  }

  randomizeShips() {
    this.#requirePhase("placing");
    this.human.gameboard.placeShipsRandomly();
  }

  clearShips() {
    this.#requirePhase("placing");
    this.human.gameboard.clear();
  }

  start() {
    this.#requirePhase("placing");

    if (!this.allShipsPlaced()) {
      throw new Error("Place all of your ships first");
    }
    this.phase = "playing";
    this.currentPlayer = this.human;
  }

  // ===== Taking turns =====

  // The human attacks a square on the computer's board
  attack(square) {
    this.#requireTurn(this.human);
    const result = this.computer.gameboard.receiveAttack(square);
    this.#endTurn(this.human);
    return result;
  }

  // The computer picks a square and attacks the human's board
  computerTurn() {
    this.#requireTurn(this.computer);
    const square = this.computer.chooseAttack(this.human.gameboard);
    const result = this.human.gameboard.receiveAttack(square);
    this.#endTurn(this.computer);
    return { square, result };
  }

  #requirePhase(phase) {
    if (this.phase !== phase) {
      throw new Error(`That can only be done while the game is ${phase}`);
    }
  }

  #requireTurn(player) {
    this.#requirePhase("playing");

    if (this.currentPlayer !== player) {
      throw new Error(`It's not ${player.name === "You" ? "your" : `${player.name}'s`} turn`);
    }
  }

  #endTurn(attacker) {
    const defender = this.opponentOf(attacker);

    if (defender.gameboard.allShipsSunk()) {
      this.phase = "over";
      this.winner = attacker;
    } else {
      this.currentPlayer = defender;
    }
  }
}
