import { FLEET } from "./gameboard.js";

const COLUMNS = "ABCDEFGHIJ";

// Turns [x, y] into a name like "B7"
export const squareName = ([x, y]) => `${COLUMNS[x]}${y + 1}`;

export const squareFromCell = (cell) => [Number(cell.dataset.x), Number(cell.dataset.y)];

function createLabel(text) {
  const label = document.createElement("span");
  label.className = "label";
  label.textContent = text;
  return label;
}

// Draws a board using only the information in its Gameboard
export function renderBoard(container, gameboard, { showShips = false, disabled = false } = {}) {
  container.textContent = "";

  container.appendChild(createLabel(""));
  for (let x = 0; x < gameboard.size; x++) {
    container.appendChild(createLabel(COLUMNS[x]));
  }

  for (let y = 0; y < gameboard.size; y++) {
    container.appendChild(createLabel(String(y + 1)));

    for (let x = 0; x < gameboard.size; x++) {
      const square = [x, y];
      const result = gameboard.attackResult(square); // null, "miss", "hit" or "sunk"
      const cell = document.createElement("button");

      cell.type = "button";
      cell.className = "cell";
      cell.dataset.x = x;
      cell.dataset.y = y;

      if (showShips && gameboard.shipAt(square) !== null) {
        cell.classList.add("ship");
      }
      if (result !== null) {
        cell.classList.add(result);
      }

      cell.disabled = disabled || result !== null;
      cell.setAttribute("aria-label", result ? `${squareName(square)}, ${result}` : squareName(square));
      container.appendChild(cell);
    }
  }
}

// Shows where the next ship would go while the mouse is over the board
export function showPreview(container, squares = [], isValid = true) {
  container.querySelectorAll(".preview, .preview-invalid").forEach((cell) => {
    cell.classList.remove("preview", "preview-invalid");
  });

  squares.forEach(([x, y]) => {
    const cell = container.querySelector(`.cell[data-x="${x}"][data-y="${y}"]`);
    if (cell) {
      cell.classList.add(isValid ? "preview" : "preview-invalid");
    }
  });
}

// Lists the ships of a fleet, crossing out the ones that have been sunk
export function renderFleet(container, gameboard) {
  container.textContent = "";

  FLEET.forEach(({ name, length }) => {
    const ship = gameboard.ships.find((item) => item.name === name);
    const item = document.createElement("li");

    item.textContent = `${name} (${length})`;
    if (!ship) {
      item.classList.add("not-placed");
    } else if (ship.isSunk()) {
      item.classList.add("sunk");
    }
    container.appendChild(item);
  });
}

export function setStatus(text) {
  document.querySelector("#status").textContent = text;
}

export function setLastMove(text) {
  document.querySelector("#last-move").textContent = text;
}
