import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/legal/LegalPageLayout";

export const metadata: Metadata = {
  title: "Gizlilik Politikası — İşbirik",
  description:
    "İşbirik platformunda veri gizliliği, işletme veri mülkiyeti, güvenlik tedbirleri ve çerez kullanımı.",
};

export default function GizlilikPage() {
  return (
    <LegalPageLayout
      badge="Gizlilik & Veri Güvenliği"
      title="Gizlilik Politikası ve Çerez Bildirimi"
      updatedAt="18 Aralık 2026"
      activePath="/gizlilik"
    >
      <section className="space-y-2">
        <h2 className="text-[17px] font-semibold text-[#141413]">
          1. İşletme Verilerinin Mülkiyeti
        </h2>
        <p>
          İşbirik paneline girdiğiniz tüm müşteri listeleri, teklifler, iş
          emirleri, stok kartları, borç/alacak kayıtları ve fotoğraflar{" "}
          <strong>tamamen işletmenizin mülkiyetindedir</strong>. İşbirik bu
          verileri yalnızca panelinizin çalışması, yedeklenmesi ve sizin
          talebinizle dışa aktarılması amacıyla işler; üçüncü kişilerle paylaşmaz
          veya ticari amaçla satmaz.
        </p>
        <p>
          Dilediğiniz gün panelinizdeki <strong>Yedekleme</strong> menüsünden
          tüm kayıtlarınızı tek tıkla indirebilir; Kurumsal &amp; Özel Kurulum
          seçeneğiyle sistemi kendi alan adınız ve kendi sunucunuz üzerinde
          çalıştırabilirsiniz.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-[17px] font-semibold text-[#141413]">
          2. Güvenlik Tedbirlerimiz
        </h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Veritabanı İzolasyonu:</strong> Her işletmenin verisi
            PostgreSQL Row Level Security (RLS) politikalarıyla satır bazında
            izole edilir.
          </li>
          <li>
            <strong>İletişim ve Başlık Güvenliği:</strong> Tüm trafik HTTPS (TLS
            + HSTS) üzerinden şifrelenir; CSP, CSRF kaynak doğrulaması ve hız
            sınırı (rate limiting) aktif olarak uygulanır.
          </li>
          <li>
            <strong>Parola ve Oturum Güvenliği:</strong> Kullanıcı parolaları
            bcrypt ile özetlenir, şifre sıfırlama anahtarları SHA-256 ile tek
            kullanımlık saklanır ve oturum çerezleri <code>HttpOnly</code> /{" "}
            <code>Secure</code> bayraklarıyla korunur.
          </li>
          <li>
            <strong>Rol Bazlı Yetkilendirme (RBAC):</strong> İşletme sahibi,
            yönetici, personel ve saha teknisyeni yalnızca kendi yetki alanındaki
            ekranları görür.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-[17px] font-semibold text-[#141413]">
          3. Yapay Zekâ Kurulum Sihirbazı ve Veri Gizliliği
        </h2>
        <p>
          Kurulum sihirbazında işletmenizin faaliyet alanını yazdığınızda yalnızca
          sektör tanımı metni analiz edilerek menü, aşama ve form şablonu
          üretilir. Müşteri listeleriniz, telefon numaralarınız veya finansal
          kayıtlarınız yapay zekâ modellerinin eğitimi için kullanılmaz.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-[17px] font-semibold text-[#141413]">
          4. Çerez (Cookie) Kullanımı
        </h2>
        <p>
          İşbirik, üçüncü taraf reklam veya takip çerezleri kullanmaz. Platformda
          yalnızca güvenli oturum yönetimi ve kimlik doğrulaması için zorunlu
          teknik çerezler (<code>isbirik_session</code>) kullanılmaktadır.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-[17px] font-semibold text-[#141413]">
          5. İletişim
        </h2>
        <p>
          Gizlilik politikamız veya veri güvenliği uygulamalarımızla ilgili tüm
          sorularınız için{" "}
          <a
            href="mailto:destek@isbirik.com"
            className="text-[#0F3D2E] font-semibold hover:underline"
          >
            destek@isbirik.com
          </a>{" "}
          adresinden bize ulaşabilirsiniz.
        </p>
      </section>
    </LegalPageLayout>
  );
}
