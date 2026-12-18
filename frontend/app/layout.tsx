import type { Metadata } from "next";
import "@fontsource/amatic-sc/cyrillic-700.css";
import "@fontsource/amatic-sc/latin-700.css";
import "@fontsource/neucha/cyrillic.css";
import "@fontsource/neucha/latin.css";
import "@fontsource/pt-sans/cyrillic-400.css";
import "@fontsource/pt-sans/latin-400.css";
import "@fontsource/pt-sans/cyrillic-700.css";
import "@fontsource/pt-sans/latin-700.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Товарищ Майор",
  description: "Знает всё, что есть в деле. Отвечает по материалам базы знаний.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
