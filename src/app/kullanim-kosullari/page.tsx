import type { Metadata } from "next";
import { LegalPageLayout } from "@/components/legal/LegalPageLayout";

export const metadata: Metadata = {
  title: "Kullanım Koşulları — İşbirik",
  description:
    "İşbirik SaaS platformu kullanım koşulları, abonelik, veri mülkiyeti ve hizmet şartları.",
};

export default function KullanimKosullariPage() {
  return (
    <LegalPageLayout
      badge="Hizmet Sözleşmesi"
      title="Kullanım Koşulları"
      updatedAt="18 Aralık 2026"
      activePath="/kullanim-kosullari"
    >
      <section className="space-y-2">
        <h2 className="text-[17px] font-semibold text-[#141413]">
          1. Taraflar ve Hizmetin Konusu
        </h2>
        <p>
          İşbu Kullanım Koşulları, <strong>İşbirik</strong> bulut tabanlı
          sektörel iş takip ve yönetim platformuna (&ldquo;Platform&rdquo;) üye
          olan ticari işletmeler ve kullanıcılar (&ldquo;Müşteri&rdquo;) ile
          Platform sağlayıcısı arasındaki hizmet şartlarını düzenler. Hesap
          oluşturarak bu koşulları kabul etmiş sayılırsınız.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-[17px] font-semibold text-[#141413]">
          2. Ücretsiz Bulut Kullanımı ve Özel Kurulum Paketi
        </h2>
        <p>
          İşbirik Bulut üzerindeki temel ve sektörel iş takip özellikleri{" "}
          <strong>ücretsiz</strong> olarak sunulur ve kredi kartı zorunlu
          değildir. İşletmeler diledikleri zaman{" "}
          <strong>Firmanıza Özel İşbirik (Kendi Domain &amp; Hosting)</strong>{" "}
          paketini talep ederek sistemin kendi kurumsal alan adlarına ve
          sunucularına özel olarak kurulmasını isteyebilirler.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-[17px] font-semibold text-[#141413]">
          3. Hesap Güvenliği ve Kullanıcı Sorumlulukları
        </h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            Müşteri, hesap şifrelerinin gizliliğinden ve kendi bünyesinde
            yetkilendirdiği kullanıcıların (yönetici, personel, teknisyen)
            işlemlerinden sorumludur.
          </li>
          <li>
            Platforma girilen müşteri verilerinin 6698 sayılı KVKK ve ilgili
            mevzuata uygun şekilde elde edilmesi işletmenin sorumluluğundadır.
          </li>
          <li>
            Platformun güvenliğini zedeleyecek otomasyon, yetkisiz erişim
            denemesi veya tersine mühendislik faaliyetleri yasaktır.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-[17px] font-semibold text-[#141413]">
          4. Veri Mülkiyeti, Yedekleme ve Fesih
        </h2>
        <p>
          Müşteri, istediği zaman aboneliğini iptal edebilir. İptal öncesinde
          paneldeki Yedekleme ekranından tüm işletme verilerini JSON/Excel
          biçiminde eksiksiz olarak indirebilir. İşbirik, operasyonel finans ve
          cari takibi sunar; resmî e-fatura, e-defter ve mali müşavirlik
          yükümlülüklerinin yerine geçmez.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-[17px] font-semibold text-[#141413]">
          5. Fikri Mülkiyet ve Hizmet Sürekliliği
        </h2>
        <p>
          İşbirik yazılımı, arayüz tasarımı, marka, logo ve sektör şablonları
          fikri mülkiyet koruması altındadır. Planlı bakım çalışmaları dışında
          yüksek erişilebilirlik hedeflenir; mücbir sebep veya üçüncü taraf
          altyapı kesintilerinden kaynaklanan dolaylı zararlardan sorumluluk
          sınırlıdır.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-[17px] font-semibold text-[#141413]">
          6. Uygulanacak Hukuk ve Uyuşmazlık Çözümü
        </h2>
        <p>
          İşbu Kullanım Koşulları Türkiye Cumhuriyeti kanunlarına tabidir.
          Sorularınız veya kurumsal sözleşme talepleriniz için{" "}
          <a
            href="mailto:destek@isbirik.com"
            className="text-[#0F3D2E] font-semibold hover:underline"
          >
            destek@isbirik.com
          </a>{" "}
          adresinden iletişime geçebilirsiniz.
        </p>
      </section>
    </LegalPageLayout>
  );
}
