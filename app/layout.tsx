import type { Metadata } from "next";
import { Space_Grotesk, Outfit } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Hruthik Reddy Allam — AI/ML Engineer, Agentic AI & LLM Solutions",
  description:
    "AI/ML Engineer specializing in Agentic AI, LLMs, RAG, and scalable backend systems. Smart India Hackathon 2025 winner building production AI agents and multi-agent workflows.",
  keywords: [
    "AI/ML Engineer",
    "Agentic AI",
    "LLM",
    "RAG",
    "LangChain",
    "LangGraph",
    "Multi-Agent Systems",
    "FastAPI",
    "Hruthik Reddy Allam",
  ],
  authors: [{ name: "Hruthik Reddy Allam" }],
  openGraph: {
    title: "Hruthik Reddy Allam — AI/ML Engineer",
    description:
      "Building production AI agents and multi-agent workflows. Agentic AI · LLMs · RAG · Scalable Backends.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${spaceGrotesk.variable} ${outfit.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
