// The scrolling 44x11 display at the top of the page.

const COLUMNS = 44, ROWS = 11, TOP = 2;
const FONT = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01110"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  " ": ["000", "000", "000", "000", "000", "000", "000"],
};

/** The seven rows of the text as strings of 0 and 1. */
const rows = (text) => [...Array(7).keys()].map((row) => [...text].map((letter) => FONT[letter][row]).join("0"));

export function startSign(canvas, text) {
  const context = canvas.getContext("2d");
  const size = canvas.width / COLUMNS;
  const pixels = rows(text);
  const length = pixels[0].length + COLUMNS;
  const draw = (offset) => {
    context.clearRect(0, 0, canvas.width, canvas.height);
    for (let row = 0; row < ROWS; row++) {
      for (let column = 0; column < COLUMNS; column++) {
        const lit = pixels[row - TOP]?.[(column + offset) % length] === "1";
        context.fillStyle = lit ? "#ff4d2e" : "#2b1612";
        context.beginPath();
        context.arc((column + .5) * size, (row + .5) * size, size * .38, 0, 2 * Math.PI);
        context.fill();
      }
    }
  };
  let offset = 0;
  draw(offset);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  setInterval(() => { if (!document.hidden) draw(offset = (offset + 1) % length); }, 70);
}
