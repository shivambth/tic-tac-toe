# Tic Tac Toe

A classic Tic Tac Toe game with AI opponent, score tracking, and smooth animations. Built with vanilla HTML, CSS, and JavaScript.

## Features

- **Two Game Modes**: Play against a friend (PvP) or against AI (PvE)
- **Three AI Difficulties**: Easy (random), Medium (mixed), Hard (unbeatable minimax)
- **Score Tracking**: Persistent scores for X wins, O wins, and draws
- **Animated Win Line**: SVG line draws across winning combination
- **Confetti Celebration**: Particle animation on win
- **Undo Move**: Take back the last move (or last two moves in PvE)
- **Keyboard Support**: Press 1-9 to play cells, arrow keys to navigate
- **Theme Support**: Light, dark, and system-preference themes
- **Responsive Design**: Works on mobile, tablet, and desktop
- **Accessibility**: ARIA labels, keyboard navigation, focus management
- **Data Persistence**: Scores and settings saved to localStorage

## Demo

Open `index.html` in a browser to play.

## How to Play

1. Choose game mode from Settings (⚙️ icon): Two Player or vs AI
2. If vs AI, select difficulty: Easy, Medium, or Hard
3. Players take turns placing X and O on the 3×3 grid
4. First to get 3 in a row (horizontal, vertical, or diagonal) wins
5. If all 9 cells fill with no winner, it's a draw
6. Press **New Game** to play again, **Reset Scores** to clear scoreboard
7. Use **Undo** to take back your last move

### Keyboard Controls

| Key | Action |
|-----|--------|
| `1`-`9` | Play cell (1=top-left, 9=bottom-right) |
| `Arrow Keys` | Navigate between cells |
| `Enter` / `Space` | Play focused cell |
| `Escape` | Close settings modal |

## AI Implementation

The AI uses the **Minimax algorithm with Alpha-Beta pruning**:

- **Easy** (depth 1): Mostly random moves, avoids immediate loss
- **Medium** (depth 5): Looks 5 moves ahead, strong but beatable
- **Hard** (depth 9): Full game tree search, mathematically unbeatable

The minimax evaluates board states recursively, assuming optimal play from both sides. Alpha-beta pruning cuts off branches that won't affect the final decision, making hard difficulty instant.

## Project Structure

```
tic-tac-toe/
├── index.html      # Main HTML structure
├── styles.css      # Complete styling with CSS variables
├── script.js       # Game logic, AI, state management
└── README.md       # This file
```

## Technical Details

### State Management
- Single source of truth in JavaScript variables
- localStorage for scores, settings, and undo history
- Clean separation of game logic and DOM updates

### CSS Architecture
- CSS Custom Properties for theming (light/dark/system)
- Mobile-first responsive design
- Smooth animations with `prefers-reduced-motion` support
- High contrast mode support

### Accessibility
- Semantic HTML5 elements (`<header>`, `<main>`, `<footer>`, `<button>`)
- ARIA roles: `role="grid"`, `role="gridcell"`, `aria-label`
- Live regions for status announcements (`aria-live="polite"`)
- Focus visible states for keyboard navigation
- Modal focus trapping

## Browser Support

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

Requires ES6 support (const, arrow functions, template literals).

## License

MIT License - Part of Student Developer Portfolio