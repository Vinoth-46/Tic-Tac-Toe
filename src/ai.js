import React, { useState } from "react";
import "./App.css";

type Player = "X" | "O";
type Winner = Player | "draw" | null;

export default function Home() {
  const [board, setBoard] = useState<(Player | null)[]>(Array(9).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState<Player>("X");
  const [winner, setWinner] = useState<Winner>(null);
  const [aiDifficulty, setAiDifficulty] = useState<"Easy" | "Hard">("Hard");

  const handleClick = (index: number) => {
    if (board[index] || winner) return;

    const newBoard = [...board];
    newBoard[index] = currentPlayer;
    setBoard(newBoard);

    const gameWinner = checkWinner(newBoard);
    if (gameWinner) {
      setWinner(gameWinner);
    } else if (newBoard.every((cell) => cell !== null)) {
      setWinner("draw");
    } else {
      const nextPlayer = currentPlayer === "X" ? "O" : "X";
      setCurrentPlayer(nextPlayer);
      if (nextPlayer === "O") aiMove(newBoard);
    }
  };

  const aiMove = (board: (Player | null)[]) => {
    let moveIndex: number;
    if (aiDifficulty === "Easy") {
      // Random move
      const emptyCells = board
        .map((val, idx) => (val === null ? idx : null))
        .filter((val) => val !== null) as number[];
      moveIndex = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    } else {
      // Hard mode: Minimax
      moveIndex = minimax(board, "O").index!;
    }

    const newBoard = [...board];
    newBoard[moveIndex] = "O";
    setBoard(newBoard);

    const gameWinner = checkWinner(newBoard);
    if (gameWinner) {
      setWinner(gameWinner);
    } else if (newBoard.every((cell) => cell !== null)) {
      setWinner("draw");
    } else {
      setCurrentPlayer("X");
    }
  };

  const checkWinner = (board: (Player | null)[]): Winner => {
    const lines = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ];
    for (const [a, b, c] of lines) {
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return board[a];
      }
    }
    return null;
  };

  const minimax = (
    newBoard: (Player | null)[],
    player: Player
  ): { index?: number; score: number } => {
    const availSpots = newBoard
      .map((val, idx) => (val === null ? idx : null))
      .filter((val) => val !== null) as number[];

    const winner = checkWinner(newBoard);
    if (winner === "X") return { score: -10 };
    if (winner === "O") return { score: 10 };
    if (availSpots.length === 0) return { score: 0 };

    const moves: { index: number; score: number }[] = [];

    for (const spot of availSpots) {
      const move: { index: number; score: number } = { index: spot, score: 0 };
      newBoard[spot] = player;

      const result =
        player === "O"
          ? minimax(newBoard, "X")
          : minimax(newBoard, "O");
      move.score = result.score;

      newBoard[spot] = null;
      moves.push(move);
    }

    let bestMove: number;
    if (player === "O") {
      let bestScore = -Infinity;
      for (let i = 0; i < moves.length; i++) {
        if (moves[i].score > bestScore) {
          bestScore = moves[i].score;
          bestMove = i;
        }
      }
    } else {
      let bestScore = Infinity;
      for (let i = 0; i < moves.length; i++) {
        if (moves[i].score < bestScore) {
          bestScore = moves[i].score;
          bestMove = i;
        }
      }
    }

    return moves[bestMove!];
  };

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setCurrentPlayer("X");
    setWinner(null);
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-white">
      <h1 className="text-4xl font-bold mb-4">Tic Tac Toe</h1>

      {/* Difficulty Toggle */}
      <div className="mb-4">
        <button
          className={`px-4 py-2 mr-2 rounded ${
            aiDifficulty === "Easy" ? "bg-green-500" : "bg-gray-700"
          }`}
          onClick={() => setAiDifficulty("Easy")}
        >
          Easy
        </button>
        <button
          className={`px-4 py-2 rounded ${
            aiDifficulty === "Hard" ? "bg-red-500" : "bg-gray-700"
          }`}
          onClick={() => setAiDifficulty("Hard")}
        >
          Hard
        </button>
      </div>

      {/* Game Board */}
      <div className="grid grid-cols-3 gap-2">
        {board.map((cell, index) => (
          <button
            key={index}
            onClick={() => handleClick(index)}
            className="w-20 h-20 bg-gray-700 text-2xl font-bold flex items-center justify-center"
          >
            {cell}
          </button>
        ))}
      </div>

      {/* Winner */}
      {winner && (
        <div className="mt-6 text-xl font-semibold">
          {winner === "draw" ? "It's a Draw!" : `Winner: ${winner}`}
        </div>
      )}

      <button
        onClick={resetGame}
        className="mt-4 px-4 py-2 bg-blue-500 hover:bg-blue-600 rounded"
      >
        Restart Game
      </button>
    </div>
  );
}
