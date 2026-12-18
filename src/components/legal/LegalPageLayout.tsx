import React from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { IsbirikLogo } from "@/components/brand/IsbirikLogo";

interface LegalPageLayoutProps {
  badge: string;
  title: string;
  updatedAt: string;
  activePath: "/kvkk" | "/gizlilik" | "/kullanim-kosullari";
  children: React.ReactNode;
}

const LEGAL_NAV = [
  { href: "/kvkk" as const, label: "KVKK Aydınlatma Metni" },
  { href: "/gizlilik" as const, label: "Gizlilik Politikası" },
  { href: "/kullanim-kosullari" as const, label: "Kullanım Koşulları" },
];

export function LegalPageLayout({
  badge,
  title,
  updatedAt,
  activePath,
  children,
}: LegalPageLayoutProps) {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141413] flex flex-col">
      <header className="sticky top-0 z-30 border-b hairline bg-[#FAF9F6]/90 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="shrink-0">
            <IsbirikLogo variant="light" />
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#57534E] hover:text-[#141413] transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Anasayfa</span>
            </Link>
            <Link
              href="/kayit"
              className="px-3.5 py-2 rounded-lg bg-[#0F3D2E] hover:bg-[#0B2E22] text-[#FAF9F6] text-[12.5px] font-semibold transition"
            >
              Ücretsiz Başla
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-5 sm:px-8 py-12 sm:py-16">
        <div className="flex flex-wrap items-center gap-2 mb-8">
          {LEGAL_NAV.map((item) => {
            const active = item.href === activePath;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-medium transition ${
                  active
                    ? "bg-[#0F3D2E] text-[#FAF9F6]"
                    : "bg-white border hairline text-[#57534E] hover:text-[#141413]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <article className="rounded-2xl border hairline bg-white p-7 sm:p-11 shadow-[0_12px_40px_-28px_rgba(20,20,19,0.16)] space-y-8">
          <header className="pb-6 border-b hairline space-y-3">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C2592B]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{badge}</span>
            </div>
            <h1 className="text-[26px] sm:text-[34px] font-semibold tracking-[-0.03em] leading-[1.15] text-[#141413]">
              {title}
            </h1>
            <p className="text-[12.5px] text-[#78716C]">
              Son güncelleme: {updatedAt} · İletişim:{" "}
              <a
                href="mailto:destek@isbirik.com"
                className="text-[#0F3D2E] font-medium hover:underline"
              >
                destek@isbirik.com
              </a>
            </p>
          </header>

          <div className="space-y-6 text-[14px] leading-[1.75] text-[#292524]">
            {children}
          </div>
        </article>
      </main>

      <footer className="border-t hairline bg-white py-6">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-[#78716C]">
          <div>© {new Date().getFullYear()} İşbirik. Tüm hakları saklıdır.</div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/kvkk" className="hover:text-[#141413]">
              KVKK Aydınlatma Metni
            </Link>
            <Link href="/gizlilik" className="hover:text-[#141413]">
              Gizlilik Politikası
            </Link>
            <Link href="/kullanim-kosullari" className="hover:text-[#141413]">
              Kullanım Koşulları
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
