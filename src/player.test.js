import Player from "./player.js";
import Gameboard from "./gameboard.js";

const isNextTo = ([x1, y1], [x2, y2]) => Math.abs(x1 - x2) + Math.abs(y1 - y2) === 1;

describe("Player", () => {
  test("has a name, a type and its own gameboard", () => {
    const player = new Player("Ann");

    expect(player.name).toBe("Ann");
    expect(player.type).toBe("human");
    expect(player.isComputer).toBe(false);
    expect(player.gameboard).toBeInstanceOf(Gameboard);
  });

  test("can be a computer player", () => {
    expect(new Player("Computer", "computer").isComputer).toBe(true);
  });

  test("two players don't share a gameboard", () => {
    const one = new Player("One");
    const two = new Player("Two", "computer");
    expect(one.gameboard).not.toBe(two.gameboard);
  });

  test("throws an error for an unknown type", () => {
    expect(() => new Player("Bob", "robot")).toThrow();
  });

  describe("computer attacks", () => {
    let computer;
    let enemyBoard;

    beforeEach(() => {
      computer = new Player("Computer", "computer");
      enemyBoard = new Gameboard();
    });

    test("always picks a legal square and never the same one twice", () => {
      enemyBoard.placeShipsRandomly();
      const chosen = new Set();

      for (let i = 0; i < 100; i++) {
        const square = computer.chooseAttack(enemyBoard);
        expect(enemyBoard.isInBounds(square)).toBe(true);
        expect(enemyBoard.hasBeenAttacked(square)).toBe(false);

        chosen.add(square.join(","));
        enemyBoard.receiveAttack(square);
      }

      // Every square on the board was picked exactly once
      expect(chosen.size).toBe(100);
    });

    test("throws an error when there is nothing left to attack", () => {
      enemyBoard.unattackedSquares().forEach((square) => enemyBoard.receiveAttack(square));
      expect(() => computer.chooseAttack(enemyBoard)).toThrow();
    });

    test("after a hit, it attacks a square next to the hit", () => {
      enemyBoard.placeShip(3, [4, 4]);
      enemyBoard.receiveAttack([5, 4]);

      for (let i = 0; i < 20; i++) {
        expect(isNextTo(computer.chooseAttack(enemyBoard), [5, 4])).toBe(true);
      }
    });

    test("after two hits in a row, it keeps going along the same line", () => {
      enemyBoard.placeShip(4, [3, 6], "vertical");
      enemyBoard.receiveAttack([3, 7]);
      enemyBoard.receiveAttack([3, 8]);

      for (let i = 0; i < 20; i++) {
        expect([
          [3, 6],
          [3, 9],
        ]).toContainEqual(computer.chooseAttack(enemyBoard));
      }
    });

    test("doesn't keep attacking around a ship once it is sunk", () => {
      enemyBoard.placeShip(2, [0, 0]);
      enemyBoard.receiveAttack([0, 0]);
      enemyBoard.receiveAttack([1, 0]);

      // Both hits belong to a sunk ship, so there is nothing to follow up on.
      // With Math.random returning 0.99 a random pick lands near the end of the board
      const spy = jest.spyOn(Math, "random").mockReturnValue(0.99);
      const square = computer.chooseAttack(enemyBoard);
      spy.mockRestore();

      expect(square).toEqual([9, 9]);
    });
  });
});
