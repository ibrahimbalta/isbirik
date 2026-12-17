# İşbirik — Sistem Mimarisi ve Ürün Vizyonu (v1)

## 1. Ürün Vizyonu
**İşbirik**, Türkiye’deki imalat, atölye ve servis KOBİ’leri için geliştirilen, **yapay zekâ destekli ve sektöre göre şekillenen** çok kiracılı (multi-tenant) bir iş takip ve operasyon yönetim SaaS platformudur.

Piyasadaki genel ERP/CRM yazılımlarının aksine İşbirik, her işletmeye aynı karmaşık ekranı sunmaz:
- **Mobilya imalatçısı** girdiğinde ölçü, kesim, bantlama, montaj ve plaka stoğu ekranlarını görür.
- **Soba & metal üreticisi** girdiğinde model reçetesi, sac/döküm stoğu, lazer/kaynak/boya aşamaları ve parti/seri no ekranlarını görür.
- **Oto servis** girdiğinde araç kabul, plaka geçmişi, arıza tespiti ve yedek parça ekranlarını görür.
- **Saha teknik servis** girdiğinde randevu, teknisyen atama ve fotoğraflı servis formu ekranlarını görür.

Tüm bu deneyimler **tek bir güvenli çekirdek ve metadata-driven UI motoru** üzerinden çalışır.

---

## 2. Kapsam Ayrımı (v1 MVP vs. v2/v3)

| Alan | v1 (Çekirdek MVP) | v2 / v3 (Sonraki Fazlar) |
| :--- | :--- | :--- |
| **Kurulum & Sektör** | Hibrit AI + Şablon Kurulum Sihirbazı (`WorkspaceBlueprint` JSON), canlı önizleme & düzenleme | Topluluk/özel sektör şablon marketi |
| **Dinamik Panel** | Sektöre özel menü, KPI kartları, dinamik özel alanlar, Kanban/liste iş akışı | Sürükle-bırak özel rapor/dashboard editörü |
| **Operasyon & İmalat** | CRM, Teklif → Sipariş, Reçeteli & Özel Ölçülü Üretim Emri, Basit Stok Düşümü, Cari/Tahsilat | Çoklu depo, barkod okuyucu, ileri MRP/fire analizi |
| **Müşteri Paylaşımı** | Logolu PDF Teklif/İş Emri + Tek tık WhatsApp **Canlı Takip Linki** (`/t/[token]`) | Tam Website Engine (özel domain, kurumsal site) |
| **Mobil & PWA** | **Standart PWA** (Ana ekrana ekle, tam ekran, mobil uyumlu, Web Push bildirim) | Offline-first senkronizasyon & çakışma çözümü |
| **Yapay Zekâ** | Onboarding sektör analizi & yapılandırma üretimi (Zod doğrulamalı) | Doğal dille veri sorgulama & otomatik rapor asistanı |
| **Yerelleştirme & Ödeme** | Türkçe, TRY (`₺`), `Europe/Istanbul`, merkezi i18n altyapısı, paket/limit altyapısı | Almanca/İngilizce, EUR, GDPR, iyzico/PayTR & Stripe, E-fatura entegrasyonu |

---

## 3. Teknik Stack (Sabitlenmiş Mimari)

- **Framework:** Next.js 15 (App Router, TypeScript strict, Server Components + Route Handlers + Server Actions)
- **Arayüz & Stil:** React 19, Tailwind CSS, shadcn/ui, React Hook Form, Zod
- **Veritabanı & ORM:** PostgreSQL 16 + Prisma ORM + **PostgreSQL Row Level Security (RLS)**
- **Kimlik Doğrulama:** NextAuth / Auth.js (v5) veya güvenli HTTP-only session cookie tabanlı JWT/Database session + Argon2/bcrypt şifreleme
- **Dosya Depolama:** S3 uyumlu depolama (Cloudflare R2 / AWS S3 / yerel geliştirmede MinIO) — imzalı URL (presigned URL) ile güvenli erişim
- **PDF Üretimi:** `@react-pdf/renderer` (sunucu tarafında logolu Teklif, İş Emri ve Servis Formu üretimi)
- **AI Katmanı:** Provider Abstraction (`OpenAI` / `Gemini` / `Anthropic` değiştirilebilir arayüz) + Structured JSON Output + Zod şema doğrulama
- **i18n:** `next-intl` (metinler bileşen içine sabitlenmez; v1 `tr`, v2 `de`/`en` hazır)
- **Test:** Vitest (unit & integration), Playwright (E2E & mobil testler)

---

## 4. Marka ve Tasarım Sistemi

