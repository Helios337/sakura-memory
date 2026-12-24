import assert from "node:assert/strict";
import { test } from "node:test";
import { openGame } from "./game.js";

const FREE_12 = 1, MAX_1_MISS = 2, NO_MISSES = 3, LAST = 30;

test("the menu offers 30 levels in three modes", () => {
  const game = openGame();
  assert.match(game.dialog(), /Choose Your Quest/);
  assert.equal(game.document.querySelectorAll(".level-card").length, 30);
});

test("every level deals each picture exactly twice", () => {
  const game = openGame();
  const sizes = [12, 16, 20, 24, 28, 30, 36, 42, 48, 54];
  for (let id = 1; id <= 30; id++) {
    game.level(id);
    assert.equal(game.cards().length, sizes[Math.floor((id - 1) / 3)], `level ${id}`);
    assert.ok(game.pairs().every((places) => places.length === 2), `level ${id}`);
  }
});

test("finding every pair wins and is remembered", () => {
  const game = openGame();
  game.winLevel(FREE_12);
  assert.match(game.dialog(), /Victory!/);
  assert.equal(game.text("moves"), "6");
  assert.equal(game.text("misses"), "0");
  assert.equal(game.progress().completed[FREE_12], true);

  const again = openGame({ saved: JSON.stringify(game.progress()) });
  assert.match(again.document.querySelector('.level-card[data-id="1"]').textContent, /✔/);
});

test("medals come after 2, 5 and 10 wins", () => {
  const game = openGame();
  const earned = {};
  for (let round = 1; round <= 10; round++) {
    game.winLevel(FREE_12);
    earned[round] = game.document.querySelector("#modal .medal-line .earned")?.textContent;
  }
  assert.match(earned[2], /Bronze/);
  assert.match(earned[5], /Silver/);
  assert.match(earned[10], /Gold/);
  const medals = Object.values(earned).filter((text) => /Bronze|Silver|Gold/.test(text));
  assert.equal(medals.length, 3);
});

test("two new cards that differ are not a miss", () => {
  const game = openGame();
  game.level(FREE_12);
  const [[a], [b]] = game.pairs();
  game.turn(a, b);
  assert.equal(game.text("moves"), "1");
  assert.equal(game.text("misses"), "0");
});

test("a second card that you had already seen is a miss", () => {
  const game = openGame();
  game.level(FREE_12);
  const [[a], [b], [c]] = game.pairs();
  game.turn(a, b);
  game.turn(c, b);
  assert.equal(game.text("misses"), "1");
});

test("turning over a new card is never a miss, even when you have seen its twin", () => {
  const game = openGame();
  game.level(FREE_12);
  const [[a], [b, twinOfB], [c]] = game.pairs();
  game.turn(a, b);
  game.turn(c, twinOfB);
  assert.equal(game.text("misses"), "0");
});

test("the game ends when you pass the limit of misses", () => {
  for (const [level, allowed] of [[MAX_1_MISS, 1], [NO_MISSES, 0]]) {
    const game = openGame();
    game.level(level);
    const [[a], [b], [c]] = game.pairs();
    game.turn(a, b);
    for (let miss = 1; miss <= allowed; miss++) {
      game.turn(c, b);
      assert.equal(game.dialog(), "");
    }
    game.turn(c, b);
    assert.match(game.dialog(), /Game Over/);
  }
});

test("a third card cannot be turned while two are up", () => {
  const game = openGame();
  game.level(FREE_12);
  const [[a], [b], [c]] = game.pairs();
  game.flip(a, b, c);
  assert.equal(game.document.querySelectorAll(".card.flipped").length, 2);
});

test("the clock starts at the first card and stops at the win", () => {
  const game = openGame();
  game.level(FREE_12);
  game.tick(5000);
  assert.equal(game.text("time"), "0:00");
  game.flip(0);
  game.tick(65_000);
  assert.equal(game.text("time"), "1:05");
});

