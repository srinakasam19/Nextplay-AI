import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NextPlay AI — Create Games with Words",
  description: "Describe your game idea in plain English and four specialized AI agents will instantly collaborate to bring it to life as a playable HTML5 browser game.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
