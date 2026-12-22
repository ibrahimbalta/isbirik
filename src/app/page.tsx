import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Car,
  CheckCircle2,
  Download,
  FileText,
  Flame,
  Globe,
  Hammer,
  Layers,
  Link2,
  Lock,
  Printer,
  Server,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wrench,
} from "lucide-react";
import { IsbirikLogo } from "@/components/brand/IsbirikLogo";
import { SectorPreviewShowcase } from "@/components/marketing/SectorPreviewShowcase";
import { PricingAndFaq } from "@/components/marketing/PricingAndFaq";

const FLAGSHIP_SECTORS = [
  {
    icon: Hammer,
    image: "/images/sector-mobilya.jpg",
    imageAlt: "Modern özel ölçü mobilya ve marangoz imalat atölyesi",
    title: "Mobilya & Marangoz Atölyesi",
    desc: "Müşteri ölçüsünden plaka kesimine, bantlamadan adreste montaja kadar her siparişi tek kartta yönetin.",
    fields: "En×Boy×Derinlik · Plaka/Renk Kodu · Montaj Adresi",
    flow: "Ölçü → Kesim → Bantlama → Montaj",
    badge: "Hazır Şablon",
  },
  {
    icon: Flame,
    image: "/images/sector-soba.jpg",
    imageAlt: "Modern soba ve metal imalat atölyesi",
    title: "Soba & Metal İmalatı",
    desc: "Soba model reçetesiyle sac, cam ve döküm stoğunu otomatik düşün; bayi partilerini ve seri numaralarını takip edin.",
    fields: "Model · Yakıt Tipi · Sac Kalınlığı · Seri/Parti No",
    flow: "Lazer/Büküm → Kaynak → Fırın Boya → Sevk",
    badge: "Reçeteli Üretim",
  },
];

