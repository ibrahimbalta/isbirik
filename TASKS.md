# İşbirik — Uygulama Görev Listesi (TASKS.md)

> Kural: Her fazın görevleri ve doğrulama testleri tamamlanmadan sonraki faza geçilmez.

## Phase 0 — Mimari & Tasarım Onayı
- [x] Marka kimliği, renk sistemi ve SVG logo seti (`brand/`)
- [x] Anasayfa editoryal tasarım önizlemesi
- [x] `docs/ARCHITECTURE.md`
- [x] `docs/DATABASE_AND_SECURITY.md`
- [x] `docs/AI_SECTOR_ENGINE.md`
- [x] `docs/API_AND_WORKFLOWS.md`
- [x] `docs/TEST_AND_ROADMAP.md`
- [x] Kullanıcı onayı ile Phase 1 kurulumuna geçiş

## Phase 1 — Proje İskeleti, Veritabanı & Multi-Tenant Güvenlik
- [x] Next.js 15 (App Router, TypeScript strict, Tailwind CSS) kurulumu
- [x] Onaylı İşbirik anasayfasının `src/app/page.tsx` olarak gerçek uygulamaya taşınması
- [x] PostgreSQL + Prisma şeması (`prisma/schema.prisma`) ve RLS politikaları (`prisma/rls/enable_rls.sql`)
- [x] `withTenantContext` PostgreSQL RLS yardımcı katmanı
- [x] Kayıt, giriş, güvenli cookie oturumu, işletme oluşturma ve RBAC katmanı
- [x] Audit log servisi
- [x] **Phase 1 Testleri:** Auth, JWT oturum, RBAC ve `withTenantContext` RLS testleri (`tests/security/phase1-auth-rls.test.ts`)

## Phase 2 — Sector Engine & AI Onboarding
- [x] `WorkspaceBlueprint` Zod şeması ve doğrulama motoru (`src/core/sector-engine/blueprint.schema.ts`)
- [x] 4 pilot sektör şablonu (`mobilya`, `soba`, `oto`, `saha-servis`) (`src/core/sector-engine/templates.ts`)
- [x] LLM Provider Abstraction (env tabanlı, fallback destekli, `AiUsageLog` kayıtlı)
- [x] `/onboarding` hibrit kurulum sihirbazı + canlı önizleme & düzenleme + versiyonlu kayıt
- [x] **Phase 2 Testleri:** Geçersiz AI JSON reddi, fallback ve şablon doğrulama testleri (`tests/integration/phase2-sector-engine.test.ts`)

## Phase 3 — Dinamik Panel & Çekirdek İş Modülleri
- [x] Dinamik Sidebar, KPI Dashboard ve Özel Alan Form/Kanban motoru (`src/components/dynamic/`)
- [x] CRM modülü (`src/modules/customers/`, `/api/v1/customers`)
- [x] Katalog, Ürün Reçetesi (BOM) ve Stok Hareketleri (`src/modules/inventory/`, negatif stok korumalı)
- [x] Teklif oluşturma & idempotent İş/Üretim Emrine dönüştürme (`src/modules/quotes/`)
- [x] Dinamik İş/Üretim Emri (`src/modules/work-orders/`, aşama geçişinde atomik stok düşümü)
- [x] Operasyonel Finans (`src/modules/finance/`, tahsilat, ödeme, gider)
- [x] **Phase 3 Testleri:** Negatif stok, çift sipariş dönüşümü, çift stok düşümü ve özel alan doğrulama testleri (`tests/integration/phase3-business-rules.test.ts`)

## Phase 4 — Müşteri Paylaşımı (PDF + WhatsApp Link) & Standart PWA
- [x] Logolu yazdırılabilir / PDF İş Emri çıktısı (`src/app/app/print/work-order/[id]/page.tsx`)
- [x] `PublicTrackingLink` üretimi ve `/t/[token]` müşteri canlı takip & teklif onay sayfası
- [x] Tek tık WhatsApp paylaşım aksiyonu ve modal entegrasyonu
- [x] Standart PWA (`public/manifest.webmanifest`, `public/sw.js`, `PwaRegister` çevrimdışı uyarısı)
- [x] **Phase 4 Testleri:** Token izolasyonu, süre/aktiflik kontrolü ve WhatsApp telefon normalizasyonu (`tests/integration/phase4-tracking-pwa.test.ts`)

## Phase 5 — Kalite, Güvenlik & Yayın Hazırlığı
- [x] Teklifler UI + WhatsApp Onay Linki + Tek Tık İş Emrine Dönüştürme (`QuotesTab.tsx`)
- [x] Ürün Reçetesi (BOM) & Hızlı Stok Hareketi UI (`InventoryTab.tsx`, `/api/v1/catalog/[id]/recipe`)
- [x] Personel & Rol Yönetimi UI (`TeamTab.tsx`, `/api/v1/tenant/members`)
- [x] Canlı Neon PostgreSQL Multi-Tenant RLS İzolasyon Testi (`tests/security/live-rls-isolation.test.ts`)
- [x] GitHub + Netlify canlı üretim yayını ve uçtan uca doğrulama
