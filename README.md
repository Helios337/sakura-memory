# 🌸 Sakura Memory ✦ 桜メモリー

An anime-inspired memory game in a single HTML file.
There is nothing to install and nothing to build: open `index.html` and play.

![A 24-card board with five pairs found](docs/board.png)

## What it does

- 30 levels, from 12 to 54 cards.
- Three ways to play each size: free play, a limited number of misses, or no misses at all.
- Bronze, silver and gold medals for clearing a level 2, 5 and 10 times.
- Keeps your best game on every level: the fewest moves, then the fastest time.
- Can be played with the keyboard alone, and tells a screen reader which cards are face up.
- Falling petals, card flips and sounds made by the browser itself, with a mute button.
- Saves your progress in the browser.
- Works on phones, and moves less when your system asks for reduced motion.

![The level menu](docs/menu.png)

## How it works

```mermaid
flowchart TD
    menu["Choose a level"] --> first["Flip the first card"]
    first --> second["Flip the second card"]
    second --> same{"Same picture?"}
    same -->|yes| keep["The pair stays up"]
    same -->|no| seen{"Had you seen<br/>the second card before?"}
    seen -->|yes| miss["Counts as a miss"]
    seen -->|no| back["Cards flip back"]
    keep --> win["All pairs found: you win"]
```

A miss counts only when you flip a second card that you had already seen, and it does not match the first one.
Turning over a new card is never a miss.

| Mode | Misses allowed |
|---|---|
| Free play | No limit |
| Limited | 1 for 12 cards, up to 14 for 54 cards |
| No misses | 0 |

## Keyboard

| Key | What it does |
|---|---|
| Arrow keys | Move between the cards |
| Enter or Space | Turn the card over |
| Tab | Move to the buttons |
| Escape | Close the menu and go back to the game |

## Run it

Download the repository and double-click `index.html`, or use a terminal:

```bash
git clone https://github.com/Helios337/sakura-memory.git
cd sakura-memory
open index.html        # macOS. Use start on Windows, xdg-open on Linux.
```

## Test it

You need [Node.js](https://nodejs.org) 22 or newer for the tests, but not for the game.

```bash
npm install
npm test
```

The tests open the real `index.html` in a pretend browser and play it: every level, every mode, medals, best games, the clock, restarts and the keyboard.

## Project layout

```text
index.html    the whole game: page, styles, sounds and rules
docs/         the pictures on this page
tests/        plays the game and checks the rules
```

## Licence

[MIT](LICENSE): do whatever you like.