test("restarting in the middle of a game resets the clock", () => {
  const game = openGame();
  game.level(FREE_12);
  game.flip(0);
  game.tick(5000);
  game.document.getElementById("restartBtn").click();
  assert.equal(game.text("time"), "0:00");
  game.tick(3000);
  assert.equal(game.text("time"), "0:00");
  game.flip(0);
  game.tick(2000);
  assert.equal(game.text("time"), "0:02");
});

test("a pair found just before a restart does not count in the new game", () => {
  const game = openGame();
  game.level(FREE_12);
  game.flip(...game.pairs()[0]);
  game.document.getElementById("restartBtn").click();
  game.tick(2000);
  assert.equal(game.text("pairs"), "0/6");
  assert.equal(game.document.querySelectorAll(".card.matched").length, 0);
});

test("damaged saved progress does not stop the game", () => {
  for (const saved of ["not json", "null", "{}", "[]", '{"completed":1}']) {
    const game = openGame({ saved });
    game.winLevel(FREE_12);
    assert.match(game.dialog(), /Victory!/, saved);
  }
});

test("the last level can be won and played again", () => {
  const game = openGame();
  game.winLevel(LAST);
  assert.match(game.dialog(), /Victory!/);
  assert.equal(game.cards().length, 54);
});

test("the fewest moves are kept as the best game", () => {
  const game = openGame();
  const winWithExtraTurns = (extra) => {
    game.level(FREE_12);
    const pairs = game.pairs();
    for (let i = 0; i < extra; i++) game.turn(pairs[0][0], pairs[1][0]);
    for (const [a, b] of pairs) game.turn(a, b);
  };
  const best = () => game.progress().best[FREE_12].moves;

  winWithExtraTurns(2);
  assert.match(game.dialog(), /Best: 8 moves in 0:\d\d/);
  winWithExtraTurns(0);
  assert.match(game.dialog(), /New best! It was 8 moves/);
  assert.equal(best(), 6);
  winWithExtraTurns(1);
  assert.match(game.dialog(), /Best: 6 moves/);
  assert.equal(best(), 6);

  game.document.getElementById("menuBtn").click();
  assert.match(game.document.querySelector('.level-card[data-id="1"]').textContent, /Best: 6 moves/);
});

test("progress saved by an older version still works", () => {
  const game = openGame({ saved: JSON.stringify({ completed: { 1: true }, rounds: { 1: 4 } }) });
  game.winLevel(FREE_12);
  assert.match(game.dialog(), /Silver/);
});

test("the whole game can be played with the keyboard", () => {
  const game = openGame();
  const place = () => game.cards().indexOf(game.document.activeElement);
  game.press("Enter"); // the first level has the focus
  assert.equal(game.dialog(), "");
  assert.equal(place(), 0);

  game.press("ArrowUp"); // there is nothing above
  assert.equal(place(), 0);
  game.press("ArrowRight");
  game.press("ArrowDown"); // 12 cards are laid out in 4 columns
  assert.equal(place(), 5);

  for (const pair of game.pairs()) {
    for (const target of pair) {
      while (place() < target) game.press("ArrowRight");
      while (place() > target) game.press("ArrowLeft");
      game.press(" ");
    }
    game.tick(1200);
  }
  assert.match(game.dialog(), /Victory!/);
});

test("Escape goes back to the game from the menu", () => {
  const game = openGame();
  game.press("Escape");
  assert.match(game.dialog(), /Choose Your Quest/); // no game yet, so nothing to go back to
  game.level(FREE_12);
  game.document.getElementById("menuBtn").click();
  game.press("Escape");
  assert.equal(game.dialog(), "");
});

test("a screen reader never hears a card that is face down", () => {
  const game = openGame();
  game.level(FREE_12);
  const label = (i) => game.cards()[i].getAttribute("aria-label");
  const [[a, twin], [b]] = game.pairs();
  assert.equal(label(a), `Card ${a + 1}, face down`);
  game.flip(a);
  assert.equal(label(a), `Card ${a + 1}, ${game.symbols()[a]}`);
  game.flip(b);
  game.tick(1200);
  assert.equal(label(a), `Card ${a + 1}, face down`);
  game.turn(a, twin);
  assert.match(label(a), /matched$/);
});
