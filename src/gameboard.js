import Ship from "./ship.js";

export const BOARD_SIZE = 10;

// The standard fleet: 5 ships that take up 17 squares
export const FLEET = [
  { name: "Carrier", length: 5 },
  { name: "Battleship", length: 4 },
  { name: "Cruiser", length: 3 },
  { name: "Submarine", length: 3 },
  { name: "Destroyer", length: 2 },
];

const key = ([x, y]) => `${x},${y}`;

export default class Gameboard {
  // "x,y" -> the ship on that square
  #shipSquares = new Map();

  // "x,y" of every square that has been attacked
  #attacked = new Set();

  constructor(size = BOARD_SIZE) {
    this.size = size;
    this.ships = [];
    this.missedAttacks = [];
  }

  // The squares a ship would cover: "horizontal" goes right, "vertical" goes down
  static shipSquares(length, [x, y], direction = "horizontal") {
    return Array.from({ length }, (_, i) => (direction === "vertical" ? [x, y + i] : [x + i, y]));
  }

  isInBounds([x, y]) {
    return (
      Number.isInteger(x) && Number.isInteger(y) && x >= 0 && y >= 0 && x < this.size && y < this.size
    );
  }

  canPlaceShip(length, start, direction = "horizontal") {
    return Gameboard.shipSquares(length, start, direction).every(
      (square) => this.isInBounds(square) && !this.#shipSquares.has(key(square))
    );
  }

  placeShip(length, start, direction = "horizontal", name = "Ship") {
    if (direction !== "horizontal" && direction !== "vertical") {
      throw new Error('The direction must be "horizontal" or "vertical"');
    }

    const ship = new Ship(length, name);

    if (!this.canPlaceShip(length, start, direction)) {
      throw new Error("Ships can't go off the board or overlap each other");
    }

    Gameboard.shipSquares(length, start, direction).forEach((square) => {
      this.#shipSquares.set(key(square), ship);
    });
    this.ships.push(ship);
    return ship;
  }

  // Places the whole fleet at random spots
  placeShipsRandomly(fleet = FLEET) {
    this.clear();

    fleet.forEach(({ name, length }) => {
      let placed = false;

      while (!placed) {
        const direction = Math.random() < 0.5 ? "horizontal" : "vertical";
        const start = [Math.floor(Math.random() * this.size), Math.floor(Math.random() * this.size)];

        if (this.canPlaceShip(length, start, direction)) {
          this.placeShip(length, start, direction, name);
          placed = true;
        }
      }
    });
  }

  shipAt(square) {
    return this.#shipSquares.get(key(square)) ?? null;
  }

  hasBeenAttacked(square) {
    return this.#attacked.has(key(square));
  }

  // What an attack on a square showed: null (not attacked yet), "miss", "hit" or "sunk"
  attackResult(square) {
    if (!this.hasBeenAttacked(square)) {
      return null;
    }

    const ship = this.shipAt(square);
    if (ship === null) {
      return "miss";
    }
    return ship.isSunk() ? "sunk" : "hit";
  }

  receiveAttack(square) {
    if (!this.isInBounds(square)) {
      throw new Error("That square isn't on the board");
    }
    if (this.hasBeenAttacked(square)) {
      throw new Error("That square has already been attacked");
    }

    this.#attacked.add(key(square));
    const ship = this.shipAt(square);

    if (ship === null) {
      this.missedAttacks.push([...square]);
      return "miss";
    }

    ship.hit();
    return ship.isSunk() ? "sunk" : "hit";
  }

  unattackedSquares() {
    const squares = [];

    for (let x = 0; x < this.size; x++) {
      for (let y = 0; y < this.size; y++) {
        if (!this.hasBeenAttacked([x, y])) {
          squares.push([x, y]);
        }
      }
    }
    return squares;
  }

  allShipsSunk() {
    return this.ships.length > 0 && this.ships.every((ship) => ship.isSunk());
  }

  clear() {
    this.#shipSquares.clear();
    this.#attacked.clear();
    this.ships = [];
    this.missedAttacks = [];
  }
}
