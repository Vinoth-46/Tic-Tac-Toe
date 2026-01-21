// src/Pages/Home.tsx
import React, { useEffect, useState } from "react";
import axios from "axios";

type Player = "X" | "O" | null;
type Mode = "easy" | "hard";
type AiProvider = "local" | "deepseek" | "gemini" | "claude";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

const initialBoard: Player[] = Array(9).fill(null);

const checkWinner = (board: Player[]): Player | "Draw" | null => {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ] as const;

  for (const [a, b, c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }

  if (board.every((cell) => cell !== null)) return "Draw";
  return null;
};

/* -------------------- Local AI (Easy rules) -------------------- */
const getEasyMove = (board: Player[]): number => {
  const empties = board
    .map((v, i) => (v === null ? i : null))
    .filter((v): v is number => v !== null);

  if (board[4] === null) return 4;

  for (const i of empties) {
    const copy = [...board];
    copy[i] = "O";
    if (checkWinner(copy) === "O") return i;
  }

  for (const i of empties) {
    const copy = [...board];
    copy[i] = "X";
    if (checkWinner(copy) === "X") return i;
  }

  const corners = [0, 2, 6, 8].filter((c) => board[c] === null);
  if (corners.length) return corners[Math.floor(Math.random() * corners.length)];

  return empties[Math.floor(Math.random() * empties.length)];
};

/* -------------------- Minimax (Hard) -------------------- */
type MinimaxResult = { index: number | null; score: number };

const minimax = (board: Player[], maximizing: boolean): MinimaxResult => {
  const winner = checkWinner(board);
  if (winner === "O") return { index: null, score: 10 };
  if (winner === "X") return { index: null, score: -10 };
  if (winner === "Draw") return { index: null, score: 0 };

  const empties = board
    .map((v, i) => (v === null ? i : null))
    .filter((v): v is number => v !== null);

  const moves: MinimaxResult[] = [];

  for (const i of empties) {
    const copy = [...board];
    copy[i] = maximizing ? "O" : "X";

    const result = minimax(copy, !maximizing);
    moves.push({ index: i, score: result.score });
  }

  if (maximizing) {
    let best = moves[0];
    for (const m of moves) if (m.score > best.score) best = m;
    return best;
  } else {
    let best = moves[0];
    for (const m of moves) if (m.score < best.score) best = m;
    return best;
  }
};

const findBestMove = (board: Player[]): number => {
  const result = minimax(board, true);
  return result.index ?? board.findIndex((c) => c === null);
};

