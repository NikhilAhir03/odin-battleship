export default class Ship {
  constructor(length, name = "Ship") {
    if (!Number.isInteger(length) || length < 1) {
      throw new Error("A ship's length must be a whole number of at least 1");
    }

    this.length = length;
    this.name = name;
    this.hits = 0;
  }

  hit() {
    // A sunk ship can't take any more damage
    if (!this.isSunk()) {
      this.hits++;
    }
  }

  isSunk() {
    return this.hits >= this.length;
  }
}