const SECONDARY_SECTORS = [
  {
    icon: Car,
    title: "Oto Servis & Mekanik Bakım",
    fields: "Plaka · Marka/Model · Kilometre · Arıza Özeti",
    flow: "Kabul → Arıza Tespit → Parça → Teslim",
    status: "Hazır Şablon",
  },
  {
    icon: Wrench,
    title: "Kombi, Klima & Tesisat",
    fields: "Hizmet Türü · Adres · Teknisyen · Garanti",
    flow: "Talep → Ekip Atandı → İşlemde → Form",
    status: "Hazır Şablon",
  },
  {
    icon: Building2,
    title: "Pimapen & Cam Balkon",
    fields: "Doğrama Ölçüsü · Profil Serisi · Cam Tipi",
    flow: "Keşif → Teklif → İmalat → Montaj",
    status: "AI Uyarlama",
  },
  {
    icon: Printer,
    title: "Matbaa, Tabela & Reklam",
    fields: "Baskı Ebadı · Malzeme · Adet · Grafik Onayı",
    flow: "Tasarım → Baskı → Kesim → Teslimat",
    status: "AI Uyarlama",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141413]">
      {/* Top Announcement Strip */}
      <div className="bg-[#0F3D2E] text-[#FAF9F6] text-[12px] py-2 px-4 text-center">
        <span className="opacity-85">İşbirik v1.0 Yayında — </span>
        <span className="font-medium">
          Mobilya, Soba/Metal, Oto Servis ve Saha Teknik Servis şablonları artık hazır.
        </span>{" "}
        <Link
          href="/onboarding"
          className="underline underline-offset-2 font-semibold hover:opacity-90 ml-1"
        >
          Sihirbazı dene →
        </Link>
      </div>

      {/* Sticky Navigation */}
      <header className="sticky top-0 z-40 bg-[#FAF9F6]/92 backdrop-blur-md border-b hairline">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <Link href="/">
            <IsbirikLogo variant="light" />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium text-[#57534E]">
            <Link href="/demo" className="text-[#0F3D2E] font-semibold hover:underline">
              Canlı Demo
            </Link>
            <a href="#sektorler" className="hover:text-[#141413] transition">
              Sektörler
            </a>
            <a href="#nasil-calisir" className="hover:text-[#141413] transition">
              Nasıl Çalışır?
            </a>
            <a href="#fiyatlandirma" className="hover:text-[#141413] transition">
              Fiyatlandırma
            </a>
            <a href="#sss" className="hover:text-[#141413] transition">
              SSS
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/giris"
              className="hidden sm:inline-block text-[13px] font-medium text-[#57534E] hover:text-[#141413] px-3 py-2"
            >
              Giriş Yap
            </Link>
            <Link
              href="/kayit"
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold bg-[#0F3D2E] hover:bg-[#0B2E22] text-[#FAF9F6] px-4 py-2 rounded-lg transition"
            >
              <span>Ücretsiz Başla</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* EDITORIAL VISUAL HERO */}
      <section className="relative bg-architectural-grid pt-12 pb-16 sm:pt-16 sm:pb-24 border-b hairline">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border hairline text-[12px] font-medium text-[#57534E]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#C2592B]" />
                <span>60+ Sektöre Özel · Bulutta Sonsuza Kadar Ücretsiz</span>
              </div>

              <h1 className="text-[34px] sm:text-[48px] font-bold tracking-[-0.035em] leading-[1.08] text-[#141413]">
                Defteri, Excel&rsquo;i ve WhatsApp karmaşasını bırakın.{" "}
                <span className="font-serif-editorial font-normal italic text-[#0F3D2E] tracking-[-0.01em]">
                  Sektörünüze özel
                </span>{" "}
                paneliniz 30 saniyede hazır.
              </h1>

              <p className="text-[15.5px] leading-[1.65] text-[#57534E]">
                Mobilyacı ölçü ve montaj, oto servis plaka ve bakım, sobacı reçete
                ve sevkiyat görür. Bilgisayar uzmanlığı gerekmez: telefonunuzdan
                10 saniyede iş açın, borç defterinizi ve kasanızı tek ekrandan
                kolayca yönetin.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/kayit"
                  className="inline-flex items-center gap-2 bg-[#0F3D2E] hover:bg-[#0B2E22] text-[#FAF9F6] text-[13.5px] font-semibold px-5 py-3 rounded-lg transition shadow-sm"
                >
                  <span>Ücretsiz Panelini Oluştur</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/demo"
                  className="inline-flex items-center gap-2 bg-white hover:bg-[#F3F1EC] text-[#141413] border hairline text-[13.5px] font-semibold px-5 py-3 rounded-lg transition"
                >
                  <Sparkles className="w-4 h-4 text-[#C2592B]" />
                  <span>Canlı Demoyu Dene (Üyesiz)</span>
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-[#78716C] pt-1">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0F3D2E]" />
                  Bulutta sonsuza kadar ücretsiz
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-[#0F3D2E]" />
                  Telefondan çok kolay kullanım
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0F3D2E]" />
                  60+ hazır Türk KOBİ sektörü
                </span>
              </div>
            </div>

            {/* Right Editorial Hero Photograph + Floating Live Status Overlay */}
            <div className="lg:col-span-6">
              <div className="relative rounded-2xl overflow-hidden border hairline bg-[#141514] shadow-[0_28px_70px_-30px_rgba(20,20,19,0.35)]">
                <div className="relative aspect-[16/11] w-full">
                  <Image
                    src="/images/hero-workshop.jpg"
                    alt="Atölyede tablet üzerinden üretim ve sipariş takibi yapan işletme sahibi"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141514]/75 via-[#141514]/15 to-transparent" />
                </div>

                {/* Tactile Floating Telemetry Overlay */}
                <div className="absolute bottom-4 left-4 right-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div className="rounded-xl bg-[#FAF9F6]/95 backdrop-blur-md border hairline px-4 py-3 shadow-lg max-w-xs">
                    <div className="flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#C2592B]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#0F3D2E]" />
                      <span>Atölye & Saha Senkron</span>
                    </div>
                    <div className="text-[13px] font-semibold text-[#141413] mt-0.5">
                      Ölçüden kesime, reçeteden teslimata tek ekran
                    </div>
                  </div>

                  <div className="hidden sm:flex items-center gap-2 rounded-xl bg-[#141514]/85 backdrop-blur-md border border-white/15 px-3.5 py-2.5 text-[#FAF9F6]">
                    <div className="text-right">
                      <div className="text-[10px] text-[#A8A29E] uppercase tracking-wider">
                        Kurulum
                      </div>
                      <div className="text-[14px] font-bold tabular">30 sn</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Sector Switcher & Desktop Preview */}
          <SectorPreviewShowcase />
        </div>
      </section>

      {/* METRICS & PROOF STRIP */}
      <section className="bg-white border-b hairline">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 divide-x divide-[#E5E2DC]">
          <div className="py-7 pr-6">
            <div className="text-[28px] font-bold tabular text-[#0F3D2E]">
              60+
            </div>
            <div className="text-[12.5px] text-[#57534E] mt-1">
              Hazır Türk KOBİ sektör şablonu + yapay zekâ uyarlama
            </div>
          </div>
          <div className="py-7 px-6">
            <div className="text-[28px] font-bold tabular text-[#141413]">
              10 sn
            </div>
            <div className="text-[12.5px] text-[#57534E] mt-1">
              Telefondan yeni iş emri ve müşteri kaydı açma süresi
            </div>
          </div>
          <div className="py-7 px-6">
            <div className="text-[28px] font-bold tabular text-[#141413]">
              Tek Tık
            </div>
            <div className="text-[12.5px] text-[#57534E] mt-1">
              WhatsApp canlı sipariş takip linki ve logolu PDF teklif
            </div>
          </div>
          <div className="py-7 pl-6">
            <div className="text-[28px] font-bold tabular text-[#C2592B]">
              0 ₺
            </div>
            <div className="text-[12.5px] text-[#57534E] mt-1">
              Bulutta sonsuza kadar ücretsiz kullanım — kart gerekmez
            </div>
          </div>
        </div>
      </section>

      {/* BEFORE VS AFTER: NEDEN İŞBİRİK? */}
      <section className="py-16 sm:py-20 bg-[#FAF9F6] border-b hairline">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C2592B]">
              Neden İşbirik?
            </div>
            <h2 className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.03em] leading-[1.12] text-[#141413]">
              İşletmenizdeki dağınıklığı 1 günde düzene sokun.
            </h2>
            <p className="text-[14.5px] text-[#57534E]">
              Karmaşık muhasebe programlarını öğrenmeye uğraşmayın. İşbirik,
              atölyedeki ustanın da işletme sahibinin de telefonda 1 dakikada
              kavrayacağı kadar sade tasarlandı.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-2xl border hairline bg-white p-6 sm:p-7 space-y-4">
              <div className="inline-flex items-center gap-2 text-[12px] font-semibold text-[#C2592B] bg-[#C2592B]/10 px-3 py-1 rounded-full">
                Eski Düzen (Defter, WhatsApp &amp; Dağınık Excel)
              </div>
              <ul className="space-y-3 text-[13.5px] text-[#57534E]">
                {[
                  "Ölçüler, müşteri notları ve fiyatlar farklı defter ve WhatsApp sohbetlerinde kaybolur.",
                  "Müşteri günde 3 kez arayıp 'Benim işim ne durumda?' diye sorar.",
                  "Kimin ne kadar borcu kaldığı ve yaklaşan çek/senet vadeleri gözden kaçar.",
                  "Teklif hazırlamak için bilgisayarda Word/Excel ile yarım saat uğraşılır.",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="text-[#C2592B] font-bold mt-0.5">✕</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border-2 border-[#0F3D2E] bg-[#0F3D2E] text-[#FAF9F6] p-6 sm:p-7 space-y-4 shadow-[0_18px_44px_-24px_rgba(15,61,46,0.5)]">
              <div className="inline-flex items-center gap-2 text-[12px] font-semibold text-[#86EFAC] bg-white/10 px-3 py-1 rounded-full">
                İşbirik Düzeni (Tek Ekran, Mobil &amp; Ücretsiz)
              </div>
              <ul className="space-y-3 text-[13.5px] text-[#F2F6F4]">
                {[
                  "Her iş, fotoğrafı, ölçüsü, plakası ve tutarıyla tek kartta — cebinizde.",
                  "Aşama değişince müşteriye tek tıkla WhatsApp canlı takip linki gider.",
                  "Sabah paneli açınca 'Bugün Ne Var?' kutusu teslimleri, gecikenleri ve alacakları gösterir.",
                  "Kendi logonuz ve IBAN’ınızla 15 saniyede profesyonel A4 PDF teklif çıkarın.",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#86EFAC] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* SECTORS VISUAL SHOWCASE (2 FLAGSHIP PHOTO CARDS + 4 COMPACT BENTO CARDS) */}
      <section id="sektorler" className="py-20 sm:py-24 border-b hairline">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C2592B]">
                Sektörel Kapsama
              </div>
              <h2 className="text-[30px] sm:text-[38px] font-semibold tracking-[-0.03em] leading-[1.1]">
                Her sektör kendi terimleri ve aşamalarıyla açılır.
              </h2>
            </div>
            <Link
              href="/onboarding"
              className="text-[13px] font-semibold text-[#0F3D2E] hover:underline inline-flex items-center gap-1"
            >
              <span>Kendi sektörünü test et</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* 2 Flagship Visual Photo Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {FLAGSHIP_SECTORS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="group rounded-2xl border hairline bg-white overflow-hidden shadow-[0_12px_36px_-22px_rgba(20,20,19,0.18)] flex flex-col"
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#141514]">
                    <Image
                      src={item.image}
                      alt={item.imageAlt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover group-hover:scale-[1.03] transition duration-500"
                    />
                    <div className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF9F6]/95 backdrop-blur-sm text-[11px] font-semibold text-[#0F3D2E] shadow-xs">
                      <Icon className="w-3.5 h-3.5" />
                      <span>{item.badge}</span>
                    </div>
                  </div>
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h3 className="text-[19px] font-semibold text-[#141413]">
                        {item.title}
                      </h3>
                      <p className="text-[13.5px] text-[#57534E] leading-relaxed">
                        {item.desc}
                      </p>
                      <div className="text-[12.5px] text-[#57534E] pt-1">
                        <span className="font-semibold text-[#141413]">
                          Özel Alanlar:{" "}
                        </span>
                        {item.fields}
                      </div>
                    </div>
                    <div className="pt-3 border-t hairline text-[12px] font-mono-code text-[#0F3D2E]">
                      {item.flow}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 4 Secondary Sector Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {SECONDARY_SECTORS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border hairline bg-white p-5 flex flex-col justify-between space-y-4 hover:border-[#0F3D2E]/40 transition"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-9 h-9 rounded-lg bg-[#FAF9F6] border hairline flex items-center justify-center text-[#0F3D2E]">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span
                        className={`text-[10.5px] font-medium px-2 py-0.5 rounded-full ${
                          item.status === "Hazır Şablon"
                            ? "bg-[#0F3D2E]/10 text-[#0F3D2E]"
                            : "bg-[#C2592B]/10 text-[#C2592B]"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <h3 className="text-[15px] font-semibold text-[#141413]">
                      {item.title}
                    </h3>
                    <div className="text-[12px] text-[#57534E] leading-relaxed">
                      {item.fields}
                    </div>
                  </div>
                  <div className="pt-2.5 border-t hairline text-[11px] font-mono-code text-[#0F3D2E]">
                    {item.flow}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3-STEP WORKFLOW */}
      <section id="nasil-calisir" className="py-20 bg-white border-b hairline">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12 space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C2592B]">
              Nasıl Çalışır?
            </div>
            <h2 className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.03em]">
              Excel ve WhatsApp karmaşasından 3 adımda çık.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-[#FAF9F6] border hairline space-y-3">
              <div className="text-[12px] font-mono-code font-semibold text-[#C2592B]">
                ADIM 01
              </div>
              <h3 className="text-[17px] font-semibold">
                İşletmeni Seç veya 2 Cümleyle Anlat
              </h3>
              <p className="text-[13.5px] text-[#57534E] leading-relaxed">
                Hazır sektör şablonlarından birini seç ya da ne ürettiğini yaz.
                Yapay zekâ iş akışını, terminolojiyi ve form alanlarını
                doğrulanmış JSON şemasıyla anında hazırlar.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-[#FAF9F6] border hairline space-y-3">
              <div className="text-[12px] font-mono-code font-semibold text-[#C2592B]">
                ADIM 02
              </div>
              <h3 className="text-[17px] font-semibold">
                Önizle, Düzenle ve Onayla
              </h3>
              <p className="text-[13.5px] text-[#57534E] leading-relaxed">
                Üretim aşamalarının adını değiştir, yeni özel alan ekle, stok
                düşüm adımını belirle. Onayladığın anda panelin yayına girer.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-[#FAF9F6] border hairline space-y-3">
              <div className="text-[12px] font-mono-code font-semibold text-[#C2592B]">
                ADIM 03
              </div>
              <h3 className="text-[17px] font-semibold">
                Üretimden Tahsilata Tek Ekrandan Yönet
              </h3>
              <p className="text-[13.5px] text-[#57534E] leading-relaxed">
                Teklifi tek tıkla iş emrine çevir, stoklar otomatik düşsün.
                Logolu PDF indir ve müşteriye WhatsApp canlı takip linki gönder.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* DARK ARCHITECTURAL COMPARISON BAND */}
      <section className="bg-[#141514] text-[#FAF9F6] py-20 sm:py-24">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-12">
          <div className="max-w-2xl space-y-3">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E69A73]">
              Neden İşbirik?
            </div>
            <h2 className="text-[28px] sm:text-[38px] font-semibold tracking-[-0.03em] leading-[1.1]">
              Klasik ERP’lerin ağırlığı yok, genel görev uygulamalarının
              eksikliği yok.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 space-y-3">
              <Layers className="w-5 h-5 text-[#E69A73]" />
              <h3 className="text-[16px] font-semibold">
                Reçeteli & Özel Ölçülü İmalat
              </h3>
              <p className="text-[13.5px] text-[#A8A29E] leading-relaxed">
                Soba imalatında model reçetesinden otomatik sac/cam düşümü;
                mobilyada siparişe özel ölçü ve malzeme listesi.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 space-y-3">
              <FileText className="w-5 h-5 text-[#E69A73]" />
              <h3 className="text-[16px] font-semibold">
                Logolu PDF & Müşteri Onayı
              </h3>
              <p className="text-[13.5px] text-[#A8A29E] leading-relaxed">
                Her iş emri ve teklif kendi firma başlığınla temiz A4 PDF’e
                dönüşür; müşterin tek linkten teklifi onaylar.
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 space-y-3">
              <Lock className="w-5 h-5 text-[#E69A73]" />
              <h3 className="text-[16px] font-semibold">
                Kurumsal Güvenlik (RLS + RBAC)
              </h3>
              <p className="text-[13.5px] text-[#A8A29E] leading-relaxed">
                Atölye ustası yalnızca kendi işini günceller; kasa ve cari
                yalnızca yönetici yetkisindedir. Tüm işlemler denetim kaydına
                yazılır.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* WHATSAPP TRACKING LINK + PWA FEATURE SPLIT */}
      <section id="saha" className="py-20 sm:py-24 border-b hairline bg-white">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C2592B]">
              Müşteri & Saha Deneyimi
            </div>
            <h2 className="text-[30px] sm:text-[36px] font-semibold tracking-[-0.03em] leading-[1.12]">
              “Siparişim ne durumda?” telefonlarını bitiren canlı takip linki.
            </h2>
            <p className="text-[14.5px] leading-relaxed text-[#57534E]">
              İş emri kartından tek tıkla oluşturulan linki WhatsApp’tan gönder.
              Müşterin uygulama indirmeden işinin hangi aşamada olduğunu ve
              tahmini teslim tarihini kendi telefonundan görsün.
            </p>

            <div className="space-y-4 pt-2">
              <div className="flex gap-3.5 items-start">
                <div className="w-9 h-9 rounded-lg bg-[#FAF9F6] border hairline text-[#0F3D2E] flex items-center justify-center shrink-0">
                  <Link2 className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[14px] font-semibold">
                    Kriptografik Korumalı Tekil Link (`/t/token`)
                  </div>
                  <p className="text-[13px] text-[#57534E] mt-0.5">
                    Yalnızca o siparişe ait özet bilgileri gösterir; diğer
                    müşterilere veya iç maliyetlere erişim kesinlikle kapalıdır.
                  </p>
                </div>
              </div>

              <div className="flex gap-3.5 items-start">
                <div className="w-9 h-9 rounded-lg bg-[#FAF9F6] border hairline text-[#0F3D2E] flex items-center justify-center shrink-0">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[14px] font-semibold">
                    Standart PWA — Telefona Uygulama Gibi Kurulur
                  </div>
                  <p className="text-[13px] text-[#57534E] mt-0.5">
                    Sahadaki montaj ekibi ve atölye ustaları telefonun ana
                    ekranından tam ekran açar, anlık bildirim alır.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            <div className="w-full max-w-[350px] rounded-[30px] border-[6px] border-[#141514] bg-white shadow-[0_24px_60px_-24px_rgba(20,20,19,0.28)] overflow-hidden">
              <div className="bg-[#0F3D2E] text-[#FAF9F6] px-5 py-4">
                <div className="flex items-center justify-between text-[11px] opacity-80 font-mono-code">
                  <span>isbirik.com/t/aks-4082</span>
                  <span>CANLI</span>
                </div>
                <div className="text-[16px] font-semibold mt-2">
                  Aksoy Mobilya Atölyesi
                </div>
                <div className="text-[12px] opacity-85 mt-0.5">
                  Sipariş #4082 · L Tipi Mutfak Dolabı
                </div>
              </div>
              <div className="p-5 space-y-4">
                <div className="flex items-center justify-between text-[12px] pb-3 border-b hairline">
                  <span className="text-[#78716C]">Tahmini Montaj</span>
                  <span className="font-semibold text-[#141413] tabular">
                    24 Aralık, 14:00
                  </span>
                </div>
                <div className="space-y-3 text-[12.5px]">
                  <div className="flex items-center gap-3">
                    <span className="w-5 h-5 rounded-full bg-[#0F3D2E] text-white flex items-center justify-center text-[10px]">
                      ✓
                    </span>
                    <span className="text-[#57534E] line-through">
                      Ölçü & Teklif Onaylandı
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="w-5 h-5 rounded-full bg-[#C2592B] text-white flex items-center justify-center text-[10px] font-bold">
                      2
                    </span>
                    <div>
                      <div className="font-semibold text-[#141413]">
                        Kesim & Bantlama Aşamasında
                      </div>
                      <div className="text-[11px] text-[#78716C]">
                        Güncellendi: Bugün 10:15
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 opacity-45">
                    <span className="w-5 h-5 rounded-full border border-[#A8A29E] flex items-center justify-center text-[10px]">
                      3
                    </span>
                    <span>Adreste Montaj</span>
                  </div>
                  <div className="flex items-center gap-3 opacity-45">
                    <span className="w-5 h-5 rounded-full border border-[#A8A29E] flex items-center justify-center text-[10px]">
                      4
                    </span>
                    <span>Teslim & Garanti</span>
                  </div>
                </div>
                <div className="pt-3 border-t hairline flex items-center justify-between text-[12.5px]">
                  <span className="text-[#78716C]">Toplam Tutar</span>
                  <span className="font-bold tabular text-[#141413]">
                    ₺86.000
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VERİ MÜLKİYETİ & KENDİ SUNUCUNA KURULUM */}
      <section className="py-16 sm:py-20 bg-white border-b hairline">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl space-y-2.5">
              <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#C2592B]">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Veri Güvenliği &amp; Ömür Boyu Sahiplik</span>
              </div>
              <h2 className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.03em] leading-[1.12] text-[#141413]">
                Verileriniz her an sizin. İster bulutta, ister kendi sunucunuzda.
              </h2>
              <p className="text-[14.5px] text-[#57534E] leading-relaxed">
                &ldquo;İleride sistem kapanırsa kayıtlarım ne olur?&rdquo; endişesini ortadan
                kaldırıyoruz. İşbirik&rsquo;te veriniz hiçbir zaman kilitli kalmaz; dilediğiniz gün
                yedekleyebilir ya da sistemi kendi alan adınız ve sunucunuz üzerinde
                çalıştırabilirsiniz.
              </p>
            </div>
            <Link
              href="#fiyatlandirma"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border hairline bg-[#FAF9F6] hover:bg-[#F2EFE9] text-[13px] font-semibold text-[#141413] transition self-start"
            >
              <span>Kurumsal Kurulumu İncele</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-2xl border hairline bg-[#FAF9F6] p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#0F3D2E]/10 text-[#0F3D2E] flex items-center justify-center">
                <Download className="w-5 h-5" />
              </div>
              <h3 className="text-[16px] font-semibold text-[#141413]">
                Tek Tıkla Excel &amp; Tam Yedek
              </h3>
              <p className="text-[13.5px] text-[#57534E] leading-relaxed">
                İstediğiniz gün tüm müşteri listenizi, borç defterinizi, iş emirlerinizi ve kasa
                hareketlerinizi tek tuşla Excel veya yedek dosyası olarak bilgisayarınıza indirin.
              </p>
            </div>

            <div className="rounded-2xl border hairline bg-[#FAF9F6] p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#C2592B]/12 text-[#C2592B] flex items-center justify-center">
                <Globe className="w-5 h-5" />
              </div>
              <h3 className="text-[16px] font-semibold text-[#141413]">
                Kendi Kurumsal Alan Adınız
              </h3>
              <p className="text-[13.5px] text-[#57534E] leading-relaxed">
                Ekibiniz ve müşterileriniz{" "}
                <span className="font-semibold text-[#141413]">panel.firmaniz.com</span> adresinden
                giriş yapsın. Teklif PDF&rsquo;leri ve WhatsApp takip sayfaları tamamen sizin
                markanızla açılsın.
              </p>
            </div>

            <div className="rounded-2xl border hairline bg-[#FAF9F6] p-6 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#0F3D2E] text-[#FAF9F6] flex items-center justify-center">
                <Server className="w-5 h-5" />
              </div>
              <h3 className="text-[16px] font-semibold text-[#141413]">
                Kendi Sunucunuza Özel Kurulum
              </h3>
              <p className="text-[13.5px] text-[#57534E] leading-relaxed">
                &ldquo;Verilerim tamamen kendi sunucumda dursun&rdquo; diyen işletmeler için
                sisteminizi kendi sunucunuza ve alan adınıza anahtar teslim kuruyoruz; ömür boyu
                tam kontrol sizde kalır.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING & FAQ */}
      <PricingAndFaq />

      {/* FINAL PRE-FOOTER CTA */}
      <section className="py-16 sm:py-20 bg-[#FAF9F6]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="rounded-2xl bg-[#0F3D2E] text-[#FAF9F6] p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-xl space-y-2.5">
              <h2 className="text-[26px] sm:text-[34px] font-semibold tracking-[-0.03em] leading-[1.12]">
                İşletmene özel yönetim panelini bugün 30 saniyede kur.
              </h2>
              <p className="text-[14px] text-[#D7E4DE]">
                İşbirik Bulut tüm sektörler için sonsuza kadar ücretsizdir.
                İstersen kendi domain ve hostingine firmana özel kuralım.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/kayit"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#FAF9F6] text-[#0F3D2E] hover:bg-white text-[13.5px] font-semibold transition"
              >
                <span>Ücretsiz Hesap Oluştur</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/demo"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-white/25 text-[#FAF9F6] hover:bg-white/10 text-[13.5px] font-medium transition"
              >
                <span>Canlı Demoyu İncele</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* PROFESSIONAL 4-COLUMN FOOTER */}
      <footer className="border-t hairline bg-white py-12">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-2 md:grid-cols-4 gap-8 text-[13px]">
          <div className="col-span-2 md:col-span-1 space-y-3">
            <IsbirikLogo variant="light" />
            <p className="text-[12.5px] text-[#78716C] leading-relaxed">
              Türkiye’deki imalat, atölye ve servis KOBİ’leri için sektörüne
              göre şekillenen iş takip platformu.
            </p>
          </div>
          <div className="space-y-2.5">
            <div className="font-semibold text-[#141413]">Ürün</div>
            <ul className="space-y-1.5 text-[#57534E]">
              <li>
                <a href="#onizleme" className="hover:text-[#141413]">
                  Canlı Panel Önizleme
                </a>
              </li>
              <li>
                <Link href="/onboarding" className="hover:text-[#141413]">
                  AI Kurulum Sihirbazı
                </Link>
              </li>
              <li>
                <a href="#fiyatlandirma" className="hover:text-[#141413]">
                  Fiyatlandırma
                </a>
              </li>
              <li>
                <a href="#sss" className="hover:text-[#141413]">
                  Sıkça Sorulan Sorular
                </a>
              </li>
            </ul>
          </div>
          <div className="space-y-2.5">
            <div className="font-semibold text-[#141413]">Sektörler</div>
            <ul className="space-y-1.5 text-[#57534E]">
              <li>
                <a href="#sektorler" className="hover:text-[#141413]">
                  Mobilya & Marangoz
                </a>
              </li>
              <li>
                <a href="#sektorler" className="hover:text-[#141413]">
                  Soba & Metal İmalat
                </a>
              </li>
              <li>
                <a href="#sektorler" className="hover:text-[#141413]">
                  Oto Servis
                </a>
              </li>
              <li>
                <a href="#sektorler" className="hover:text-[#141413]">
                  Saha Teknik Servis
                </a>
              </li>
            </ul>
          </div>
          <div className="space-y-2.5">
            <div className="font-semibold text-[#141413]">Hesap &amp; Yasal</div>
            <ul className="space-y-1.5 text-[#57534E]">
              <li>
                <Link href="/kayit" className="hover:text-[#141413]">
                  Ücretsiz Kayıt
                </Link>
              </li>
              <li>
                <Link href="/giris" className="hover:text-[#141413]">
                  Panel Girişi
                </Link>
              </li>
              <li>
                <Link href="/kvkk" className="hover:text-[#141413]">
                  KVKK Aydınlatma Metni
                </Link>
              </li>
              <li>
                <Link href="/gizlilik" className="hover:text-[#141413]">
                  Gizlilik Politikası
                </Link>
              </li>
              <li>
                <Link href="/kullanim-kosullari" className="hover:text-[#141413]">
                  Kullanım Koşulları
                </Link>
              </li>
              <li className="text-[#78716C]">destek@isbirik.com</li>
            </ul>
          </div>
        </div>
        <div className="max-w-6xl mx-auto px-5 sm:px-8 mt-10 pt-6 border-t hairline flex flex-col sm:flex-row items-center justify-between gap-2 text-[12px] text-[#78716C]">
          <div>© {new Date().getFullYear()} İşbirik. Tüm hakları saklıdır.</div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/kvkk" className="hover:text-[#141413]">
              KVKK
            </Link>
            <Link href="/gizlilik" className="hover:text-[#141413]">
              Gizlilik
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
