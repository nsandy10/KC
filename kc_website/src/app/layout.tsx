import "./globals.css";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { Playfair_Display, Inter, Noto_Sans_Tamil } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BackButton from "@/components/BackButton";
import RouteLoader from "@/components/RouteLoader";
import BackgroundCrackers from "@/components/BackgroundCrackers";
import { getLocale } from "@/lib/i18n";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-playfair",
  display: "swap",
});
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const tamil = Noto_Sans_Tamil({
  subsets: ["tamil"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-tamil",
  display: "swap",
});

export default function RootLayout({ children }: { children: ReactNode }) {
  const locale = getLocale();
  return (
    <html lang={locale} className={`${playfair.variable} ${inter.variable} ${tamil.variable}`}>
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0&display=block"
        />
      </head>
      <body className="min-h-screen bg-page font-sans text-ink">
        <Header />
        <BackButton locale={locale} />
        <Suspense fallback={null}>
          <RouteLoader />
        </Suspense>
        <div className="relative isolate overflow-x-clip">
          <BackgroundCrackers />
          {children}
        </div>
        <Footer />
      </body>
    </html>
  );
}
