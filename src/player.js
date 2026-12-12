import Gameboard from "./gameboard.js";

const DIRECTIONS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

const pickRandom = (items) => items[Math.floor(Math.random() * items.length)];

export default class Player {
  constructor(name, type = "human") {
    if (type !== "human" && type !== "computer") {
      throw new Error('A player must be "human" or "computer"');
    }

    this.name = name;
    this.type = type;
    this.gameboard = new Gameboard();
  }

  get isComputer() {
    return this.type === "computer";
  }

  // Picks a square to attack on the enemy board. It never picks a square twice,
  // and after a hit it tries the squares next to it (extra credit)
  chooseAttack(enemyBoard) {
    const available = enemyBoard.unattackedSquares();

    if (available.length === 0) {
      throw new Error("There are no squares left to attack");
    }

    const isOpen = (square) => enemyBoard.isInBounds(square) && !enemyBoard.hasBeenAttacked(square);
    const isHit = (square) => enemyBoard.isInBounds(square) && enemyBoard.attackResult(square) === "hit";

    // Hits on ships that haven't been sunk yet
    const hits = [];
    for (let x = 0; x < enemyBoard.size; x++) {
      for (let y = 0; y < enemyBoard.size; y++) {
        if (isHit([x, y])) {
          hits.push([x, y]);
        }
      }
    }

    // 1. Two hits next to each other: keep going along that line
    const lineTargets = [];
    hits.forEach(([x, y]) => {
      DIRECTIONS.forEach(([dx, dy]) => {
        const behind = [x - dx, y - dy];
        if (isHit([x + dx, y + dy]) && isOpen(behind)) {
          lineTargets.push(behind);
        }
      });
    });
    if (lineTargets.length > 0) {
      return pickRandom(lineTargets);
    }

    // 2. A hit with nothing next to it yet: try the squares around it
    const neighbours = hits
      .flatMap(([x, y]) => DIRECTIONS.map(([dx, dy]) => [x + dx, y + dy]))
      .filter(isOpen);
    if (neighbours.length > 0) {
      return pickRandom(neighbours);
    }

    // 3. Nothing to follow up on: pick any square that hasn't been attacked
    return pickRandom(available);
  }
}
