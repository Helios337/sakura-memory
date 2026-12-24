// Opens the real index.html in a pretend browser, with a clock that the test moves by hand.
import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

export function openGame({ saved } = {}) {
  let now = 1_000_000;
  let lastId = 0;
  const timers = new Map();
  const add = (run, delay = 0, every = null) => {
    timers.set(++lastId, { run, at: now + delay, every });
    return lastId;
  };

  const { window } = new JSDOM(html, {
    url: "https://sakura.test/",
    runScripts: "dangerously",
    beforeParse(page) {
      page.Date.now = () => now;
      page.setTimeout = (run, delay) => add(run, delay);
      page.setInterval = (run, delay) => add(run, delay, delay);
      page.clearTimeout = page.clearInterval = (id) => timers.delete(id);
      if (saved !== undefined) page.localStorage.setItem("sakuraMemoryProgress", saved);
    },
  });
  const { document } = window;
  const text = (id) => document.getElementById(id).textContent;

  const game = {
    window,
    document,
    text,
    tick(ms) {
      const end = now + ms;
      for (;;) {
        const due = [...timers].filter(([, timer]) => timer.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
        if (!due) break;
        const [id, timer] = due;
        now = timer.at;
        if (timer.every === null) timers.delete(id);
        else timer.at += timer.every;
        timer.run();
      }
      now = end;
    },
    level(id) {
      document.getElementById("menuBtn").click();
      document.querySelector(`.level-card[data-id="${id}"]`).click();
    },
    cards: () => [...document.querySelectorAll("#board .card")],
    symbols: () => [...document.querySelectorAll("#board .sym")].map((symbol) => symbol.textContent),
    // The places of each picture, for example [[0, 7], [1, 4]].
    pairs() {
      const places = new Map();
      game.symbols().forEach((symbol, i) => places.set(symbol, [...(places.get(symbol) ?? []), i]));
      return [...places.values()];
    },
    flip(...places) {
      for (const i of places) game.cards()[i].click();
    },
    turn(first, second) {
      game.flip(first, second);
      game.tick(1200);
    },
    press(key) {
      const target = document.activeElement ?? document.body;
      target.dispatchEvent(new window.KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
      if ((key === "Enter" || key === " ") && target.tagName === "BUTTON") target.click();
    },
    dialog: () => (document.getElementById("overlay").classList.contains("show") ? text("modal") : ""),
    progress: () => JSON.parse(window.localStorage.getItem("sakuraMemoryProgress")),
    winLevel(id) {
      game.level(id);
      for (const [a, b] of game.pairs()) game.turn(a, b);
    },
  };
  return game;
}
