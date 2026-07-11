# 🌸 Sakura Memory ✦ 桜メモリー

An anime-inspired memory / matching game built as a single self-contained HTML file.
No build step, no dependencies — just open `index.html` in a browser.

## How to play

1. Open `index.html` (double-click it, or run `open index.html`).
2. Pick one of 30 levels from the **Choose Your Quest** menu.
3. Flip two cards. Match the pair and it stays up. Mismatch and they flip back.
4. Find all pairs to win.

### Rules (mirrors the classic memory game)

- A **miss** counts only when you flip a second card you have already seen earlier
  this round that does not make a matching pair with the first card.
- Levels come in three flavors:
  - **Free play** — no miss limit.
  - **Limited** — only a certain number of misses allowed (varies by size).
  - **Perfect / No misses** — zero misses allowed.
- 30 levels across 10 board sizes (12 to 54 cards).
- Earn **medals** for repeated clears: 🥉 bronze (2 rounds), 🥈 silver (5), 🥇 gold (10).
- Progress is saved in your browser's `localStorage`.

## Features

- Drifting sakura petals, glassmorphism panels, neon shimmer title, 3D card flips.
- Kawaii Japanese-themed symbols (🌸🍡🐱⛩️🎐🍙🗡️🏮🌟🍵🦊🌙⚡…).
- Synthesized anime-game sound effects (flip, match, win, lose) with a mute toggle.
- Petal-burst confetti on victory.
- Responsive layout and `prefers-reduced-motion` support.

## Files

- `index.html` — the entire game.

## License

MIT — do whatever you like.
