# İşbirik — Geliştirme Yol Haritası ve Test Stratejisi (v1)

## 1. v1 Geliştirme Fazları

| Faz | Odak | Çıktı / Tamamlanma Kriteri |
| :--- | :--- | :--- |
| **Phase 0** | Mimari & Planlama | Onaylı marka/anasayfa, 5 çekirdek doküman, `TASKS.md` |
| **Phase 1** | Proje İskeleti & Core Auth/RLS | Next.js + Prisma + PostgreSQL RLS, kayıt/giriş, çoklu işletme, RBAC, audit log |
| **Phase 2** | Sector Engine & AI Onboarding | `WorkspaceBlueprint` Zod şeması, 4 pilot sektör şablonu, LLM provider abstraction, canlı önizleme & onay ekranı |
| **Phase 3** | Dinamik UI & İş Operasyonları | Dinamik sidebar, KPI dashboard, CRM, Katalog/Reçete, Stok, Teklif → İş Emri (Kanban/Liste), Cari/Tahsilat |
| **Phase 4** | Müşteri Paylaşımı & PWA | Logolu PDF (Teklif/İş Emri), `/t/[token]` canlı takip sayfası, WhatsApp paylaşım, Standart PWA manifest/SW |
| **Phase 5** | Kalite, Güvenlik Testleri & Yayın | RLS izolasyon testleri, iş kuralı testleri, mobil E2E, production deploy |

---

## 2. Zorunlu Test Matrisi

Her fazda ilgili testler geçmeden bir sonraki faza geçilmez.

### A. Multi-Tenant & Güvenlik Testleri (Kritik)
1. **Kiracı İzolasyonu (RLS):** A işletmesinin oturumu ile B işletmesinin `customerId`, `workOrderId` veya `financialEntryId` kayıtlarına erişim denendiğinde `404 / 0 satır` dönmeli.
2. **İstemci Manipülasyonu:** Request body/header içine farklı `tenantId` gönderildiğinde sunucu bunu yoksaymalı.
3. **Rol Yetkilendirmesi (RBAC):** `TECHNICIAN` rolündeki kullanıcı finansal kayıt silememeli veya işletme yapılandırmasını değiştirememeli.
4. **Public Tracking Link Sınırı:** Geçersiz veya pasif token ile `/t/[token]` 404 dönmeli; geçerli token yalnızca tek kaydı göstermeli.

### B. İş Kuralı & Veri Bütünlüğü Testleri
5. **Negatif Stok Koruması:** Mevcut stoktan fazla düşüm yapıldığında işlem reddedilmeli ve stok bozulmamalı.
6. **Idempotent Sipariş Dönüşümü:** Aynı teklif iki kez siparişe dönüştürülmeye çalışıldığında ikinci istek engellenmeli.
7. **Çift Stok Düşümü Koruması:** Bir iş emri aşama değiştirip geri alındığında stok ikinci kez düşülmemeli.
8. **AI Hatalı Çıktı Koruması:** AI desteklenmeyen modül veya geçersiz JSON ürettiğinde Zod doğrulaması reddetmeli ve güvenli fallback şablonu devreye girmeli.
9. **Sektör/Blueprint Değişikliğinde Veri Koruma:** Blueprint güncellendiğinde mevcut iş emirlerinin `customData` alanları kaybolmamalı.

### C. E2E & Mobil Testler
10. Yeni işletme kaydı → "Soba imalatı" seçimi/metni → AI önizleme onayı → Soba reçeteli iş emri açma → Aşama ilerletme → WhatsApp takip linkini açma.
11. Mobil (390×844) görünümde dinamik form doldurma ve aşama güncelleme.

---

## 3. Bilinen Riskler ve Önlemler

- **Risk 1: AI yanıt gecikmesi veya API kesintisi** → *Önlem:* Hazır sektör şablonları anında yüklenir; AI çağrısı 8 saniye timeout + şablon fallback ile korunur.
- **Risk 2: JSONB özel alanlarda performans** → *Önlem:* Sık filtrelenen alanlar (durum, tarih, müşteri, aşama) ilişkisel sütunlarda tutulur; `customData` üzerinde gerekirse GIN index eklenir.
- **Risk 3: Aşırı esneklikten doğan karmaşıklık** → *Önlem:* v1’de yalnızca 7 alan tipi ve 6 çekirdek modül desteklenir; karmaşık formül/script motoru v2’ye bırakılır.
