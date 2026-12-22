"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, ChevronDown, Globe, Server, Sparkles } from "lucide-react";

const FAQS = [
  {
    q: "İşbirik Bulut gerçekten tamamen ücretsiz mi? Gizli ücret veya süre sınırı var mı?",
    a: "Evet, İşbirik Bulut tüm sektörler ve temel modüller için süre sınırı olmadan tamamen ücretsizdir. Amacımız Türkiye’deki tüm KOBİ’lerin defter ve karmaşık Excel dosyalarından kurtulup modern bir iş takip düzenine geçmesini sağlamaktır. Kredi kartı gerekmez.",
  },
  {
    q: "Firmanıza Özel İşbirik (Kendi Domain & Hosting) paketinde neler yapıyorsunuz?",
    a: "İşbirik’i bulutta ücretsiz kullanıp beğenen, ancak 'tamamen kendi kurumsal alan adımda (panel.firmaniz.com), kendi hosting/sunucumda çalışsın ve benim firmamın özel ihtiyaçlarına göre özelleştirilsin' diyen işletmeler için anahtar teslim kurulum yapıyoruz. Kendi logonuz, özel modül/alan uyarlamaları ve ömür boyu veri mülkiyeti tek seferlik kurulum paketiyle sizin olur.",
  },
  {
    q: "İleride kendi sunucuma geçmek istersem buluttaki verilerim taşınır mı?",
    a: "Evet. Bulutta biriktirdiğiniz tüm müşteri, iş emri, teklif, stok ve cari kayıtlarınız eksiksiz olarak kendi sunucunuza ve alan adınıza taşınır. Ayrıca dilediğiniz gün tek tıkla Excel veya tam yedek indirip bilgisayarınızda saklayabilirsiniz.",
  },
  {
    q: "Sektörüm hazır listede yoksa İşbirik yine de bana göre uyarlanır mı?",
    a: "Evet. Kurulum sihirbazında işletmeni 1–2 cümleyle anlattığında AI Sector Engine iş modelini analiz eder; menülerini, üretim aşamalarını ve özel form alanlarını senin işine göre hazırlar. İstersen önizleme ekranında aşama ve alanları kendin de düzenleyebilirsin.",
  },
  {
    q: "Verilerim diğer işletmelerle karışır mı? Güvenlik nasıl sağlanıyor?",
    a: "Her işletme ayrı bir kiracı (tenant) olarak tutulur ve veritabanı seviyesinde PostgreSQL Row Level Security (RLS) ile izole edilir. Oturum ve üyelik doğrulaması sunucu tarafında yapılır; hiçbir işletme başka bir işletmenin verisine erişemez.",
  },
  {
    q: "Atölyedeki ustalar veya sahadaki teknisyenler telefondan kullanabilir mi?",
    a: "Evet. İşbirik standart PWA desteğine sahiptir; App Store veya Google Play’e gerek kalmadan telefonun ana ekranına uygulama gibi eklenir. Rol bazlı yetkiyle teknisyen yalnızca kendi işlerini görür, finansal kayıtları göremez.",
  },
];

