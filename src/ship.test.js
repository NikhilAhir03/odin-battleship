import Ship from "./ship.js";

describe("Ship", () => {
  test("has a length and starts with no hits", () => {
    const ship = new Ship(3);
    expect(ship.length).toBe(3);
    expect(ship.hits).toBe(0);
  });

  test("can have a name", () => {
    expect(new Ship(5, "Carrier").name).toBe("Carrier");
  });

  test("hit() adds a hit", () => {
    const ship = new Ship(3);
    ship.hit();
    expect(ship.hits).toBe(1);
    ship.hit();
    expect(ship.hits).toBe(2);
  });

  test("is not sunk until it has been hit as many times as its length", () => {
    const ship = new Ship(2);
    expect(ship.isSunk()).toBe(false);
    ship.hit();
    expect(ship.isSunk()).toBe(false);
    ship.hit();
    expect(ship.isSunk()).toBe(true);
  });

  test("a sunk ship doesn't count any more hits", () => {
    const ship = new Ship(1);
    ship.hit();
    ship.hit();
    expect(ship.hits).toBe(1);
    expect(ship.isSunk()).toBe(true);
  });

  test("throws an error for an invalid length", () => {
    expect(() => new Ship(0)).toThrow();
    expect(() => new Ship(-2)).toThrow();
    expect(() => new Ship(2.5)).toThrow();
  });
});