/* -------------------- API call to OpenRouter -------------------- */
const getAIMoveFromAPI = async (board: Player[], provider: AiProvider): Promise<number> => {
  const prompt = `You are playing Tic Tac Toe as "O".
Board array indexed 0..8 (null = empty). Example: [ "X", null, "O", ... ]
Current board: ${JSON.stringify(board)} 
Return a single integer (0-8) representing your chosen move. Do nothing else.`;

  const modelMap: Record<AiProvider, string> = {
    local: "deepseek/deepseek-chat",
    deepseek: "deepseek/deepseek-chat",
    gemini: "google/gemini-pro",
    claude: "anthropic/claude-3-haiku",
  };

  const model = modelMap[provider];

  try {
    const res = await axios.post(
      OPENROUTER_URL,
      {
        model,
        messages: [{ role: "user", content: prompt }],
      },
      {
        headers: {
          Authorization: `Bearer ${import.meta.env.VITE_OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
        },
        timeout: 8000,
      }
    );

    const content: string | undefined =
      res?.data?.choices?.[0]?.message?.content ?? res?.data?.choices?.[0]?.text;

    if (!content) throw new Error("No content from model");

    const match = content.match(/-?\d+/);
    if (!match) throw new Error("No integer found in model output");

    const idx = parseInt(match[0], 10);
    if (Number.isNaN(idx) || idx < 0 || idx > 8) throw new Error("Invalid index from model");

    return idx;
  } catch (e) {
    console.error("API AI error, falling back to local easy AI:", e);
    return getEasyMove(board);
  }
};

/* -------------------- React Component -------------------- */
const Home: React.FC = () => {
  const [board, setBoard] = useState<Player[]>([...initialBoard]);
  const [isXNext, setIsXNext] = useState(true);
  const [gameResult, setGameResult] = useState<Player | "Draw" | null>(null);
  const [mode, setMode] = useState<Mode>("hard");
  const [provider, setProvider] = useState<AiProvider>("local");
  const [thinking, setThinking] = useState(false);

  useEffect(() => {
    const result = checkWinner(board);
    setGameResult(result);
  }, [board]);

  useEffect(() => {
    let cancelled = false;
    const runAi = async () => {
      if (isXNext || gameResult || thinking) return;

      setThinking(true);
      await new Promise((r) => setTimeout(r, 350));

      const empties = board
        .map((c, i) => (c === null ? i : null))
        .filter((v): v is number => v !== null);

      if (empties.length === 0) {
        setThinking(false);
        return;
      }

      let chosenIndex: number;

      if (provider !== "local") {
        const apiIndex = await getAIMoveFromAPI(board, provider);
        chosenIndex = empties.includes(apiIndex) ? apiIndex : getEasyMove(board);
      } else {
        chosenIndex = mode === "easy" ? getEasyMove(board) : findBestMove(board);
      }

      if (cancelled) return;

      setBoard((prev) => {
        if (prev[chosenIndex] !== null) {
          const fallback = mode === "easy" ? getEasyMove(prev) : findBestMove(prev);
          prev = [...prev];
          prev[fallback] = "O";
          return prev;
        }
        const next = [...prev];
        next[chosenIndex] = "O";
        return next;
      });

      setIsXNext(true);
      setThinking(false);
    };

    runAi();
    return () => {
      cancelled = true;
    };
  }, [isXNext, provider, mode, gameResult, board]);

  const handleHumanMove = (index: number) => {
    if (board[index] !== null || !isXNext || gameResult || thinking) return;
    setBoard((prev) => {
      const next = [...prev];
      next[index] = "X";
      return next;
    });
    setIsXNext(false);
  };

  const reset = () => {
    setBoard([...initialBoard]);
    setIsXNext(true);
    setGameResult(null);
    setThinking(false);
  };

  const message =
    gameResult === "Draw"
      ? "It's a Draw!"
      : gameResult === "X"
        ? "You Win 🎉"
        : gameResult === "O"
          ? "AI Wins 🤖"
          : thinking
            ? "AI is thinking..."
            : isXNext
              ? "Your turn"
              : "AI's turn";

  return (
    <div className="min-h-screen flex flex-col items-center justify-start bg-gradient-to-br from-gray-900 to-gray-800 text-white p-6">
      <h1 className="text-4xl font-extrabold mb-6">Tic Tac Toe — AI Playground</h1>

      <div className="w-full max-w-md bg-gray-900/60 p-5 rounded-2xl shadow-lg">
        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <label className="text-sm font-semibold">Difficulty</label>
            <select
              className="bg-gray-800 text-sm p-1 rounded"
              value={mode}
              onChange={(e) => setMode(e.target.value as Mode)}
            >
              <option value="easy">Easy (rules)</option>
              <option value="hard">Hard (Minimax)</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-sm font-semibold">AI</label>
            <select
              className="bg-gray-800 text-sm p-1 rounded"
              value={provider}
              onChange={(e) => setProvider(e.target.value as AiProvider)}
            >
              <option value="local">Local (no API)</option>
              <option value="deepseek">DeepSeek (OpenRouter)</option>
              <option value="claude">Claude (OpenRouter)</option>
              <option value="gemini">Gemini (OpenRouter)</option>
            </select>
          </div>

          <button
            onClick={reset}
            className="ml-auto bg-blue-500 hover:bg-blue-400 text-white px-3 py-1 rounded text-sm"
          >
            Restart
          </button>
        </div>

        {/* Board */}
        <div className="grid grid-cols-3 w-60 md:w-72 border-4 border-white">
          {board.map((cell, idx) => (
            <button
              key={idx}
              onClick={() => handleHumanMove(idx)}
              className="aspect-square w-full bg-gray-800 hover:bg-gray-700 text-white 
                         border-2 border-white flex items-center justify-center 
                         text-4xl font-bold transition-colors"
            >
              {cell}
            </button>
          ))}
        </div>

        {/* Status */}
        <div className="mt-4 flex items-center justify-between">
          <div className="text-lg font-medium">{message}</div>
          <div className="text-sm opacity-80">Mode: {mode.toUpperCase()}</div>
        </div>
      </div>
    </div>
  );
};

export default Home;