export function PricingAndFaq() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      {/* PRICING SECTION */}
      <section id="fiyatlandirma" className="py-20 sm:py-24 border-b hairline bg-[#FAF9F6]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl space-y-2.5 mb-12">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C2592B]">
              Şeffaf Model · Gizli Ücret Yok
            </div>
            <h2 className="text-[30px] sm:text-[38px] font-semibold tracking-[-0.03em] leading-[1.1] text-[#141413]">
              Bulutta sonsuza kadar ücretsiz kullan. İstersen kendi domain ve hostingine özel kuralım.
            </h2>
            <p className="text-[14.5px] text-[#57534E] leading-relaxed">
              İşbirik&rsquo;in tüm sektörel iş takip özelliklerini hemen ücretsiz kullanmaya başla.
              İşini büyütüp tamamen kendi markana, alan adına ve sunucuna özel bir sistem istediğinde
              anahtar teslim özel kurulum paketine geç.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* CARD 1: FREE CLOUD */}
            <div className="rounded-2xl p-8 bg-white border hairline text-[#141413] flex flex-col justify-between">
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[20px] font-semibold">İşbirik Bulut</h3>
                  <span className="text-[11px] font-semibold px-3 py-1 rounded-full bg-[#0F3D2E]/10 text-[#0F3D2E]">
                    Sonsuza Kadar Ücretsiz
                  </span>
                </div>

                <p className="text-[13.5px] leading-relaxed text-[#57534E]">
                  Türkiye&rsquo;deki tüm atölye, imalat ve servis KOBİ&rsquo;leri için tüm temel
                  ve sektörel modüller tamamen ücretsiz. Kredi kartı gerekmez.
                </p>

                <div className="pt-2 pb-4 border-b hairline flex items-baseline gap-2">
                  <span className="text-[42px] font-bold tabular tracking-tight text-[#0F3D2E]">
                    ₺0
                  </span>
                  <span className="text-[13px] text-[#78716C]">
                    / süresiz ücretsiz · tüm modüller açık
                  </span>
                </div>

                <ul className="space-y-2.5 text-[13.5px]">
                  {[
                    "36+ hazır sektör şablonu + Yapay Zekâ Kurulum Sihirbazı",
                    "Sınırsız iş emri, müşteri, teklif ve sürükle-bırak Kanban panosu",
                    "Borç Defteri (Veresiye), Çek/Senet vade takibi & Günlük Kasa",
                    "Stok, ürün reçetesi (BOM), logolu PDF Teklif & İş Emri çıktısı",
                    "WhatsApp canlı müşteri takip linki & dijital teslim onayı",
                    "Excel / CSV toplu müşteri-ürün aktarımı & tek tıkla tam yedekleme",
                    "Telefona uygulama gibi kurulan PWA + ekip rol yetkilendirme",
                  ].map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 shrink-0 mt-0.5 text-[#0F3D2E]" />
                      <span className="text-[#292524]">{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-8">
                <Link
                  href="/kayit"
                  className="block text-center w-full py-3 rounded-lg bg-[#141413] text-[#FAF9F6] hover:bg-[#292926] text-[13.5px] font-semibold transition"
                >
                  Ücretsiz Hesap Oluştur ve Hemen Başla
                </Link>
              </div>
            </div>

            {/* CARD 2: DEDICATED CUSTOM SETUP (MONETIZATION) */}
            <div className="rounded-2xl p-8 bg-[#0F3D2E] text-[#FAF9F6] shadow-[0_24px_60px_-24px_rgba(15,61,46,0.55)] ring-1 ring-[#0F3D2E] flex flex-col justify-between relative overflow-hidden">
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-[20px] font-semibold flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-[#E69A73]" />
                    <span>Firmanıza Özel İşbirik</span>
                  </h3>
                  <span className="text-[11px] font-semibold px-3 py-1 rounded-full bg-[#C2592B] text-white">
                    Kendi Domain &amp; Hostinginizde
                  </span>
                </div>

                <p className="text-[13.5px] leading-relaxed text-[#D7E4DE]">
                  &ldquo;İşbirik tamamen benim firmamın adına, kendi alan adımda ve kendi
                  sunucumda çalışsın; iş süreçlerime göre özel hale getirilsin&rdquo; diyen
                  işletmeler için anahtar teslim özel kurulum.
                </p>

                <div className="pt-2 pb-4 border-b border-white/15 flex flex-wrap items-baseline gap-2">
                  <span className="text-[42px] font-bold tabular tracking-tight">
                    ₺14.900
                  </span>
                  <span className="text-[13px] text-[#D7E4DE]">
                    / tek seferlik kurulum + 1 yıl destek (KDV dahil değil)
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-2.5 pt-1">
                  <div className="rounded-xl bg-white/8 border border-white/12 p-3 flex items-center gap-2.5 text-[12.5px]">
                    <Globe className="w-4 h-4 text-[#E69A73] shrink-0" />
                    <span>
                      Kendi adresiniz:{" "}
                      <strong className="text-white">panel.firmaniz.com</strong>
                    </span>
                  </div>
                  <div className="rounded-xl bg-white/8 border border-white/12 p-3 flex items-center gap-2.5 text-[12.5px]">
                    <Server className="w-4 h-4 text-[#E69A73] shrink-0" />
                    <span>
                      Kendi hosting / sunucunuzda{" "}
                      <strong className="text-white">%100 veri mülkiyeti</strong>
                    </span>
                  </div>
                </div>

                <ul className="space-y-2.5 text-[13.5px]">
                  {[
                    "İşbirik Bulut’taki tüm özellikler + sınırsız kullanıcı ve şube",
                    "Kendi kurumsal alan adınız (panel.firmaniz.com) & kendi logonuzla tam marka görünümü",
                    "Kendi sunucunuza / hostinginize anahtar teslim kurulum ve SSL yapılandırması",
                    "Firmanızın iş akışına özel yeni menü, özel alan, form ve rapor uyarlamaları",
                    "Buluttaki mevcut müşteri ve iş kayıtlarınızın eksiksiz aktarımı",
                    "Öncelikli birebir WhatsApp & telefon teknik destek + 1 yıl güncelleme",
                  ].map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 shrink-0 mt-0.5 text-[#E69A73]" />
                      <span className="text-[#F2F6F4]">{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-8 space-y-2.5">
                <Link
                  href="/kayit"
                  className="block text-center w-full py-3 rounded-lg bg-[#FAF9F6] text-[#0F3D2E] hover:bg-white text-[13.5px] font-semibold transition"
                >
                  Ücretsiz Başla, Panelden Özel Kurulum Talep Et →
                </Link>
                <div className="text-center text-[11.5px] text-[#D7E4DE]">
                  Önce bulutta ücretsiz deneyin, beğendiğinizde tek tıkla kendi domaininize taşıyalım.
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="sss" className="py-20 bg-white border-b hairline">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <div className="text-center max-w-xl mx-auto mb-12 space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C2592B]">
              Sıkça Sorulan Sorular
            </div>
            <h2 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.03em] text-[#141413]">
              Aklındaki soruları yanıtlayalım
            </h2>
          </div>

          <div className="divide-y divide-[#E5E2DC] border-y hairline">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left cursor-pointer py-1"
                  >
                    <span className="text-[15px] font-semibold text-[#141413]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#78716C] shrink-0 transition-transform ${
                        isOpen ? "rotate-180 text-[#0F3D2E]" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="text-[13.5px] leading-relaxed text-[#57534E] pt-2.5 pr-8">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
