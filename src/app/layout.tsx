import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tetris",
  description: "Standalone Tetris game with AI battle mode",
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">{children}</body>
    </html>
  );
}
