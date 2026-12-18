"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, ChevronDown } from "lucide-react";

const PLANS = [
  {
    name: "Başlangıç",
    desc: "Tek kişilik atölyeler ve yeni başlayan servisler için",
    monthly: 0,
    annual: 0,
    badge: "14 Gün Ücretsiz",
    featured: false,
    cta: "Ücretsiz Başla",
    features: [
      "1 işletme · 2 kullanıcı",
      "AI Sektör Kurulum Sihirbazı",
      "Aylık 30 iş emri & teklif",
      "WhatsApp müşteri takip linki",
      "Standart PWA mobil kurulum",
    ],
  },
  {
    name: "Atölye Pro",
    desc: "Aktif imalat yapan mobilya, soba ve teknik servis KOBİ’leri",
    monthly: 790,
    annual: 630,
    badge: "En Çok Tercih Edilen",
    featured: true,
    cta: "Pro ile Başla",
    features: [
      "1 işletme · 10 kullanıcı & rol yetkisi",
      "Sınırsız iş emri, teklif ve müşteri",
      "Ürün reçetesi (BOM) & otomatik stok düşümü",
      "Logolu PDF Teklif, İş Emri ve Servis Formu",
      "Cari hesap, tahsilat ve gider takibi",
      "Sınırsız WhatsApp canlı takip linki",
    ],
  },
  {
    name: "Kurumsal & Özel Kurulum",
    desc: "Çoklu şube, kendi alan adı veya kendi sunucusunda tam kontrol isteyen işletmeler",
    monthly: 1890,
    annual: 1510,
    badge: "Kendi Sunucunuzda",
    featured: false,
    cta: "İletişime Geç",
    features: [
      "Kendi alan adınızla (panel.firmaniz.com) kullanım",
      "İsteğe bağlı kendi sunucunuza özel kurulum & tam veri mülkiyeti",
      "Çoklu işletme / şube yönetimi & sınırsız kullanıcı",
      "Excel / CSV toplu veri aktarımı & tek tıkla tam yedekleme",
      "Öncelikli WhatsApp teknik destek & özel şablon danışmanlığı",
    ],
  },
];

const FAQS = [
  {
    q: "İleride sistem kapanırsa verilerim kaybolur mu? Kendi sunucumuza kurabilir misiniz?",
    a: "Verileriniz hiçbir zaman rehin kalmaz. Tüm paketlerde dilediğiniz an tek tıkla tüm müşteri, iş emri, borç ve kasa kayıtlarınızı Excel veya yedek dosyası olarak bilgisayarınıza indirebilirsiniz. Ayrıca Kurumsal & Özel Kurulum seçeneğiyle İşbirik’i doğrudan kendi kurumsal alan adınıza (panel.firmaniz.com) ve kendi sunucunuza anahtar teslim kurabiliyoruz.",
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
    q: "Sektör şablonumu veya iş aşamalarımı sonradan değiştirirsem eski kayıtlarım silinir mi?",
    a: "Hayır. Yapılandırma değişiklikleri versiyonlanarak kaydedilir. Yeni bir aşama eklediğinde veya özel alan güncellediğinde geçmiş siparişlerin ve müşteri kayıtların aynen korunur.",
  },
  {
    q: "Atölyedeki ustalar veya sahadaki teknisyenler telefondan kullanabilir mi?",
    a: "Evet. İşbirik standart PWA desteğine sahiptir; App Store veya Google Play’e gerek kalmadan telefonun ana ekranına uygulama gibi eklenir. Rol bazlı yetkiyle teknisyen yalnızca kendi işlerini görür, finansal kayıtları göremez.",
  },
  {
    q: "E-fatura ve resmî muhasebe içeriyor mu?",
    a: "İşbirik v1; teklif, sipariş, üretim, stok ve operasyonel tahsilat/cari takibine odaklanır. Resmî e-fatura ve mali müşavir süreçleri karmaşa yaratmamak için mevcut ön muhasebe sistemleriyle entegrasyon katmanında ele alınır.",
  },
];

