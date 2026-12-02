import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aphelion — Orbital Mechanics Observation Deck",
  description:
    "An interactive, fully procedural 3D solar system. Pick a planet, plan a Hohmann transfer, and fly a probe across the system with real orbital mechanics.",
};

export const viewport: Viewport = {
  themeColor: "#05070f",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