İşbirik, klasik gradyanlı SaaS şablonlarından ayrışan **İsviçre grid disiplini ve sıcak endüstriyel editoryal** bir kimlik kullanır:

- **Ana Zemin (Alabaster):** `#FAF9F6`
- **Ana Metin (Obsidian):** `#141413`
- **İkincil Metin (Stone):** `#57534E`
- **İnce Çizgi (Hairline):** `#E5E2DC`
- **Ana Marka Rengi (Orman Yeşili):** `#0F3D2E`
- **Vurgu & Uyarı Rengi (Bakır / Terracotta):** `#C2592B`
- **Koyu Kontrast Yüzey:** `#181816`
- **Logo Varlıkları:** `brand/isbirik-logo.svg`, `brand/isbirik-logo-dark.svg`, `brand/isbirik-icon.svg`

---

## 5. Proje Klasör Yapısı

```text
işbirik/
├── brand/                      # Vektörel logo ve marka varlıkları
├── docs/                       # Mimari, şema, AI ve test dokümanları
├── prisma/
│   ├── schema.prisma           # Çok kiracılı veritabanı şeması
│   ├── migrations/             # SQL migration + RLS politikaları
│   └── seed.ts                 # Pilot sektör şablonları & demo veri
├── public/
│   ├── manifest.webmanifest    # Standart PWA manifest
│   ├── sw.js                   # Hafif service worker (install + push)
│   └── icons/                  # PWA ikonları
├── src/
│   ├── app/
│   │   ├── (marketing)/        # Anasayfa (landing)
│   │   ├── (auth)/             # Kayıt, giriş, davet kabul
│   │   ├── onboarding/         # AI + Şablon kurulum sihirbazı & önizleme
│   │   ├── app/                # Dinamik kiracı (tenant) yönetim paneli
│   │   ├── t/[token]/          # Müşteri canlı sipariş/teklif takip sayfası
│   │   └── api/                # REST Route Handlers (auth, ai, pdf, webhooks)
│   ├── core/
│   │   ├── auth/               # Session, tenant üyelik doğrulama, RBAC
│   │   ├── db/                 # Prisma client + RLS tenant context wrapper
│   │   ├── ai/                 # LLM provider abstraction & blueprint validator
│   │   ├── sector-engine/      # Sektör şablonları, modül kaydı, blueprint motoru
│   │   └── pdf/                # Logolu PDF şablonları
│   ├── modules/
│   │   ├── customers/          # CRM (Müşteriler & Bayiler/Tedarikçiler)
│   │   ├── catalog/            # Ürünler, hizmetler, reçeteler (BOM)
│   │   ├── inventory/          # Stok hareketleri & kritik stok uyarıları
│   │   ├── quotes/             # Teklifler & onay akışı
│   │   ├── work-orders/        # Dinamik iş/üretim emirleri & aşamalar
│   │   └── finance/            # Cari hareketler, tahsilat & giderler
│   ├── components/
│   │   ├── ui/                 # shadcn/ui temel bileşenler
│   │   └── dynamic/            # Dinamik sidebar, KPI widget, form & kanban motoru
│   └── i18n/                   # Merkezi çeviri dosyaları (tr.json)
└── tests/
    ├── security/               # RLS ve yetki izolasyon testleri
    ├── integration/            # İş kuralları (stok, sipariş, AI şema)
    └── e2e/                    # Playwright kullanıcı & mobil akışları
```

---

## 6. Mimari Kararlar (ADR Özeti)

1. **ADR-001 — Tek Next.js Full-Stack Monolit:** v1 hızını maksimize etmek ve frontend/backend tip paylaşımını (Zod + Prisma) tek noktadan yönetmek için ayrı NestJS yerine Next.js Full-Stack modüler monolit seçildi. İş mantığı `src/modules/` içinde çerçeveden bağımsız servisler olarak tutulur; ileride mobil/harici API ihtiyacı doğarsa ayrıştırma kolaydır.
2. **ADR-002 — Metadata-Driven Çekirdek:** Sektöre özel alanlar `JSONB` sütunlarında saklanır, ancak `WorkspaceBlueprint` içindeki Zod kurallarıyla doğrulanır. Böylece yeni sektör eklemek için veritabanı migration gerekmez.
3. **ADR-003 — Operasyonel Finans Sınırı:** v1 cari/tahsilat/gider takibi yapar; e-fatura ve resmî muhasebe v2+ entegrasyon katmanına bırakılır.
4. **ADR-004 — WhatsApp Linki + Standart PWA:** Website Engine ve offline conflict sync yerine yüksek KOBİ değeri üreten `/t/[token]` canlı takip sayfası ve standart PWA tercih edildi.
