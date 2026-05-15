"use client";

import { SettingsPanel } from "@/client/components/tetris/SettingsPanel";
import { useRouter } from "next/navigation";

export default function TetrisSettingsPage() {
  const router = useRouter();
  return <SettingsPanel onBack={() => router.push("/games/tetris")} />;
}
