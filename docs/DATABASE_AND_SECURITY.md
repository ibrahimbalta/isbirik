# İşbirik — Veritabanı Şeması ve Multi-Tenant Güvenlik Mimarisi

## 1. Multi-Tenant İzolasyon Stratejisi

İşbirik’te her işletme ayrı bir **Tenant** olarak modellenir. İzolasyon **iki katmanlı (Defense in Depth)** sağlanır:

1. **Uygulama Katmanı (Sunucu Tarafı Doğrulama):**
   - `tenant_id` **asla** istemciden gelen güvenilmeyen header/body/query parametrelerinden alınmaz.
   - Her istekte oturum açmış `user_id` doğrulanır ve `Membership` tablosundan kullanıcının aktif `tenant_id` ve `role` bilgisi çekilir.
2. **Veritabanı Katmanı (PostgreSQL Row Level Security — RLS):**
   - Tenant’a ait tüm tablolarda `tenant_id UUID NOT NULL` sütunu bulunur ve `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` + `FORCE ROW LEVEL SECURITY` aktif edilir.
   - Her veritabanı işlemi Prisma `$transaction` içinde şu bağlamla çalışır:
     ```sql
     SELECT set_config('app.current_tenant_id', $1, true);
     ```
   - RLS politikası:
     ```sql
     CREATE POLICY tenant_isolation_policy ON "Customer"
       USING (tenant_id = current_setting('app.current_tenant_id', true)::uuid)
       WITH CHECK (tenant_id = current_setting('app.current_tenant_id', true)::uuid);
     ```
   - `current_tenant_id` ayarlanmamışsa sorgu **0 satır** döner; yanlışlıkla `where: { tenantId }` unutulsa bile başka işletmenin verisi sızmaz.

---

## 2. Varlık-İlişki Diyagramı (ER Diagram)

```mermaid
erDiagram
    User ||--o{ Membership : has
    Tenant ||--o{ Membership : includes
    Tenant ||--o{ TenantConfigVersion : versions
    Tenant ||--o{ Customer : owns
    Tenant ||--o{ CatalogItem : owns
    Tenant ||--o{ InventoryMovement : tracks
    Tenant ||--o{ Quote : issues
    Tenant ||--o{ WorkOrder : manages
    Tenant ||--o{ FinancialEntry : records
    Tenant ||--o{ AuditLog : audits
    Tenant ||--o{ AiUsageLog : meters

    Customer ||--o{ Quote : receives
    Customer ||--o{ WorkOrder : owns
    Customer ||--o{ FinancialEntry : linked_to

    CatalogItem ||--o{ RecipeItem : parent_bom
    CatalogItem ||--o{ RecipeItem : component_bom
    CatalogItem ||--o{ InventoryMovement : affects

    Quote ||--o{ QuoteLine : contains
    Quote ||--o| WorkOrder : converts_to

    WorkOrder ||--o{ WorkOrderItem : consumes
    WorkOrder ||--o{ WorkOrderEvent : logs
    WorkOrder ||--o{ Attachment : has
    WorkOrder ||--o| PublicTrackingLink : exposes
```

---

## 3. Çekirdek Tablo Tasarımı

### A. Kimlik, Kiracı ve Yapılandırma
- **`User`**: `id`, `email` (unique), `passwordHash`, `fullName`, `phone`, `locale` (`tr`), `createdAt`
- **`Tenant`**: `id`, `name`, `slug` (unique), `logoUrl`, `phone`, `address`, `currency` (`TRY`), `timezone` (`Europe/Istanbul`), `activeConfigVersionId`, `planCode`, `status`
- **`Membership`**: `id`, `userId`, `tenantId`, `role` (`OWNER`, `MANAGER`, `STAFF`, `TECHNICIAN`), `permissionsJson`
- **`TenantConfigVersion`**: `id`, `tenantId`, `version` (int), `sectorKey`, `blueprintJson` (JSONB), `source` (`AI_GENERATED`, `TEMPLATE`, `MANUAL_EDIT`), `createdById`, `createdAt`

