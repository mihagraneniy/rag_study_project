import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RAG по базе знаний",
  description: "Вопросы к локальной базе знаний через Weaviate",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
