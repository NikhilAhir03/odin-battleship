import Game from "./game.js";
import { FLEET } from "./gameboard.js";

// Every square that has a ship on it
function shipSquares(board) {
  const squares = [];
  for (let x = 0; x < board.size; x++) {
    for (let y = 0; y < board.size; y++) {
      if (board.shipAt([x, y]) !== null) {
        squares.push([x, y]);
      }
    }
  }
  return squares;
}

// A square on the board that has no ship
function emptySquare(board) {
  return board.unattackedSquares().find((square) => board.shipAt(square) === null);
}

describe("Game", () => {
  let game;

  beforeEach(() => {
    game = new Game();
  });

  test("starts by placing ships, with the computer's fleet already placed", () => {
    expect(game.phase).toBe("placing");
    expect(game.human.isComputer).toBe(false);
    expect(game.computer.isComputer).toBe(true);
    expect(game.computer.gameboard.ships).toHaveLength(FLEET.length);
    expect(game.human.gameboard.ships).toHaveLength(0);
  });

  describe("placing ships", () => {
    test("places the fleet one ship at a time, in order", () => {
      expect(game.nextShipToPlace()).toEqual(FLEET[0]);

      const carrier = game.placeNextShip([0, 0], "horizontal");
      expect(carrier.name).toBe("Carrier");
      expect(carrier.length).toBe(5);
      expect(game.nextShipToPlace()).toEqual(FLEET[1]);
    });

    test("doesn't place a ship where it doesn't fit", () => {
      game.placeNextShip([0, 0], "horizontal");
      expect(() => game.placeNextShip([2, 0], "vertical")).toThrow();
      expect(game.human.gameboard.ships).toHaveLength(1);
    });

    test("knows when every ship has been placed", () => {
      FLEET.forEach((ship, row) => game.placeNextShip([0, row * 2], "horizontal"));

      expect(game.allShipsPlaced()).toBe(true);
      expect(game.nextShipToPlace()).toBeNull();
      expect(() => game.placeNextShip([0, 9], "horizontal")).toThrow();
    });

    test("can place the ships randomly and clear them again", () => {
      game.randomizeShips();
      expect(game.allShipsPlaced()).toBe(true);

      game.clearShips();
      expect(game.human.gameboard.ships).toHaveLength(0);
    });

    test("can't start until every ship is placed", () => {
      game.placeNextShip([0, 0], "horizontal");
      expect(() => game.start()).toThrow();
      expect(game.phase).toBe("placing");
    });
  });

  describe("taking turns", () => {
    beforeEach(() => {
      game.randomizeShips();
      game.start();
    });

    test("the human goes first", () => {
      expect(game.phase).toBe("playing");
      expect(game.currentPlayer).toBe(game.human);
    });

    test("ships can't be moved once the game has started", () => {
      expect(() => game.randomizeShips()).toThrow();
      expect(() => game.clearShips()).toThrow();
    });

    test("the human's attack lands on the computer's board", () => {
      const target = shipSquares(game.computer.gameboard)[0];

      expect(game.attack(target)).toBe("hit");
      expect(game.computer.gameboard.hasBeenAttacked(target)).toBe(true);
    });

    test("turns switch after every attack", () => {
      game.attack(emptySquare(game.computer.gameboard));
      expect(game.currentPlayer).toBe(game.computer);

      const { square, result } = game.computerTurn();
      expect(game.human.gameboard.hasBeenAttacked(square)).toBe(true);
      expect(["hit", "miss", "sunk"]).toContain(result);
      expect(game.currentPlayer).toBe(game.human);
    });

    test("players can't attack out of turn", () => {
      expect(() => game.computerTurn()).toThrow();

      game.attack([0, 0]);
      expect(() => game.attack([1, 1])).toThrow();
    });

    test("attacking the same square twice doesn't use up the turn", () => {
      game.attack([0, 0]);
      game.computerTurn();

      expect(() => game.attack([0, 0])).toThrow();
      expect(game.currentPlayer).toBe(game.human);
    });
  });

  describe("ending the game", () => {
    test("the game ends when all of one player's ships are sunk", () => {
      game.randomizeShips();
      game.start();

      // Attack every enemy ship square. The computer only gets 16 turns,
      // which isn't enough to sink all 17 of the human's ship squares
      const targets = shipSquares(game.computer.gameboard);
      targets.forEach((square) => {
        game.attack(square);
        if (game.phase === "playing") {
          game.computerTurn();
        }
      });

      expect(game.phase).toBe("over");
      expect(game.winner).toBe(game.human);
      expect(game.computer.gameboard.allShipsSunk()).toBe(true);
    });

    test("the computer can win too", () => {
      game.randomizeShips();
      game.start();

      // Make the computer aim straight at the human's ships,
      // while the human only shoots at empty water
      const humanShips = shipSquares(game.human.gameboard);
      jest.spyOn(game.computer, "chooseAttack").mockImplementation(() => humanShips.shift());

      while (game.phase === "playing") {
        game.attack(emptySquare(game.computer.gameboard));
        game.computerTurn();
      }

      expect(game.winner).toBe(game.computer);
      expect(game.human.gameboard.allShipsSunk()).toBe(true);
    });

    test("no more attacks once the game is over", () => {
      game.randomizeShips();
      game.start();
      shipSquares(game.computer.gameboard).forEach((square) => {
        game.attack(square);
        if (game.phase === "playing") {
          game.computerTurn();
        }
      });

      expect(() => game.attack(emptySquare(game.computer.gameboard))).toThrow();
      expect(() => game.computerTurn()).toThrow();
    });
  });
});
