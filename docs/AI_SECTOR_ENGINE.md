# İşbirik — AI Sector Engine ve Workspace Blueprint Spesifikasyonu

## 1. Temel İlke
Yapay zekâ **hiçbir zaman** ham kod, SQL veya rastgele UI bileşeni üretmez.
AI Sector Engine yalnızca sistemin tanıdığı yapı taşlarından oluşan, **Zod ile sıkı biçimde doğrulanan** bir `WorkspaceBlueprint` JSON belgesi üretir.

---

## 2. Hibrit Onboarding Akışı (30 Saniyede Sektöre Özel Panel)

1. **İşletme Bilgisi & Seçim:** Kullanıcı işletme adını girer; isterse hazır bir sektör kartına tıklar (*Mobilya İmalatı, Soba & Metal Üretim, Oto Servis, Saha Teknik Servis*) veya kendi işini 1–2 cümleyle yazar.
2. **AI Analiz & Eşleştirme:**
   - LLM provider abstraction üzerinden işletmenin iş modeli analiz edilir.
   - En yakın temel sektör arketipi seçilir, sektöre özgü terminoloji (menü adları), üretim/iş aşamaları, özel form alanları, KPI widget’ları ve stok/reçete davranışı üretilir.
3. **Zod Doğrulama & Güvenlik Filtresi:**
   - Desteklenmeyen modül anahtarları reddedilir.
   - İzin verilmeyen alan tipleri veya geçersiz widget anahtarları engellenir.
   - AI hata verirse veya düşük güven (`confidence < 0.70`) dönerse sistem güvenli varsayılan sektör şablonuna düşer ve kullanıcıya alternatif önerir.
4. **Canlı Önizleme & Kullanıcı Onayı:**
   - Kullanıcı, oluşturulacak menüyü, aşamaları ve form alanlarını anında görür; isterse aşama adını değiştirir veya alan ekler/çıkarır.
5. **Versiyonlu Kayıt:**
   - Onaylanan blueprint `TenantConfigVersion` tablosuna `version = 1` olarak kaydedilir.
   - İleride sektör veya alanlar değiştiğinde **mevcut kayıtların `customData` verileri silinmez**, geriye dönük korunur.

---

## 3. `WorkspaceBlueprint` JSON Şeması (v1)

```json
{
  "schemaVersion": "1.0",
  "sectorKey": "furniture_manufacturing",
  "displayName": "Özel Ölçü Mobilya İmalatı",
  "businessModel": ["custom_manufacturing", "sales", "installation"],
  "confidence": 0.96,
  "terminology": {
    "customer": "Müşteri",
    "workOrder": "İmalat Siparişi",
    "catalogItem": "Plaka & Malzeme",
    "quote": "Teklif"
  },
  "enabledModules": [
    "customers",
    "quotes",
    "work_orders",
    "inventory",
    "finance",
    "tracking_link"
  ],
  "navigation": [
    { "key": "dashboard", "label": "Özet Panel", "module": "core" },
    { "key": "customers", "label": "Müşteriler", "module": "customers" },
    { "key": "quotes", "label": "Keşif & Teklifler", "module": "quotes" },
    { "key": "work_orders", "label": "Kesim & İmalat", "module": "work_orders" },
    { "key": "inventory", "label": "Plaka & Aksesuar", "module": "inventory" },
    { "key": "finance", "label": "Tahsilat & Cari", "module": "finance" }
  ],
  "workflowStages": [
    { "key": "measured", "label": "Ölçü Alındı", "order": 1, "isTerminal": false },
    { "key": "cutting", "label": "Kesimde", "order": 2, "isTerminal": false },
    { "key": "banding", "label": "Bantlama & Hazırlık", "order": 3, "isTerminal": false },
    { "key": "installation", "label": "Adreste Montaj", "order": 4, "isTerminal": false },
    { "key": "delivered", "label": "Teslim Edildi", "order": 5, "isTerminal": true }
  ],
  "customFields": {
    "work_orders": [
      { "key": "product_type", "label": "Ürün Tipi", "type": "select", "options": ["Mutfak Dolabı", "Gardırop", "TV Ünitesi", "Banyo Dolabı"], "required": true },
      { "key": "dimensions", "label": "Ölçü (En×Boy×Derinlik)", "type": "text", "required": true },
      { "key": "material_code", "label": "Plaka / Renk Kodu", "type": "text", "required": false },
      { "key": "install_address", "label": "Montaj Adresi", "type": "textarea", "required": false }
    ]
  },
  "dashboardWidgets": [
    { "key": "stage_count", "label": "Kesimdeki Siparişler", "config": { "stageKey": "cutting" } },
    { "key": "upcoming_due", "label": "Bu Hafta Montajlar", "config": { "days": 7 } },
    { "key": "open_quotes_total", "label": "Açık Teklif Tutarı", "config": {} },
    { "key": "low_stock_count", "label": "Kritik Plaka Stoğu", "config": {} }
  ],
  "inventoryMode": "custom_material_list"
}
```

### Desteklenen Alan Tipleri (v1 Beyaz Liste)
`text`, `textarea`, `number`, `currency`, `date`, `select`, `boolean`

---

## 4. Pilot Sektörlerin Karşılaştırması

| Özellik | Mobilya İmalatı | Soba & Metal Üretim | Oto Servis | Saha Teknik Servis |
| :--- | :--- | :--- | :--- | :--- |
| **Stok / İmalat Modu** | Siparişe özel malzeme listesi | Standart ürün reçetesi (BOM) | Yedek parça tüketimi | Teknisyen malzeme çantası |
| **Kritik Özel Alanlar** | Ürün tipi, ölçü, plaka/renk, montaj adresi | Soba modeli, yakıt tipi, sac kalınlığı, seri/parti no | Plaka, marka/model, km, arıza açıklaması | Cihaz tipi, adres, randevu saati, garanti |
| **İş Akışı Aşamaları** | Ölçü → Kesim → Bantlama → Montaj → Teslim | Sipariş → Lazer/Büküm → Kaynak → Boya → Sevk | Kabul → Arıza Tespit → Parça/Onarım → Teslim | Talep → Ekip Atandı → İşlemde → Tamamlandı |
| **Müşteri Takip Linki** | Teklif onayı + montaj takibi | Bayi parti & sevkiyat takibi | Arıza onayı + teslim bildirimi | Teknisyen randevu & servis formu |

---

## 5. Yeni Sektör Ekleme Kuralı
Yeni bir sektör (ör. Pimapen/Cam Balkon, Matbaa, Klima Servisi) eklemek için çekirdek platform koduna dokunulmaz:
1. `src/core/sector-engine/templates/<sector>.json` dosyası oluşturulur.
2. Zod blueprint testinden geçirilir.
3. Şablon kayıt defterine (`templateRegistry`) eklenir; AI ve onboarding otomatik olarak tanır.
