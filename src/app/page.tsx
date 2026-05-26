import type { Metadata } from "next";
import TetrisApp from "@/client/components/tetris/TetrisApp";

export const metadata: Metadata = {
  title: "Tetris",
  description: "Standalone Tetris game with AI battle mode",
};

export default function Home() {
  return <TetrisApp />;
}
