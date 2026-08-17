import type { Metadata } from "next";
import "./globals.css";

const siteUrl = "https://smartuncl.github.io/process-assessment";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Оценка бизнес-процессов",
    template: "%s",
  },
  description: "Короткая конфиденциальная диагностика текущих процессов.",
  openGraph: {
    url: siteUrl,
    title: "Короткая оценка бизнес-процессов",
    description: "Нейтральный опрос о текущих процессах. Заполнение займёт 2–3 минуты.",
    images: [{ url: `${siteUrl}/og.png`, width: 1200, height: 630 }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Короткая оценка бизнес-процессов",
    description: "Нейтральный опрос о текущих процессах. Заполнение займёт 2–3 минуты.",
    images: [`${siteUrl}/og.png`],
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
