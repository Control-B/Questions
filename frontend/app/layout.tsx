import type { Metadata } from "next";
import { Inter } from "next/font/google";

import "@/app/globals.css";
import { publicEnv } from "@/lib/config";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: `${publicEnv.NEXT_PUBLIC_APP_NAME} | Voice Q&A`,
  description: "Ask naturally. Get answers fast with a low-latency voice-first question answering assistant.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
