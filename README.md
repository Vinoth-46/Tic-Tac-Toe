# Tic Tac Toe

A modern, AI-powered Tic Tac Toe game featuring multiple difficulty levels and an unbeatable AI opponent. Built with React and TypeScript for a smooth gaming experience.

## Problem Statement

Classic Tic Tac Toe games often lack challenging opponents or modern interfaces. This application provides an engaging gaming experience with an intelligent AI opponent that adapts to different skill levels.

## Features

- Play against AI or another player
- Multiple AI difficulty levels (Easy, Medium, Hard, Unbeatable)
- Real-time game state updates
- Win/Draw detection with animations
- Score tracking across sessions
- Game history and replay
- Responsive design for all devices
- Clean, modern interface

## Tech Stack

| Technology | Purpose |
|------------|---------|
| React 19 | Frontend framework |
| TypeScript | Type-safe development |
| Vite | Build tool and dev server |
| Tailwind CSS 4 | Utility-first styling |
| Axios | HTTP client (for API integration) |
| Radix UI | Accessible UI primitives |
| Lucide React | Icon library |

## Folder Structure

```
Tic-Tac-Toe/
├── public/
│   └── vite.svg
├── src/
│   ├── components/
│   │   └── ui/
│   ├── lib/
│   ├── hooks/
│   ├── App.tsx
│   ├── App.css
│   ├── main.tsx
│   └── index.css
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
├── components.json
├── eslint.config.js
└── README.md
```

## Setup and Installation

### Prerequisites

- Node.js 18 or higher
- npm or yarn package manager

### Steps

```bash
# Clone the repository
git clone https://github.com/Vinoth-46/tic-tac-toe.git

# Navigate to project directory
cd tic-tac-toe

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
npm run preview
```

## Game Rules

1. The game is played on a 3x3 grid
2. Players take turns placing their mark (X or O)
3. The first player to get 3 marks in a row wins
4. If all 9 squares are filled without a winner, it's a draw

## AI Algorithm

The AI uses the Minimax algorithm with alpha-beta pruning for optimal move selection at the highest difficulty level.

## Screenshots

_Screenshots will be added here_

## Future Enhancements

- Online multiplayer mode
- Custom board sizes (4x4, 5x5)
- Tournament mode
- Leaderboard system
- Sound effects and themes
- Mobile application

## Author

**Vinoth**

- GitHub: [@Vinoth-46](https://github.com/Vinoth-46)
- LinkedIn: [Vinoth](https://www.linkedin.com/in/vinoth465/)

---

_Built with React and TypeScript_