### B. CRM ve Katalog / Reçete
- **`Customer`**: `id`, `tenantId`, `type` (`INDIVIDUAL`, `COMPANY`, `DEALER`, `SUPPLIER`), `name`, `phone`, `email`, `address`, `taxInfo`, `customData` (JSONB — örn. plaka/araç listesi veya bayi bölgesi)
- **`CatalogItem`**: `id`, `tenantId`, `sku`, `name`, `kind` (`PRODUCT`, `RAW_MATERIAL`, `PART`, `SERVICE`), `unit` (`adet`, `m2`, `plaka`, `kg`), `unitPrice`, `costPrice`, `stockQty` (Decimal, `>= 0` kısıtı), `minStockQty`, `customData` (JSONB)
- **`RecipeItem` (BOM)**: `id`, `tenantId`, `parentItemId`, `componentItemId`, `quantity` (Decimal) — *örn. 1 adet Kuzine Pro 90 = 2 tabaka 3mm sac + 1 cam + 4 kulp*

### C. Teklif, İş/Üretim Emri ve Stok
- **`Quote`**: `id`, `tenantId`, `customerId`, `quoteNo`, `status` (`DRAFT`, `SENT`, `APPROVED`, `REJECTED`), `subtotal`, `discount`, `total`, `validUntil`, `notes`, `customData` (JSONB)
- **`QuoteLine`**: `id`, `tenantId`, `quoteId`, `catalogItemId?`, `description`, `quantity`, `unitPrice`, `total`
- **`WorkOrder`**: `id`, `tenantId`, `orderNo`, `customerId`, `quoteId?` (unique — aynı teklifin iki kez siparişe dönmesini engeller), `title`, `stageKey` (blueprint’teki dinamik aşama), `priority`, `assignedUserId?`, `dueDate`, `totalAmount`, `customData` (JSONB — sektöre özel ölçüler, seri no, plaka vb.), `stockDeducted` (boolean), `createdAt`
- **`WorkOrderItem`**: `id`, `tenantId`, `workOrderId`, `catalogItemId?`, `name`, `quantity`, `unitCost`, `deductFromStock` (boolean)
- **`InventoryMovement`**: `id`, `tenantId`, `catalogItemId`, `type` (`IN`, `OUT`, `ADJUSTMENT`, `PRODUCTION_CONSUME`), `quantity`, `referenceType`, `referenceId`, `createdById`, `createdAt`
- **`PublicTrackingLink`**: `id`, `tenantId`, `token` (kriptografik rastgele 32-byte), `entityType` (`QUOTE`, `WORK_ORDER`), `entityId`, `expiresAt?`, `isActive`

### D. Operasyonel Finans ve Denetim
- **`FinancialEntry`**: `id`, `tenantId`, `customerId?`, `workOrderId?`, `type` (`COLLECTION`, `PAYMENT`, `EXPENSE`), `method` (`CASH`, `BANK`, `CARD`), `amount` (Decimal > 0), `description`, `entryDate`, `createdById`
- **`Attachment`**: `id`, `tenantId`, `entityType`, `entityId`, `storageKey`, `fileName`, `mimeType`, `sizeBytes`
- **`AuditLog`**: `id`, `tenantId`, `actorUserId`, `action`, `entityType`, `entityId`, `beforeJson`, `afterJson`, `ipAddress`, `createdAt`
- **`AiUsageLog`**: `id`, `tenantId`, `provider`, `model`, `promptTokens`, `completionTokens`, `estimatedCostUsd`, `purpose`, `createdAt`

---

## 4. Zorunlu Güvenlik Kuralları

- **Oturum:** `HttpOnly`, `Secure`, `SameSite=Lax` cookie; CSRF koruması; giriş ve AI endpoint’lerinde rate limiting.
- **RBAC (Rol Bazlı Yetki):** Örneğin `TECHNICIAN` yalnızca atandığı iş emirlerini günceller; finansal silme veya tahsilat onayı yalnızca `OWNER`/`MANAGER` yetkisindedir.
- **Public Tracking Link Güvenliği (`/t/[token]`):** Bu sayfa **sadece** o token’a bağlı tek kaydın beyaz listeye alınmış özet alanlarını (işletme adı, sipariş adı, aşama geçmişi, tahmini teslim, teklif onay butonu) gösterir; başka kayıt veya müşteri listesi kesinlikle sorgulanamaz.
- **Negatif Stok ve Çift İşlem Koruması:** Stok düşümü atomik `UPDATE ... WHERE stock_qty >= $qty` kontrolü ve idempotency (`stockDeducted = true`, `quoteId` unique) ile korunur.
- **Dosya Erişimi:** Yüklenen fotoğraflar/PDF’ler herkese açık bucket’ta tutulmaz; tenant doğrulaması sonrası kısa süreli imzalı URL ile sunulur.
- **Gizli Anahtarlar:** Tüm API anahtarları yalnızca `.env` / ortam değişkenlerinden okunur; kaynak koduna yazılmaz.
