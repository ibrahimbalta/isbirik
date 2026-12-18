import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/legal/LegalPageLayout";

export const metadata: Metadata = {
  title: "KVKK Aydınlatma Metni — İşbirik",
  description:
    "6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında İşbirik Platformu Aydınlatma Metni.",
};

export default function KvkkPage() {
  return (
    <LegalPageLayout
      badge="6698 Sayılı Kanun"
      title="KVKK Aydınlatma Metni"
      updatedAt="18 Aralık 2026"
      activePath="/kvkk"
    >
      <section className="space-y-2">
        <h2 className="text-[17px] font-semibold text-[#141413]">
          1. Veri Sorumlusu ve Kapsam
        </h2>
        <p>
          İşbu Aydınlatma Metni, 6698 sayılı Kişisel Verilerin Korunması Kanunu
          (&ldquo;KVKK&rdquo;) uyarınca, <strong>İşbirik</strong> B2B SaaS
          platformu (&ldquo;Platform&rdquo;) üzerinden sunulan hizmetler kapsamında
          işlenen kişisel verilerinize ilişkin sizleri bilgilendirmek amacıyla
          hazırlanmıştır.
        </p>
        <p>
          İşbirik, platforma kayıt olan işletme yetkilileri ve kullanıcılarına ait
          hesap verileri bakımından <strong>Veri Sorumlusu</strong>; işletmelerin
          kendi panellerine girdikleri müşteri, tedarikçi, iş emri ve cari
          kayıtlar bakımından ise ilgili işletme talimatları doğrultusunda{" "}
          <strong>Veri İşleyen</strong> sıfatıyla hareket etmektedir.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-[17px] font-semibold text-[#141413]">
          2. İşlenen Kişisel Veri Kategorileri
        </h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Kimlik ve İletişim Bilgileri:</strong> Ad soyad, kurumsal/kişisel
            e-posta adresi, telefon numarası.
          </li>
          <li>
            <strong>İşletme ve Müşteri İşlem Bilgileri:</strong> Firma unvanı,
            adres, IBAN, sektör yapılandırması, teklif/iş emri kayıtları ve
            abonelik geçmişi.
          </li>
          <li>
            <strong>İşlem Güvenliği Verileri:</strong> Oturum bilgileri, IP adresi,
            yetki değişiklikleri ve denetim kayıtları (audit log).
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-[17px] font-semibold text-[#141413]">
          3. Kişisel Verilerin İşlenme Amaçları ve Hukuki Sebepleri
        </h2>
        <p>
          Kişisel verileriniz KVKK m.5/2 uyarınca; (i) abonelik ve hizmet
          sözleşmesinin kurulması ve ifası, (ii) bilgi güvenliği ve çoklu kiracı
          (multi-tenant) izolasyonunun sağlanması, (iii) hukuki yükümlülüklerin
          yerine getirilmesi ve (iv) meşru menfaat kapsamında teknik destek ve
          hizmet sürekliliğinin sağlanması amaçlarıyla işlenmektedir.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-[17px] font-semibold text-[#141413]">
          4. Veri İzolasyonu ve Teknik Güvenlik Önlemleri
        </h2>
        <p>
          İşbirik&rsquo;te her işletme ayrı bir kiracı (tenant) olarak
          yapılandırılır. Veritabanı katmanında{" "}
          <strong>PostgreSQL Row Level Security (RLS)</strong> uygulanarak bir
          işletmenin başka bir işletmenin verisine erişmesi teknik olarak
          engellenir. Parolalar tek yönlü kriptografik özetleme (bcrypt) ile,
          oturumlar ise imzalı <code>HttpOnly</code> çerezlerle korunur.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-[17px] font-semibold text-[#141413]">
          5. Kişisel Verilerin Aktarılması ve Saklama Süresi
        </h2>
        <p>
          Verileriniz reklam veya üçüncü taraf pazarlama amacıyla kesinlikle
          satılmaz ve paylaşılmaz. Yalnızca hizmetin teknik olarak sunulabilmesi
          için zorunlu olan bulut barındırma, veritabanı, e-posta iletimi ve
          isteğe bağlı yapay zekâ kurulum servisi sağlayıcılarına gerekli
          güvenlik tedbirleri alınarak aktarılabilir. Hesap kapanışında
          verileriniz, yasal saklama yükümlülükleri saklı kalmak üzere silinir
          veya anonimleştirilir.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-[17px] font-semibold text-[#141413]">
          6. KVKK m.11 Kapsamındaki Haklarınız
        </h2>
        <p>KVKK&rsquo;nın 11. maddesi uyarınca veri sahibi olarak;</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Kişisel verilerinizin işlenip işlenmediğini öğrenme,</li>
          <li>İşlenmişse buna ilişkin bilgi talep etme,</li>
          <li>İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme,</li>
          <li>Eksik veya yanlış işlenmiş verilerin düzeltilmesini isteme,</li>
          <li>KVKK m.7 çerçevesinde verilerin silinmesini veya yok edilmesini isteme,</li>
          <li>Kanuna aykırı işleme sebebiyle zararın giderilmesini talep etme</li>
        </ul>
        <p className="pt-1">
          haklarına sahipsiniz. Taleplerinizi{" "}
          <a
            href="mailto:destek@isbirik.com"
            className="text-[#0F3D2E] font-semibold hover:underline"
          >
            destek@isbirik.com
          </a>{" "}
          adresine iletebilirsiniz; başvurularınız en geç 30 gün içinde
          sonuçlandırılır.
        </p>
      </section>
    </LegalPageLayout>
  );
}
