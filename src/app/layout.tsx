import type { Metadata, Viewport } from "next";
import {
  Plus_Jakarta_Sans,
  Instrument_Serif,
  JetBrains_Mono,
} from "next/font/google";
import { PwaRegister } from "@/components/pwa/PwaRegister";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700", "800"],
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin", "latin-ext"],
  variable: "--font-serif",
  weight: ["400"],
  style: ["normal", "italic"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "latin-ext"],
  variable: "--font-mono",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "işbirik — Sektörüne Göre Şekillenen KOBİ İş Yönetim Platformu",
  description:
    "İmalat, atölye ve servis KOBİ’leri için yapay zekâ destekli, sektörüne özel yönetim paneli, üretim takibi, PDF teklif ve canlı müşteri takip linki.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icons/isbirik-icon.svg",
    apple: "/icons/isbirik-icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#0F3D2E",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      className={`${jakarta.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable} scroll-smooth`}
    >
      <body className="antialiased selection:bg-[#0F3D2E] selection:text-[#FAF9F6]">
        {children}
        <PwaRegister />
      </body>
    </html>
  );
}
