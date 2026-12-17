# İşbirik — API Kontratları, İş Akışları ve PWA Stratejisi (v1)

## 1. API Tasarım Prensipleri
- Tüm iç panel işlemleri Next.js Route Handlers (`/api/v1/...`) ve/veya doğrulamalı Server Actions üzerinden çalışır.
- Her girdi `Zod` şeması ile doğrulanır; standart hata formatı döner:
  ```json
  { "error": { "code": "INSUFFICIENT_STOCK", "message": "3mm DKP Sac stoğu yetersiz.", "details": {} } }
  ```
- Her mutasyon `withTenantContext(session)` sarmalayıcısından geçer; RLS aktif edilmeden sorgu çalışmaz.

---

## 2. Çekirdek Endpoint Haritası (v1)

### Auth & Tenant
- `POST /api/v1/auth/register` — Kullanıcı + ilk işletme (tenant) oluşturma
- `POST /api/v1/auth/login` — Oturum açma
- `POST /api/v1/auth/logout` — Oturum kapatma
- `GET /api/v1/tenant/me` — Aktif işletme bilgisi + güncel `WorkspaceBlueprint`
- `POST /api/v1/tenant/members/invite` — Personel / usta davet etme

### AI Sector Engine & Yapılandırma
- `POST /api/v1/onboarding/analyze` — İşletme açıklaması / sektör seçimine göre `WorkspaceBlueprint` önizlemesi üretme
- `POST /api/v1/onboarding/apply` — Kullanıcının onayladığı blueprint’i `TenantConfigVersion` olarak kaydetme
- `PATCH /api/v1/config/blueprint` — Aşama, menü etiketi veya özel alan düzenleme (yeni sürüm üretir)

### İş Modülleri
- `GET / POST /api/v1/customers` · `PATCH / DELETE /api/v1/customers/[id]`
- `GET / POST /api/v1/catalog` · `PATCH /api/v1/catalog/[id]` · `POST /api/v1/catalog/[id]/recipe`
- `POST /api/v1/inventory/movements` — Stok giriş/çıkış/düzeltme (negatif stok kontrollü)
- `GET / POST /api/v1/quotes` · `POST /api/v1/quotes/[id]/convert` (Teklif → İş/Üretim Emri, idempotent)
- `GET / POST /api/v1/work-orders` · `PATCH /api/v1/work-orders/[id]/stage` (Aşama geçişi + stok düşümü tetikleme)
- `GET /api/v1/work-orders/[id]/pdf` — Logolu PDF (Teklif / İş Emri / Servis Formu)
- `POST /api/v1/work-orders/[id]/tracking-link` — Paylaşılabilir müşteri takip linki üretme
- `GET / POST /api/v1/finance/entries` — Tahsilat, ödeme, gider kaydı ve cari bakiye özeti

### Herkese Açık Müşteri Takip Endpoint’leri (Token Korumalı)
- `GET /api/public/track/[token]` — Yalnızca ilgili sipariş/teklifin beyaz listeli özet bilgisi
- `POST /api/public/track/[token]/approve` — Müşterinin teklifi online onaylaması (audit log’a işlenir)

---

## 3. Kritik İş Akışları

### Akış 1: Teklif → Sipariş → Reçeteli Üretim → Stok Düşümü
1. Kullanıcı müşteriye teklif hazırlar, PDF indirir veya WhatsApp takip linki gönderir.
2. Müşteri linkten onaylar (veya işletme manuel onaylar) → `POST /quotes/[id]/convert` çağrılır.
3. İş emri oluşur; eğer sektör **reçeteli üretim** (ör. Soba) ise ürünün `RecipeItem` bileşenleri otomatik `WorkOrderItem` listesine kopyalanır.
4. İş emri belirlenen aşamaya (ör. `Kesimde` veya `Tamamlandı`) geçtiğinde, tek bir veritabanı transaction’ı içinde:
   - Tüm `deductFromStock = true` kalemleri stoktan düşülür,
   - `InventoryMovement` kayıtları yazılır,
   - `workOrder.stockDeducted = true` işaretlenir (tekrar düşüm engellenir).

### Akış 2: WhatsApp Canlı Takip Linki
- İşletme iş emri ekranında **"WhatsApp ile Paylaş"** butonuna basar.
- Sistem `https://isbirik.com/t/<token>` linkini üretir ve hazır Türkçe mesajla `https://wa.me/<telefon>?text=...` paylaşımını veya tek tık kopyalamayı sunar.
- Müşteri linki açtığında giriş yapmadan firmanın logosunu, işinin hangi aşamada olduğunu ve tahmini teslim tarihini görür.

---

## 4. Standart PWA Stratejisi (v1)
- **Manifest (`public/manifest.webmanifest`):** Uygulama adı `İşbirik`, tema rengi `#0F3D2E`, arka plan `#FAF9F6`, `display: standalone`, `brand/isbirik-icon.svg` kaynaklı 192px/512px ikonlar.
- **Service Worker (`public/sw.js`):**
  - Ana ekrana yükleme (Installability) kriterlerini karşılar.
  - Statik kabuk (font, ikon, CSS) önbellekleme yapar.
  - Web Push bildirim altyapısını destekler (*"Yeni teklif onaylandı"*, *"Kritik stok uyarısı"*).
  - **Bilinçli v1 sınırı:** Çevrimdışı stok/finans yazma yapılmaz; bağlantı kesildiğinde kullanıcıya net bir *"Bağlantı bekleniyor"* uyarısı gösterilir.
