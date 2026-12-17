# İşbirik — Sektörüne Göre Şekillenen KOBİ Yönetim Platformu

İşbirik; imalat, atölye ve servis KOBİ’leri için geliştirilen, yapay zekâ destekli ve sektöre göre şekillenen çok kiracılı (multi-tenant) bir SaaS platformudur.

## Kurulum

1. Bağımlılıkları yükleyin:
   ```bash
   npm install
   ```
2. Ortam değişkenlerini oluşturun:
   ```bash
   cp .env.example .env
   ```
   `.env` dosyasında `DATABASE_URL` (yerel PostgreSQL, Docker, Supabase veya Neon) ve `SESSION_SECRET` değerlerini doldurun.
3. Prisma istemcisini ve veritabanı şemasını uygulayın:
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```
4. Multi-tenant PostgreSQL Row Level Security (RLS) politikalarını uygulayın:
   ```bash
   psql "$DATABASE_URL" -f prisma/rls/enable_rls.sql
   ```
5. Geliştirme sunucusunu başlatın:
   ```bash
   npm run dev
   ```

## Komutlar

- `npm run dev` — Geliştirme sunucusu (`http://localhost:3000`)
- `npm run build` — Üretim derlemesi
- `npm run typecheck` — TypeScript tip kontrolü
- `npm test` — Vitest güvenlik ve iş kuralı testleri

## Dokümantasyon

- [Sistem Mimarisi](docs/ARCHITECTURE.md)
- [Veritabanı ve Güvenlik (RLS)](docs/DATABASE_AND_SECURITY.md)
- [AI Sector Engine](docs/AI_SECTOR_ENGINE.md)
- [API ve İş Akışları](docs/API_AND_WORKFLOWS.md)
- [Test Stratejisi ve Yol Haritası](docs/TEST_AND_ROADMAP.md)
- [Görev Listesi](TASKS.md)
