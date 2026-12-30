import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

// This Next.js layout/route is only a thin PREVIEW HOST used by the sandbox.
// The production app is the Vite + React SPA (see index.html / src/main.tsx),
// which is what Vercel builds via vercel.json.
export const metadata: Metadata = {
  title: "DEEZRAA SCENE PACK",
  description: "Explore premium cinematic scene packs for your edits.",
};

export const viewport: Viewport = { themeColor: "#050506" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
