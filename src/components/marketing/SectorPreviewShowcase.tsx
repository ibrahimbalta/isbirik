"use client";

import React, { useState } from "react";
import {
  Bell,
  Check,
  Copy,
  Factory,
  FileText,
  Flame,
  Hammer,
  Link2,
  Search,
  Sparkles,
  Wrench,
  Car,
  X,
} from "lucide-react";

type SectorKey = "mobilya" | "soba" | "oto" | "tesisat";

interface SectorConfig {
  label: string;
  monogram: string;
  company: string;
  tag: string;
  meta: string;
  menu: string[];
  activeIdx: number;
  modules: string[];
  kpis: { label: string; value: string; sub: string; alert?: boolean }[];
  boardTitle: string;
  boardSub: string;
  stages: {
    name: string;
    count: string;
    items: {
      code: string;
      title: string;
      meta: string;
      spec: string;
      price: string;
    }[];
  }[];
  wa: string;
}

const SECTOR_DATA: Record<SectorKey, SectorConfig> = {
  mobilya: {
    label: "Mobilya İmalatı",
    monogram: "A",
    company: "Aksoy Mobilya Atölyesi",
    tag: "Özel Ölçü İmalat",
    meta: "mobilya-v1 · 6 aşama",
    menu: [
      "Özet Panel",
      "Müşteriler",
      "Keşif & Ölçüler",
      "Teklifler",
      "Kesim & İmalat",
      "Montaj Takvimi",
      "Plaka & Aksesuar",
      "Tahsilatlar",
    ],
    activeIdx: 4,
    modules: ["Ölçü Kartı", "Teklif PDF", "İmalat", "Montaj", "Cari"],
    kpis: [
      { label: "Kesimdeki Sipariş", value: "7", sub: "2 acil termin" },
      { label: "Bu Hafta Montaj", value: "4", sub: "Ekip atandı" },
      { label: "Açık Teklifler", value: "₺245.000", sub: "5 müşteri" },
      { label: "Kritik Plaka", value: "2", sub: "Antrasit MDF", alert: true },
    ],
    boardTitle: "Mobilya İmalat ve Montaj Akışı",
    boardSub: "Ölçü → Kesim → Bantlama → Adreste Montaj",
    stages: [
      {
        name: "Kesimde",
        count: "2",
        items: [
          {
            code: "IS-4082",
            title: "L Tipi Mutfak Dolabı",
            meta: "Ahmet Yılmaz · 420×240 cm",
            spec: "Lake Beyaz MDF",
            price: "₺86.000",
          },
          {
            code: "IS-4085",
            title: "Sürgülü Gardırop",
            meta: "Selin Kaya · 280×260 cm",
            spec: "Meşe Kaplama",
            price: "₺44.500",
          },
        ],
      },
      {
        name: "Bantlama & Hazırlık",
        count: "1",
        items: [
          {
            code: "IS-4079",
            title: "TV Ünitesi & Kitaplık",
            meta: "Murat Demir · 310×210 cm",
            spec: "Antrasit / Ceviz",
            price: "₺32.000",
          },
        ],
      },
      {
        name: "Adreste Montaj",
        count: "1",
        items: [
          {
            code: "IS-4074",
            title: "Giyinme Odası",
            meta: "Zeynep Arslan · Kadıköy",
            spec: "Bugün 14:00",
            price: "₺68.000",
          },
        ],
      },
    ],
    wa: 'Merhaba Ahmet Bey,\nAksoy Mobilya siparişinizin güncel durumu: "Kesimde".\n\nTeslimat takvimini ve sipariş özetinizi buradan izleyebilirsiniz:\nhttps://isbirik.com/t/aks-4082',
  },
  soba: {
    label: "Soba & Metal Üretim",
    monogram: "N",
    company: "Anadolu Soba İmalat",
    tag: "Seri & Bayi Üretimi",
    meta: "soba-v1 · Reçeteli stok",
    menu: [
      "Özet Panel",
      "Bayiler & Müşteriler",
      "Soba Modelleri",
      "Siparişler",
      "İmalat Emirleri",
      "Sac & Döküm Stok",
      "Sevkiyat",
      "Servis & Garanti",
    ],
    activeIdx: 4,
    modules: ["Ürün Reçetesi", "Parti/Seri No", "İmalat", "Bayi Cari"],
    kpis: [
      { label: "Üretimdeki Soba", value: "38", sub: "3 aktif parti" },
      { label: "Sevk Bekleyen", value: "14", sub: "4 il / bayi" },
      { label: "Aylık Tahsilat", value: "₺612.000", sub: "%84 tahsil edildi" },
      { label: "Kritik Hammadde", value: "1", sub: "3mm DKP Sac", alert: true },
    ],
    boardTitle: "Soba İmalat ve Sevkiyat Akışı",
    boardSub: "Lazer/Büküm → Kaynak → Fırın Boya → Kalite & Seri No",
    stages: [
      {
        name: "Lazer & Kaynak",
        count: "18 Adet",
        items: [
          {
            code: "KP-240",
            title: "Kuzine Pro 90 (10 Adet)",
            meta: "Konya Bayi · 3mm Sac",
            spec: "Stoktan 20 tabaka düştü",
            price: "₺195.000",
          },
          {
            code: "PX-118",
            title: "Pelet Soba X200 (8 Adet)",
            meta: "Bursa Bayi · Otomatik",
            spec: "Reçete Aktif",
            price: "₺240.000",
          },
        ],
      },
      {
        name: "Isıya Dayanıklı Boya",
        count: "12 Adet",
        items: [
          {
            code: "DS-192",
            title: "Döküm Şömine Tip (12 Adet)",
            meta: "Ankara Bayi · Antrasit",
            spec: "Cam + Kulp Reçeteli",
            price: "₺276.000",
          },
        ],
      },
      {
        name: "Sevkiyat Hazır",
        count: "8 Adet",
        items: [
          {
            code: "FK-088",
            title: "Fırınlı Kuzine (8 Adet)",
            meta: "Erzurum Bayi · Kargo",
            spec: "Kalite Onaylı",
            price: "₺152.000",
          },
        ],
      },
    ],
    wa: 'Merhaba Konya Bayimiz,\n10 adet Kuzine Pro 90 siparişiniz "Lazer & Kaynak" aşamasındadır.\n\nParti ve sevkiyat durumunu canlı izleyin:\nhttps://isbirik.com/t/and-9921',
  },
  oto: {
    label: "Oto Servis",
    monogram: "Y",
    company: "Yıldız Oto Servis",
    tag: "Mekanik Bakım",
    meta: "oto-v1 · Plaka geçmişi",
    menu: [
      "Özet Panel",
      "Müşteriler & Araçlar",
      "Araç Kabul",
      "İş Emirleri",
      "Yedek Parça",
      "Teslim & Kasa",
      "Bakım Hatırlatma",
    ],
    activeIdx: 3,
    modules: ["Plaka Geçmişi", "İş Emri", "Parça Stok", "PDF Servis Formu"],
    kpis: [
      { label: "Servisteki Araç", value: "9", sub: "3 lifte alındı" },
      { label: "Parça Bekleyen", value: "2", sub: "Tedarikçide", alert: true },
      { label: "Bugün Teslim", value: "5", sub: "Onay tamam" },
      { label: "Günlük Kasa", value: "₺48.750", sub: "7 işlem" },
    ],
    boardTitle: "Araç Kabul ve Servis Akışı",
    boardSub: "Kabul → Arıza Tespiti → Parça & Onarım → Teslim",
    stages: [
      {
        name: "Arıza Tespiti",
        count: "2",
        items: [
          {
            code: "SR-901",
            title: "34 KLM 482 · VW Passat",
            meta: "142.500 km · Şanzıman",
            spec: "Müşteri Onayı Bekliyor",
            price: "₺18.500",
          },
        ],
      },
      {
        name: "Onarım & Parça",
        count: "4",
        items: [
          {
            code: "SR-896",
            title: "06 ABC 912 · Ford Focus",
            meta: "98.200 km · Triger Seti",
            spec: "4 Parça Stoktan Düştü",
            price: "₺12.400",
          },
        ],
      },
      {
        name: "Teslime Hazır",
        count: "3",
        items: [
          {
            code: "SR-890",
            title: "35 ZRT 104 · Renault Clio",
            meta: "65.000 km · Periyodik Bakım",
            spec: "Test Sürüşü Tamam",
            price: "₺6.800",
          },
        ],
      },
    ],
    wa: "Merhaba,\n35 ZRT 104 plakalı aracınızın periyodik bakımı tamamlandı ve teslime hazırdır.\n\nServis formu ve tutar özeti:\nhttps://isbirik.com/t/yld-3310",
  },
  tesisat: {
    label: "Saha Teknik Servis",
    monogram: "E",
    company: "Ege Kombi & Tesisat",
    tag: "Saha Servis",
    meta: "saha-v1 · Ekip takvimi",
    menu: [
      "Özet Panel",
      "Müşteriler",
      "Servis Talepleri",
      "Teknisyen Takvimi",
      "Malzeme Çantası",
      "Servis Formları",
      "Tahsilatlar",
    ],
    activeIdx: 2,
    modules: ["Randevu", "Ekip Atama", "Fotoğraflı Form", "Tahsilat"],
    kpis: [
      { label: "Bugünkü Randevu", value: "14", sub: "3 ekip sahada" },
      { label: "Acil Arıza", value: "2", sub: "En yakın ekip", alert: true },
      { label: "Tamamlanan", value: "8", sub: "Form imzalandı" },
      { label: "Günlük Tahsilat", value: "₺22.400", sub: "Nakit + Havale" },
    ],
    boardTitle: "Saha Teknik Servis Akışı",
    boardSub: "Talep → Ekip Yolda → İşlemde → Form & Tahsilat",
    stages: [
      {
        name: "Ekip Atandı",
        count: "4",
        items: [
          {
            code: "TL-312",
            title: "Kombi Basınç Arızası",
            meta: "Bornova · Usta: Emre K.",
            spec: "13:30 Randevu",
            price: "₺2.200",
          },
        ],
      },
      {
        name: "Adreste İşlemde",
        count: "2",
        items: [
          {
            code: "TL-309",
            title: "Petek Temizliği (6 Petek)",
            meta: "Karşıyaka · Usta: Hasan T.",
            spec: "Fotoğraf Eklendi",
            price: "₺3.500",
          },
        ],
      },
      {
        name: "Tamamlandı",
        count: "8",
        items: [
          {
            code: "TL-301",
            title: "Su Kaçağı Tespiti",
            meta: "Buca · 1 Yıl Garanti",
            spec: "Tahsil Edildi",
            price: "₺4.100",
          },
        ],
      },
    ],
    wa: "Merhaba,\nEge Teknik Servis ekibimiz (Emre Usta) 13:30 randevunuz için yola çıktı.\n\nServis formu ve durum takibi:\nhttps://isbirik.com/t/ege-7741",
  },
};