export function PricingAndFaq() {
  const [annual, setAnnual] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      {/* PRICING SECTION */}
      <section id="fiyatlandirma" className="py-20 sm:py-24 border-b hairline bg-[#FAF9F6]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-xl space-y-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C2592B]">
                Şeffaf Fiyatlandırma
              </div>
              <h2 className="text-[30px] sm:text-[38px] font-semibold tracking-[-0.03em] leading-[1.1] text-[#141413]">
                Sürpriz kurulum ücreti yok. İhtiyacın kadar öde.
              </h2>
            </div>

            {/* Billing Toggle */}
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#EFECE6] border hairline self-start">
              <button
                type="button"
                onClick={() => setAnnual(false)}
                className={`px-3.5 py-1.5 rounded-md text-[12.5px] font-medium transition cursor-pointer ${
                  !annual ? "bg-white text-[#141413] shadow-xs" : "text-[#57534E]"
                }`}
              >
                Aylık
              </button>
              <button
                type="button"
                onClick={() => setAnnual(true)}
                className={`px-3.5 py-1.5 rounded-md text-[12.5px] font-medium transition cursor-pointer flex items-center gap-1.5 ${
                  annual ? "bg-white text-[#0F3D2E] shadow-xs font-semibold" : "text-[#57534E]"
                }`}
              >
                <span>Yıllık</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#0F3D2E]/10 text-[#0F3D2E]">
                  %20 İndirim
                </span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {PLANS.map((plan) => {
              const price = annual ? plan.annual : plan.monthly;
              return (
                <div
                  key={plan.name}
                  className={`rounded-2xl p-7 flex flex-col justify-between transition ${
                    plan.featured
                      ? "bg-[#0F3D2E] text-[#FAF9F6] shadow-[0_24px_60px_-24px_rgba(15,61,46,0.55)] ring-1 ring-[#0F3D2E]"
                      : "bg-white border hairline text-[#141413]"
                  }`}
                >
                  <div className="space-y-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-[18px] font-semibold">{plan.name}</h3>
                      <span
                        className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full ${
                          plan.featured
                            ? "bg-[#FAF9F6]/15 text-[#FAF9F6]"
                            : "bg-[#F3F1EC] text-[#57534E]"
                        }`}
                      >
                        {plan.badge}
                      </span>
                    </div>

                    <p
                      className={`text-[13px] leading-relaxed ${
                        plan.featured ? "text-[#D7E4DE]" : "text-[#57534E]"
                      }`}
                    >
                      {plan.desc}
                    </p>

                    <div className="pt-2 pb-4 border-b border-current/10 flex items-baseline gap-1.5">
                      <span className="text-[36px] font-bold tabular tracking-tight">
                        {price === 0 ? "₺0" : `₺${price.toLocaleString("tr-TR")}`}
                      </span>
                      <span
                        className={`text-[12.5px] ${
                          plan.featured ? "text-[#D7E4DE]" : "text-[#78716C]"
                        }`}
                      >
                        {price === 0 ? "/ 14 gün deneme" : "/ ay + KDV"}
                      </span>
                    </div>

                    <ul className="space-y-2.5 text-[13px]">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5">
                          <Check
                            className={`w-4 h-4 shrink-0 mt-0.5 ${
                              plan.featured ? "text-[#E69A73]" : "text-[#0F3D2E]"
                            }`}
                          />
                          <span
                            className={
                              plan.featured ? "text-[#F2F6F4]" : "text-[#292524]"
                            }
                          >
                            {feat}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-7">
                    <Link
                      href="/kayit"
                      className={`block text-center w-full py-2.5 rounded-lg text-[13px] font-semibold transition ${
                        plan.featured
                          ? "bg-[#FAF9F6] text-[#0F3D2E] hover:bg-white"
                          : "bg-[#141413] text-[#FAF9F6] hover:bg-[#292926]"
                      }`}
                    >
                      {plan.cta}
                    </Link>
                  </div>
                </div>
              );
            })}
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
