# Battleship

The classic Battleship game against the computer, built with test driven development for [The Odin Project](https://www.theodinproject.com/lessons/node-path-javascript-battleship) JavaScript course.

**[Play it here](https://nikhilahir03.github.io/odin-battleship/)**

## How to play

1. Place your five ships by clicking a square on your board. Press **R** or the **Rotate** button to turn a ship, or press **Random placement**
2. Press **Start game**
3. Click a square in the enemy waters to fire, then the computer fires back
4. The first player to sink the whole enemy fleet wins

A dot is a miss, an orange ✕ is a hit and a red ✕ is part of a sunk ship.

## Features

- Place your ships yourself, with a green or red preview showing whether the ship fits, or place them randomly
- The computer never fires at the same square twice. After a hit it tries the squares next to it, and after two hits in a row it keeps going along that line (extra credit)
- The fleet lists under each board cross out the ships that have been sunk, and the enemy ships are shown when the game ends
- Works on phones as well as computers

## How the code is organised

All of the game logic is kept apart from the page, so it can be tested without the DOM.

| File | What it does |
| --- | --- |
| `src/ship.js` | `Ship` class with a length, a number of hits, `hit()` and `isSunk()` |
| `src/gameboard.js` | `Gameboard` class: places ships, `receiveAttack()` hits the right ship or records the miss, `allShipsSunk()`, random placement |
| `src/player.js` | `Player` class for "human" and "computer" players. Each player has its own gameboard, and `chooseAttack()` picks the computer's shots |
| `src/game.js` | `Game` class: placing ships, taking turns and deciding the winner |
| `src/dom.js` | Draws the boards, fleet lists and messages |
| `src/index.js` | The event listeners that drive the game using the objects above |

## Tests

The game logic has 52 [Jest](https://jestjs.io/) tests (`src/*.test.js`). Babel is set up in `babel.config.js` so Jest can run code that uses `import` and `export`.

```bash
npm test
```

## Running it locally

```bash
npm install
npm run dev     # development server at http://localhost:8080
npm run build   # production build in dist/
```

A GitHub Actions workflow runs the tests, builds the game and publishes it to GitHub Pages on every push to `main`.
