import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Gizlilik Politikası",
  description: "MOBVEND (SOFİ PROJE LOJİSTİK) KVKK kapsamında kişisel verilerin işlenmesine ilişkin gizlilik politikası.",
  alternates: { canonical: "/gizlilik-politikasi/" },
};

const Mail = () => <a href={`mailto:${site.email}`}>{site.email}</a>;

export default function PrivacyPage() {
  return (
    <>
      <PageHero title="Gizlilik Politikası" crumb="Gizlilik Politikası" />
      <div className="container-x section-y">
        <article className="prose-legal">
          <p>
            <strong>Son Güncelleme:</strong> 4 Ekim 2026
          </p>
          <p>
            {site.company} (<strong>MOBVEND</strong>) olarak, 6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”)
            kapsamında kişisel verilerinizin güvenliğine önem veriyoruz. Bu Gizlilik Politikası, web sitemizi
            (mobvend.com) ziyaret ettiğinizde hangi verilerinizin toplandığını, nasıl kullanıldığını ve haklarınızı
            açıklamaktadır.
          </p>

          <h2>1. Veri Sorumlusu</h2>
          <table>
            <tbody>
              <tr>
                <th scope="row">Ticari Unvan</th>
                <td>{site.company}</td>
              </tr>
              <tr>
                <th scope="row">Marka</th>
                <td>MOBVEND</td>
              </tr>
              <tr>
                <th scope="row">Adres</th>
                <td>{site.address} Türkiye</td>
              </tr>
              <tr>
                <th scope="row">E-posta</th>
                <td>
                  <Mail />
                </td>
              </tr>
              <tr>
                <th scope="row">Telefon</th>
                <td>{site.phoneDisplay}</td>
              </tr>
            </tbody>
          </table>

          <h2>2. Toplanan Kişisel Veriler</h2>
          <p>
            Web sitemiz bir ürün tanıtım sitesidir. Kullanıcı kaydı, yorum sistemi veya çevrimiçi satış
            bulunmamaktadır. Toplanan veriler aşağıdakilerle sınırlıdır:
          </p>
          <h3>a) İletişim Formu Verileri</h3>
          <ul>
            <li>Ad Soyad</li>
            <li>E-posta Adresi</li>
            <li>Konu</li>
            <li>Mesaj İçeriği</li>
          </ul>
          <h3>b) Otomatik Olarak Toplanan Veriler (Çerezler)</h3>
          <ul>
            <li>IP adresi</li>
            <li>Tarayıcı türü ve sürümü</li>
            <li>Ziyaret edilen sayfalar ve ziyaret süresi</li>
            <li>Cihaz bilgileri (işletim sistemi, ekran çözünürlüğü)</li>
          </ul>

          <h2>3. Verilerin İşlenme Amaçları</h2>
          <table>
            <thead>
              <tr>
                <th>Veri Kategorisi</th>
                <th>İşlenme Amacı</th>
                <th>Hukuki Dayanak (KVKK m.5)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>İletişim formu verileri</td>
                <td>Talebinizi yanıtlamak ve sizinle iletişime geçmek</td>
                <td>Meşru menfaat</td>
              </tr>
              <tr>
                <td>Çerez verileri</td>
                <td>Web sitesi performansını analiz etmek ve kullanıcı deneyimini iyileştirmek</td>
                <td>Açık rıza</td>
              </tr>
            </tbody>
          </table>

          <h2>4. Çerezler (Cookies)</h2>
          <p>Web sitemiz aşağıdaki çerez türlerini kullanmaktadır:</p>
          <table>
            <thead>
              <tr>
                <th>Çerez Türü</th>
                <th>Amaç</th>
                <th>Süre</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Zorunlu Çerezler</td>
                <td>Sitenin düzgün çalışması için gereklidir</td>
                <td>Oturum süresi</td>
              </tr>
              <tr>
                <td>Analitik Çerezler (Google Analytics)</td>
                <td>Ziyaretçi istatistiklerini anonim olarak toplamak</td>
                <td>26 ay</td>
              </tr>
            </tbody>
          </table>
          <p>
            Çerez tercihlerinizi, sitemizin alt kısmında bulunan “Çerez tercihleri” bağlantısı üzerinden istediğiniz
            zaman değiştirebilirsiniz. Ayrıntılar için <Link href="/cerez-politikasi/">Çerez Politikası</Link>
            &apos;nı inceleyebilirsiniz.
          </p>
          <p>
            Google Analytics’in veri işleme politikası hakkında bilgi almak için:{" "}
            <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
              Google Gizlilik Politikası
            </a>
          </p>

          <h2>5. Verilerin Aktarılması</h2>
          <p>Kişisel verileriniz aşağıdaki durumlar haricinde üçüncü taraflarla paylaşılmaz:</p>
          <ul>
            <li>
              <strong>Google LLC</strong> — Web sitesi analitik hizmeti (Google Analytics) kapsamında anonim istatistiksel
              veriler
            </li>
            <li>
              <strong>Google LLC</strong> — İletişim sayfasındaki haritayı göstermeyi seçmeniz halinde, Google Haritalar
              hizmeti kapsamında IP adresi ve tarayıcı bilgileri
            </li>
            <li>
              <strong>Yasal zorunluluk</strong> — Yetkili kamu kurum ve kuruluşlarının talebi halinde, ilgili mevzuat
              çerçevesinde
            </li>
          </ul>
          <p>Kişisel verileriniz yurt dışına aktarılması durumunda KVKK m.9 hükümlerine uyulur.</p>

          <h2>6. Verilerin Saklanma Süresi</h2>
          <table>
            <thead>
              <tr>
                <th>Veri</th>
                <th>Saklama Süresi</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>İletişim formu verileri</td>
                <td>Talebinizin sonuçlanmasını takiben 1 yıl</td>
              </tr>
              <tr>
                <td>Analitik çerez verileri</td>
                <td>26 ay (Google Analytics varsayılanı)</td>
              </tr>
            </tbody>
          </table>
          <p>
            Saklama süresi dolan veriler, KVKK’ya uygun şekilde silinir, yok edilir veya anonim hale getirilir.
          </p>

          <h2>7. Haklarınız (KVKK m.11)</h2>
          <p>KVKK’nın 11. maddesi kapsamında aşağıdaki haklara sahipsiniz:</p>
          <ul>
            <li>Kişisel verilerinizin işlenip işlenmediğini öğrenme</li>
            <li>İşlenmişse buna ilişkin bilgi talep etme</li>
            <li>İşlenme amacını ve bunların amacına uygun kullanılıp kullanılmadığını öğrenme</li>
            <li>Yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme</li>
            <li>Eksik veya yanlış işlenmiş olması halinde düzeltilmesini isteme</li>
            <li>KVKK m.7 kapsamında silinmesini veya yok edilmesini isteme</li>
            <li>Düzeltme, silme ve yok etme işlemlerinin aktarılan üçüncü kişilere bildirilmesini isteme</li>
            <li>
              İşlenen verilerin münhasıran otomatik sistemler vasıtasıyla analiz edilmesi suretiyle aleyhinize bir
              sonucun ortaya çıkmasına itiraz etme
            </li>
            <li>Kanuna aykırı işlenmesi sebebiyle zarara uğramanız halinde zararın giderilmesini talep etme</li>
          </ul>
          <p>
            <strong>Başvuru Yöntemi:</strong> Yukarıdaki haklarınızı kullanmak için <Mail /> adresine kimliğinizi
            tespit edici belgelerle birlikte yazılı olarak başvurabilirsiniz. Başvurularınız en geç{" "}
            <strong>30 gün</strong> içinde ücretsiz olarak sonuçlandırılacaktır.
          </p>

          <h2>8. Politika Güncellemeleri</h2>
          <p>
            Bu Gizlilik Politikası, yasal düzenlemeler veya iş süreçlerimizdeki değişiklikler doğrultusunda
            güncellenebilir. Güncellemeler web sitemizde yayımlandığı tarihte yürürlüğe girer.
          </p>

          <h2>9. İletişim</h2>
          <p>Gizlilik politikamızla ilgili sorularınız için:</p>
          <ul>
            <li>
              <strong>E-posta:</strong> <Mail />
            </li>
            <li>
              <strong>Telefon:</strong> {site.phoneDisplay}
            </li>
            <li>
              <strong>Adres:</strong> {site.address} Türkiye
            </li>
          </ul>
        </article>
      </div>
    </>
  );
}
