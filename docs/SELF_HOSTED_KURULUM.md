# İşbirik — Müşterinin Kendi Sunucusuna & Kurumsal Domainine Kurulum Rehberi

Bu rehber, **"Verilerim tamamen kendi sunucumda ve kendi kurumsal domainimde (`panel.firmam.com`) dursun"** diyen işletmeler için 5 dakikalık tek komutlu kurulumu anlatır.

## Gereksinimler
- Herhangi bir Linux VPS (Ubuntu 22.04 / 24.04 — 2 GB RAM yeterlidir)
- Docker & Docker Compose
- Firmanın kendi alan adı (örn. `panel.firmam.com` → sunucu IP adresine `A` kaydı)

## 1. Projeyi Sunucuya İndir
```bash
git clone https://github.com/ibrahimbalta/isbirik.git
cd isbirik
cp .env.selfhost.example .env
```

## 2. `.env` Dosyasını Düzenle
- `POSTGRES_PASSWORD`: Güçlü bir veritabanı şifresi yaz.
- `SESSION_SECRET`: En az 32 karakter rastgele anahtar yaz (`openssl rand -hex 32`).
- `NEXT_PUBLIC_APP_URL`: Firmanın kendi domainini yaz (örn. `https://panel.firmam.com`).
- `SUPER_ADMIN_EMAIL` ve `SUPER_ADMIN_PASSWORD_HASH`: Yönetici bilgilerini gir.

## 3. Tek Komutla Başlat
```bash
docker compose up -d --build
```
Bu komut:
1. PostgreSQL 16 veritabanını başlatır (veriler kalıcı Docker diskinde saklanır).
2. Veritabanı tablolarını ve PostgreSQL Row-Level Security (RLS) kurallarını otomatik uygular.
3. İşbirik uygulamasını `3000` portunda ayağa kaldırır.

## 4. SSL (HTTPS) ve Domain Bağlantısı (Nginx / Caddy)
En kolay yöntem olarak **Caddy** ile otomatik ücretsiz HTTPS:
```caddyfile
panel.firmam.com {
    reverse_proxy localhost:3000
}
```

## 5. Günlük Otomatik Veritabanı Yedeği (Opsiyonel Cron)
```bash
docker exec isbirik-db pg_dump -U isbirik isbirik > /backups/isbirik_$(date +%F).sql
```
Ayrıca kullanıcılar panel içindeki **Yedekleme** sekmesinden diledikleri zaman tek tıkla Excel (CSV) ve tam JSON yedeği indirebilir.
