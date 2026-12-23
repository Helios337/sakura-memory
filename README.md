# 🌸 Sakura Memory ✦ 桜メモリー

An anime-inspired memory game in a single HTML file.
There is nothing to install and nothing to build: open `index.html` and play.

![A 24-card board with five pairs found](docs/board.png)

## What it does

- 30 levels, from 12 to 54 cards.
- Three ways to play each size: free play, a limited number of misses, or no misses at all.
- Bronze, silver and gold medals for clearing a level 2, 5 and 10 times.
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

## Run it

Download the repository and double-click `index.html`, or use a terminal:

```bash
git clone https://github.com/Helios337/sakura-memory.git
cd sakura-memory
open index.html        # macOS. Use start on Windows, xdg-open on Linux.
```

## Test it

There are no automated tests.
To check a change by hand:

1. Open the smallest level, **12 cards, Free play**, and find all six pairs. The win screen should appear.
2. Open **12 cards, Max 1 miss** and make two misses on purpose. The game should end.
3. Reload the page. Your cleared levels should still be marked.

## Project layout

```text
index.html    the whole game: page, styles, sounds and rules
docs/         the pictures on this page
```

## Licence

MIT: do whatever you like.
