import Gameboard, { FLEET } from "./gameboard.js";
import Ship from "./ship.js";

describe("Gameboard", () => {
  let board;

  beforeEach(() => {
    board = new Gameboard();
  });

  describe("placing ships", () => {
    test("places a horizontal ship on the right squares", () => {
      const ship = board.placeShip(3, [2, 4]);

      expect(ship).toBeInstanceOf(Ship);
      expect(board.shipAt([2, 4])).toBe(ship);
      expect(board.shipAt([3, 4])).toBe(ship);
      expect(board.shipAt([4, 4])).toBe(ship);
      expect(board.shipAt([5, 4])).toBeNull();
      expect(board.shipAt([2, 5])).toBeNull();
    });

    test("places a vertical ship on the right squares", () => {
      const ship = board.placeShip(2, [7, 1], "vertical");

      expect(board.shipAt([7, 1])).toBe(ship);
      expect(board.shipAt([7, 2])).toBe(ship);
      expect(board.shipAt([8, 1])).toBeNull();
    });

    test("keeps track of every ship placed", () => {
      board.placeShip(2, [0, 0]);
      board.placeShip(3, [0, 2], "vertical", "Cruiser");

      expect(board.ships).toHaveLength(2);
      expect(board.ships[1].name).toBe("Cruiser");
    });

    test("doesn't allow ships off the board", () => {
      expect(board.canPlaceShip(3, [8, 0])).toBe(false);
      expect(board.canPlaceShip(3, [0, 8], "vertical")).toBe(false);
      expect(board.canPlaceShip(1, [-1, 0])).toBe(false);
      expect(() => board.placeShip(4, [7, 7])).toThrow();
      expect(board.ships).toHaveLength(0);
    });

    test("allows ships that just fit at the edge", () => {
      expect(board.canPlaceShip(3, [7, 9])).toBe(true);
      expect(board.canPlaceShip(5, [9, 5], "vertical")).toBe(true);
    });

    test("doesn't allow ships to overlap", () => {
      board.placeShip(4, [2, 2]);

      expect(board.canPlaceShip(3, [4, 0], "vertical")).toBe(false);
      expect(() => board.placeShip(3, [4, 0], "vertical")).toThrow();
      expect(board.canPlaceShip(3, [2, 3])).toBe(true);
    });

    test("throws an error for an unknown direction", () => {
      expect(() => board.placeShip(2, [0, 0], "diagonal")).toThrow();
    });
  });

  describe("receiving attacks", () => {
    test("hits the ship on the attacked square", () => {
      const ship = board.placeShip(3, [0, 0]);

      expect(board.receiveAttack([1, 0])).toBe("hit");
      expect(ship.hits).toBe(1);
    });

    test("only the ship that was attacked takes the hit", () => {
      const first = board.placeShip(2, [0, 0]);
      const second = board.placeShip(2, [0, 1]);

      board.receiveAttack([0, 1]);
      expect(first.hits).toBe(0);
      expect(second.hits).toBe(1);
    });

    test('returns "sunk" when the last part of a ship is hit', () => {
      board.placeShip(2, [5, 5], "vertical");

      expect(board.receiveAttack([5, 5])).toBe("hit");
      expect(board.receiveAttack([5, 6])).toBe("sunk");
    });

    test("records the coordinates of missed attacks", () => {
      board.placeShip(2, [0, 0]);

      expect(board.receiveAttack([9, 9])).toBe("miss");
      expect(board.receiveAttack([3, 4])).toBe("miss");
      expect(board.missedAttacks).toEqual([
        [9, 9],
        [3, 4],
      ]);
    });

    test("hits are not recorded as misses", () => {
      board.placeShip(2, [0, 0]);
      board.receiveAttack([0, 0]);
      expect(board.missedAttacks).toEqual([]);
    });

    test("doesn't allow the same square to be attacked twice", () => {
      const ship = board.placeShip(2, [0, 0]);
      board.receiveAttack([0, 0]);

      expect(() => board.receiveAttack([0, 0])).toThrow();
      expect(ship.hits).toBe(1);
    });

    test("throws an error for squares that aren't on the board", () => {
      expect(() => board.receiveAttack([10, 0])).toThrow();
      expect(() => board.receiveAttack([0, -1])).toThrow();
    });

    test("remembers which squares were attacked and what happened", () => {
      board.placeShip(2, [0, 0]);
      board.receiveAttack([0, 0]);
      board.receiveAttack([5, 5]);

      expect(board.hasBeenAttacked([0, 0])).toBe(true);
      expect(board.hasBeenAttacked([1, 0])).toBe(false);
      expect(board.attackResult([0, 0])).toBe("hit");
      expect(board.attackResult([5, 5])).toBe("miss");
      expect(board.attackResult([1, 0])).toBeNull();

      board.receiveAttack([1, 0]);
      expect(board.attackResult([0, 0])).toBe("sunk");
      expect(board.attackResult([1, 0])).toBe("sunk");
    });

    test("lists the squares that haven't been attacked", () => {
      board.receiveAttack([0, 0]);
      const squares = board.unattackedSquares();

      expect(squares).toHaveLength(99);
      expect(squares).not.toContainEqual([0, 0]);
    });
  });

  describe("reporting sunk ships", () => {
    test("is false while any ship is still afloat", () => {
      board.placeShip(1, [0, 0]);
      board.placeShip(2, [5, 5]);
      board.receiveAttack([0, 0]);
      board.receiveAttack([5, 5]);

      expect(board.allShipsSunk()).toBe(false);
    });

    test("is true once every ship has been sunk", () => {
      board.placeShip(1, [0, 0]);
      board.placeShip(2, [5, 5]);
      [
        [0, 0],
        [5, 5],
        [6, 5],
      ].forEach((square) => board.receiveAttack(square));

      expect(board.allShipsSunk()).toBe(true);
    });

    test("is false for a board with no ships", () => {
      expect(board.allShipsSunk()).toBe(false);
    });
  });

  describe("random placement", () => {
    test("places the whole fleet without overlaps or going off the board", () => {
      for (let i = 0; i < 50; i++) {
        board.placeShipsRandomly();

        expect(board.ships.map((ship) => ship.name)).toEqual(FLEET.map((ship) => ship.name));

        let squaresWithShips = 0;
        for (let x = 0; x < 10; x++) {
          for (let y = 0; y < 10; y++) {
            if (board.shipAt([x, y]) !== null) {
              squaresWithShips++;
            }
          }
        }
        // 5 + 4 + 3 + 3 + 2 = 17 squares, so no two ships share a square
        expect(squaresWithShips).toBe(17);
      }
    });

    test("clears the board before placing", () => {
      board.placeShip(2, [0, 0]);
      board.receiveAttack([9, 9]);
      board.placeShipsRandomly();

      expect(board.ships).toHaveLength(FLEET.length);
      expect(board.missedAttacks).toEqual([]);
      expect(board.hasBeenAttacked([9, 9])).toBe(false);
    });
  });

  test("clear() removes all ships and attacks", () => {
    board.placeShip(3, [0, 0]);
    board.receiveAttack([0, 0]);
    board.receiveAttack([4, 4]);
    board.clear();

    expect(board.ships).toEqual([]);
    expect(board.missedAttacks).toEqual([]);
    expect(board.shipAt([0, 0])).toBeNull();
    expect(board.hasBeenAttacked([0, 0])).toBe(false);
  });
});