const SECTOR_TABS: { key: SectorKey; icon: React.ReactNode }[] = [
  { key: "mobilya", icon: <Hammer className="w-3.5 h-3.5" /> },
  { key: "soba", icon: <Flame className="w-3.5 h-3.5" /> },
  { key: "oto", icon: <Car className="w-3.5 h-3.5" /> },
  { key: "tesisat", icon: <Wrench className="w-3.5 h-3.5" /> },
];

export function SectorPreviewShowcase() {
  const [sector, setSector] = useState<SectorKey>("mobilya");
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const d = SECTOR_DATA[sector];

  function notify(msg: string) {
    setNotice(msg);
    setTimeout(() => setNotice(null), 2800);
  }

  function handleMatch() {
    const q = query.toLowerCase();
    if (
      q.includes("soba") ||
      q.includes("pelet") ||
      q.includes("sac") ||
      q.includes("metal") ||
      q.includes("kuzine")
    ) {
      setSector("soba");
      notify("Soba & Metal Üretim paneli yüklendi.");
    } else if (q.includes("oto") || q.includes("araç") || q.includes("tamir")) {
      setSector("oto");
      notify("Oto Servis paneli yüklendi.");
    } else if (
      q.includes("tesisat") ||
      q.includes("kombi") ||
      q.includes("elektrik") ||
      q.includes("klima")
    ) {
      setSector("tesisat");
      notify("Saha Teknik Servis paneli yüklendi.");
    } else {
      setSector("mobilya");
      notify("Mobilya İmalatı paneli yüklendi.");
    }
  }

  return (
    <div id="onizleme" className="mt-14 sm:mt-16">
      {/* Control Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4">
        <div className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-[#EFECE6] border hairline">
          {SECTOR_TABS.map(({ key, icon }) => {
            const active = sector === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSector(key)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-md text-[12.5px] font-medium transition cursor-pointer ${
                  active
                    ? "bg-white text-[#0F3D2E] shadow-xs font-semibold"
                    : "text-[#57534E] hover:text-[#141413]"
                }`}
              >
                {icon}
                <span>{SECTOR_DATA[key].label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 lg:w-72">
            <Sparkles className="w-3.5 h-3.5 text-[#C2592B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleMatch()}
              type="text"
              placeholder="Sektörünü yaz (örn. pelet soba üretimi)..."
              className="w-full text-[12.5px] bg-white border hairline rounded-lg pl-8 pr-3 py-2 text-[#141413] placeholder:text-[#A8A29E] focus:outline-none focus:border-[#0F3D2E]"
            />
          </div>
          <button
            type="button"
            onClick={handleMatch}
            className="text-[12.5px] font-medium px-4 py-2 rounded-lg bg-[#141413] hover:bg-[#292926] text-[#FAF9F6] transition shrink-0 cursor-pointer"
          >
            Uyarla
          </button>
        </div>
      </div>

      {/* Realistic Desktop SaaS App Shell */}
      <div className="rounded-2xl border hairline bg-white overflow-hidden shadow-[0_24px_70px_-30px_rgba(20,20,19,0.22)]">
        {/* Top App Chrome */}
        <div className="px-4 sm:px-5 py-3 border-b hairline bg-[#F7F6F2] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 mr-1">
              <span className="w-2.5 h-2.5 rounded-full bg-[#D6D3CD]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#D6D3CD]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#D6D3CD]" />
            </div>
            <div className="w-6 h-6 rounded-md bg-[#0F3D2E] text-[#FAF9F6] text-[11px] font-bold flex items-center justify-center">
              {d.monogram}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[13px] font-semibold text-[#141413]">
                {d.company}
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded bg-[#EAE7DF] text-[#57534E] font-medium">
                {d.tag}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-[12px]">
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border hairline text-[#78716C] text-[11px]">
              <Search className="w-3 h-3" />
              <span>Sipariş, müşteri, plaka ara...</span>
            </div>
            <span className="hidden sm:inline font-mono-code text-[11px] text-[#78716C]">
              {d.meta}
            </span>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#0F3D2E] hover:bg-[#0B2E22] text-[#FAF9F6] font-medium transition cursor-pointer"
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>WhatsApp Takip Linki</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[450px]">
          {/* Sidebar */}
          <aside className="lg:col-span-3 border-b lg:border-b-0 lg:border-r hairline bg-[#FCFBFA] p-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between px-2.5 mb-2">
                <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A8A29E]">
                  Sektör Menüsü
                </span>
                <Bell className="w-3.5 h-3.5 text-[#A8A29E]" />
              </div>
              <ul className="space-y-0.5 text-[13px]">
                {d.menu.map((item, idx) => (
                  <li
                    key={item}
                    className={`px-2.5 py-1.5 rounded-md flex items-center justify-between ${
                      idx === d.activeIdx
                        ? "bg-[#0F3D2E]/10 text-[#0F3D2E] font-semibold"
                        : "text-[#57534E]"
                    }`}
                  >
                    <span>{item}</span>
                    {idx === d.activeIdx && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C2592B]" />
                    )}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t hairline px-2 space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#57534E]">
                <Factory className="w-3.5 h-3.5 text-[#0F3D2E]" />
                <span>Otomatik Aktif Modüller</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {d.modules.map((m) => (
                  <span
                    key={m}
                    className="text-[11px] px-2 py-0.5 rounded border hairline bg-white text-[#57534E]"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>
          </aside>

          {/* Main Workspace */}
          <div className="lg:col-span-9 p-5 sm:p-6 space-y-6 bg-white">
            {/* Architectural KPI Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 border hairline rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-[#E5E2DC] bg-[#FAF9F6]/70">
              {d.kpis.map((k) => (
                <div key={k.label} className="p-4">
                  <div className="text-[11px] font-medium text-[#78716C]">
                    {k.label}
                  </div>
                  <div
                    className={`text-[22px] font-bold tabular mt-1 tracking-tight ${
                      k.alert ? "text-[#C2592B]" : "text-[#141413]"
                    }`}
                  >
                    {k.value}
                  </div>
                  <div className="text-[11px] text-[#78716C] mt-0.5">
                    {k.sub}
                  </div>
                </div>
              ))}
            </div>

            {/* Operational Board */}
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3.5">
                <div>
                  <h2 className="text-[15px] font-semibold text-[#141413]">
                    {d.boardTitle}
                  </h2>
                  <p className="text-[12px] text-[#78716C]">{d.boardSub}</p>
                </div>
                <div className="flex items-center gap-3 text-[12px]">
                  <span className="inline-flex items-center gap-1 text-[#57534E]">
                    <FileText className="w-3.5 h-3.5" />
                    Logolu PDF Hazır
                  </span>
                  <span className="px-2.5 py-1 rounded-md bg-[#0F3D2E]/10 text-[#0F3D2E] font-semibold">
                    + Yeni İş Emri
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {d.stages.map((st) => (
                  <div
                    key={st.name}
                    className="rounded-xl border hairline bg-[#FAF9F6]/80 p-3 space-y-2.5"
                  >
                    <div className="flex items-center justify-between pb-1.5 border-b hairline">
                      <span className="text-[12px] font-semibold text-[#141413]">
                        {st.name}
                      </span>
                      <span className="text-[11px] font-semibold tabular px-2 py-0.5 rounded bg-white border hairline text-[#57534E]">
                        {st.count}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {st.items.map((it) => (
                        <div
                          key={it.code}
                          className="p-3 rounded-lg bg-white border hairline hover:border-[#0F3D2E]/40 transition space-y-1.5 shadow-[0_2px_8px_-6px_rgba(20,20,19,0.12)]"
                        >
                          <div className="flex items-center justify-between text-[10.5px] font-mono-code text-[#78716C]">
                            <span>{it.code}</span>
                            <span className="text-[#0F3D2E] font-sans font-medium">
                              {it.spec}
                            </span>
                          </div>
                          <div className="text-[12.5px] font-semibold text-[#141413]">
                            {it.title}
                          </div>
                          <div className="text-[11px] text-[#78716C]">
                            {it.meta}
                          </div>
                          <div className="flex items-center justify-between pt-2 border-t border-[#F0EDE6]">
                            <button
                              type="button"
                              onClick={() => setModalOpen(true)}
                              className="text-[11px] font-medium text-[#0F3D2E] hover:underline cursor-pointer"
                            >
                              Takip Linki
                            </button>
                            <span className="text-[12px] font-bold tabular text-[#141413]">
                              {it.price}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* WhatsApp Preview Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#141413]/50 backdrop-blur-[2px] p-4">
          <div className="w-full max-w-md rounded-xl bg-white border hairline p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-[14px] font-semibold text-[#141413]">
                WhatsApp Müşteri Takip Mesajı
              </h4>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-[#78716C] hover:text-[#141413] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 rounded-lg bg-[#FAF9F6] border hairline text-[13px] leading-relaxed text-[#292524] whitespace-pre-line">
              {d.wa}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-3.5 py-2 rounded-md border hairline text-[12px] font-medium text-[#57534E] cursor-pointer"
              >
                Kapat
              </button>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(d.wa);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                  notify("WhatsApp takip mesajı panoya kopyalandı.");
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#0F3D2E] text-[#FAF9F6] text-[12px] font-medium cursor-pointer"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copied ? "Kopyalandı" : "Mesajı Kopyala"}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {notice && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-md bg-[#141413] text-[#FAF9F6] text-[12px] font-medium shadow-lg">
          {notice}
        </div>
      )}
    </div>
  );
}
