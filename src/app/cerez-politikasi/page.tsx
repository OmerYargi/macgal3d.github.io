import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { CookieSettingsLink } from "@/components/layout/CookieConsent";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Çerez Politikası",
  description: "MOBVEND web sitesinde kullanılan çerezler, amaçları, süreleri ve çerez tercihlerinizi nasıl yönetebileceğiniz.",
  alternates: { canonical: "/cerez-politikasi/" },
};

// NOT: Bu metin, Next.js'e taşınan sitenin gerçek çerez kullanımına göre yeniden yazıldı
// (eski Complianz metninde sitede bulunmayan WooCommerce/OpenCart/Elementor çerezleri listeleniyordu).
// Yayına almadan önce hukuki açıdan gözden geçirilmesi önerilir.
export default function CookiePolicyPage() {
  return (
    <>
      <PageHero title="Çerez Politikası" crumb="Çerez Politikası" />
      <div className="container-x section-y">
        <article className="prose-legal">
          <p>
            <strong>Son Güncelleme:</strong> 4 Ekim 2026
          </p>
          <p>
            Bu Çerez Politikası, {site.company} (<strong>MOBVEND</strong>) tarafından işletilen mobvend.com web
            sitesinde kullanılan çerezleri ve benzeri teknolojileri açıklar. Kişisel verilerinizin işlenmesine ilişkin
            genel bilgiler için <Link href="/gizlilik-politikasi/">Gizlilik Politikası</Link>&apos;nı inceleyebilirsiniz.
          </p>

          <h2>1. Çerez nedir?</h2>
          <p>
            Çerez, ziyaret ettiğiniz web sitesi tarafından tarayıcınıza kaydedilen küçük bir metin dosyasıdır. Çerezler
            ve tarayıcının yerel depolama alanı (localStorage) gibi benzeri teknolojiler; sitenin çalışması,
            tercihlerinizin hatırlanması ve ziyaret istatistiklerinin ölçülmesi amacıyla kullanılabilir.
          </p>

          <h2>2. Kullandığımız çerezler</h2>

          <h3>a) Zorunlu</h3>
          <p>
            Sitenin çalışması ve çerez tercihinizin hatırlanması için gereklidir. Bu kayıtlar onayınıza tabi değildir ve
            üçüncü taraflarla paylaşılmaz.
          </p>
          <table>
            <thead>
              <tr>
                <th>Ad</th>
                <th>Tür</th>
                <th>Amaç</th>
                <th>Süre</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>mobvend-consent</td>
                <td>Yerel depolama (localStorage)</td>
                <td>Çerez tercihinizi (kabul / yalnızca zorunlu) saklar</td>
                <td>Siz silene kadar</td>
              </tr>
            </tbody>
          </table>

          <h3>b) İstatistik (Google Analytics 4)</h3>
          <p>
            Yalnızca <strong>onay vermeniz halinde</strong> yüklenir. Ziyaretçi sayısı, görüntülenen sayfalar ve
            ziyaret süresi gibi istatistikleri anonim olarak ölçmemizi sağlar. IP adresleri Google Analytics 4
            tarafından kaydedilmez. Sağlayıcı: Google Ireland Ltd. / Google LLC.
          </p>
          <table>
            <thead>
              <tr>
                <th>Ad</th>
                <th>Amaç</th>
                <th>Süre</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>_ga</td>
                <td>Ziyaretçileri ayırt etmek için kullanılır</td>
                <td>2 yıl</td>
              </tr>
              <tr>
                <td>_ga_*</td>
                <td>Oturum durumunu korumak için kullanılır</td>
                <td>2 yıl</td>
              </tr>
            </tbody>
          </table>
          <p>
            Ayrıntılı bilgi:{" "}
            <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
              Google Gizlilik Politikası
            </a>
          </p>

          <h3>c) Pazarlama / reklam</h3>
          <p>Web sitemizde pazarlama, reklam veya yeniden hedefleme çerezi kullanılmamaktadır.</p>

          <h2>3. Üçüncü taraf hizmetler</h2>
          <h3>Google Haritalar (İletişim sayfası)</h3>
          <p>
            İletişim sayfasındaki harita, sayfa açıldığında <strong>yüklenmez</strong>; yerine Google&apos;a hiçbir
            bağlantı kurmayan bir önizleme gösterilir. Gerçek harita yalnızca siz <strong>“Haritayı göster”</strong>{" "}
            butonuna tıkladığınızda yüklenir. Bu durumda Google Ireland Ltd. / Google LLC, IP adresiniz gibi verileri
            işleyebilir ve kendi çerezlerini yerleştirebilir. Ayrıntılar için{" "}
            <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
              Google Gizlilik Politikası
            </a>
            &apos;nı inceleyebilirsiniz. Haritayı göstermek istemezseniz “Yol tarifi al” ve “Google Haritalar&apos;da
            aç” bağlantılarını kullanabilirsiniz.
          </p>
          <h3>Bağlantılar</h3>
          <p>
            WhatsApp ve Google Haritalar bağlantıları yalnızca tıkladığınızda ilgili hizmeti yeni bir sekmede açar; sayfa
            yüklenirken bu hizmetlere bağlantı kurulmaz.
          </p>

          <h2>4. Tercihlerinizi yönetme</h2>
          <p>
            Onayınızı dilediğiniz zaman geri alabilir veya değiştirebilirsiniz:{" "}
            <CookieSettingsLink className="link" />. Onayınızı geri aldığınızda
            Google Analytics çerezleri silinir ve analitik ölçüm durdurulur.
          </p>
          <p>
            Ayrıca tarayıcınızın ayarlarından çerezleri silebilir veya engelleyebilirsiniz. Zorunlu kayıtların
            engellenmesi durumunda çerez tercihiniz hatırlanamaz ve onay bandı her ziyarette yeniden gösterilir.
          </p>

          <h2>5. İletişim</h2>
          <p>
            Bu politikayla ilgili sorularınız için <a href={`mailto:${site.email}`}>{site.email}</a> adresine
            yazabilir veya {site.phoneDisplay} numaralı telefondan bize ulaşabilirsiniz.
          </p>
        </article>
      </div>
    </>
  );
}
