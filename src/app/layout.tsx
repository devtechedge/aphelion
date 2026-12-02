import type { Metadata, Viewport } from "next";
import "./globals.css";

const SITE_URL = "https://aphelion-alpha.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Aphelion — Orbital Mechanics Observation Deck",
  description:
    "An interactive, fully procedural 3D solar system. Pick a planet, plan a Hohmann transfer, and fly a probe across the system with real orbital mechanics.",
  applicationName: "Aphelion",
  openGraph: {
    title: "Aphelion — Orbital Mechanics Observation Deck",
    description:
      "An interactive, fully procedural 3D solar system with real orbital mechanics, transfer planning, and probe missions.",
    url: SITE_URL,
    siteName: "Aphelion",
    type: "website",
  },
  icons: {
    icon: "/favicon.svg",
  },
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
