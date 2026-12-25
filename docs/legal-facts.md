# Yasal sayfalar için bilgiler (M4-07)

Impressum ve gizlilik sayfasının (Datenschutzerklärung) metnini yazacak kişi için. Burada yasal metin ve hukuki yorum yok, sadece uygulamanın ne yaptığı ve açık noktalar var. Durum: 25.12.2026, koddan kontrol edildi.

**[KONTROL]** = kodda görünmez, Vercel veya PostHog tarafında bakılmalı.

> **Dikkat: GitHub deposu (repository) herkese açık.** 3. bölümdeki tabloyu doldurup buraya koyma. Sayfaların son metni ise siteyle birlikte depoya girer ve eski sürümlerde de kalır.

## 1. Uygulama verilerle ne yapıyor?

**Olmayanlar:** hesap, giriş, form, çerez (Cookie), reklam. Yazı tipi, script ve resimler kendi sitemizden gelir. Saklanan ilerleme bize gönderilmez; analiz açılınca tek tek olaylar gönderilir (2. bölüm).

**Kullanıcının cihazında saklananlar**

| Ne | İçinde ne var | Neden | Ne kadar |
|----|---------------|-------|----------|
| `deutschpass.progress` (localStorage) | seçilen eyalet, soru başına doğru ve yanlış sayısı, işaretlenen sorular, bütün sınavlar (tarih, cevaplar, puan, süre), yarım kalan sınav, okumada kalınan yer, çeviri seçimi, kelime kartlarının durumu ve tekrar günü, gün gün çalışılan kart sayısı, biten dersler ve günleri | ilerlemeyi hatırlamak | silinene kadar |
| `deutschpass.progress.backup` (localStorage) | ilerlemenin bozulmuş hâlinin kopyası, sadece böyle bir durum olursa | veriyi kurtarabilmek | silinene kadar |
| `deutschpass.uiLanguage` (localStorage) | `tr` veya `en`, sadece dil elle değiştirilirse | dili hatırlamak | silinene kadar |
| `react-router-scroll-positions` (sessionStorage) | sayfaların kaydırma yeri | geri dönünce aynı yerde açmak | sekme kapanana kadar |
| `deutschpass` (Cache, Service Worker) | sayfalar, scriptler, soru resimleri; kişisel bilgi yok | internetsiz çalışmak | yeni sürüm gelene veya silinene kadar |

- İnternetsiz kopya, sayfa açıldıktan yaklaşık 2 saniye sonra sormadan indirilir.
- İlerleme varsa uygulama tarayıcıdan veriyi yer açmak için silmemesini ister (`persist()`), Firefox hariç.
- **Silme:** uygulamada "her şeyi sil" düğmesi yok. Kullanıcı tarayıcı ayarlarından site verilerini siler. Safari de veriyi kendisi silebilir: Safari'nin kullanıldığı 7 gün boyunca siteye hiç dokunulmazsa (ana ekrana eklenen uygulama hariç).
- **Yedek dosyası:** kullanıcı isterse ilerlemesini dosyaya kaydeder ve geri yükler. Dosya bize gelmez. Telefonda paylaşım menüsü açılır; dosyanın nereye gideceğini kullanıcı seçer.
- **Kopyala düğmesi:** hazır cümleyi cihazın panosuna yazar.

**Sayfa açılırken sunucunun gördükleri:** Site Vercel'de duruyor (Hosting). Her istekte teknik olarak IP adresi, istenen adres, tarayıcı bilgisi ve varsa gelinen site iletilir. Kodumuz bunları kaydetmez. **[KONTROL]** Vercel neyi, nerede, ne kadar süre kaydediyor (Server-Logfiles)? Vercel'in kendi analiz araçları kodda yok; projede de kapalı mı?

**Dışarıya bağlantılar:** Hakkında sayfasında BAMF'a iki bağlantı var. Tıklanınca BAMF, IP adresini ve bizim sitenin adını görür. Tıklanmadan bir şey gönderilmez.

## 2. Kullanım analizi (PostHog)

Şu an **kapalı**. Kod yazıldı ve aşağıdakiler 25.12.2026'da kodla karşılaştırıldı. Gerçek PostHog projesiyle henüz denenmedi.

- **Amaç:** hangi bölümlerin kullanıldığını ve nerede zorlanıldığını görüp uygulamayı geliştirmek.
- **Nereye:** `eu.i.posthog.com` (PostHog, AB bölgesi). Tarayıcı doğrudan oraya gönderir.
- **Rastgele numara:** her sayfa yüklemesinde yenisi üretilir, sadece bellekte durur. Aynı yüklemedeki olayları birbirine bağlar, kişiyi sonraki ziyarette tanımaz.

| Grup | Gönderilen |
|------|------------|
| Ziyaret | dil, ilk sayfanın türü, kurulu uygulama mı |
| Gezinme | seçilen bölüm ve nereden seçildiği, dil değişikliği |
| Vatandaşlık testi | seçilen eyalet, soru numarası, doğru mu, çeviri açık mı, işaretlenen soru, tekrar türü ve soru sayısı |
| Sınav | başlama (eyalet), bitiş (puan, geçti mi, süre, boş sayısı), iptal (cevap sayısı, süre) |
| Kelime kartları | deste, kart sayıları, "Evet" veya "Hayır", kart yeni mi, hedef aşıldı mı, süre, önerilen sonraki adım |
| Mini dersler | açılan ders, kopyalama, alıştırma, yanlış yapılan alıştırmaların numarası |
| Kelime oyunu | oyundaki ve bilinemeyen kelimelerin numarası |
| Yedek | kaydedildi, yüklendi (içerik yok) |

- **Gönderilmeyen:** ad, e-posta, yazılan harfler, saklanan ilerleme, tam sayfa adresi, gelinen site, ekran boyutu, cihaz saati. Ekran kaydı yok, çerez yok, analiz için cihazda saklama yok.
- **IP adresi ve tarayıcı bilgisi** her istekte teknik olarak PostHog'a ulaşır. Kod, yer bulmayı ve kişi profili oluşturmayı kapatan ayarları gönderir.
- **[KONTROL] PostHog projesinde:** bölge AB mi; "Discard client IP data" açık mı; deneme olayında IP, yer, kişi veya PostHog'un kendi eklediği başka bir bilgi görünüyor mu; olaylar ne kadar saklanıyor?
- **Kapatma:** site sahibi `VITE_ANALYTICS_ENABLED` ayarını değiştirip siteyi yeniden yükler. **Kullanıcı için kapatma düğmesi planda yok.** Gerekli olup olmadığı hukuki bir karardır.

## 3. Senden gerekenler

**Hukuki** = kararı biz veremeyiz; gerekirse uzmana sor. Son sütunu kendi kopyanda doldur.

| Sayfa | Bilgi | Karar | Cevap |
|-------|-------|-------|-------|
| Impressum | ad ve soyad | bilgi | |
| Impressum | posta adresi (ladungsfähige Anschrift) | Hukuki: hangi adres olabilir? | |
| Impressum | e-posta | bilgi | |
| Impressum | ikinci iletişim yolu, örneğin telefon | Hukuki: gerekli mi? | |
| Impressum | içerikten sorumlu kişi (Verantwortlich für den Inhalt) | Hukuki: gerekli mi? | |
| Gizlilik | sorumlu (Verantwortlicher) ve iletişim | bilgi | |
| Gizlilik | hukuki dayanak (Rechtsgrundlage): hosting, cihazda saklama, analiz ayrı ayrı | Hukuki | |
| Gizlilik | cihazda saklama ve analiz için onay (Einwilligung) gerekli mi? | Hukuki | |
| Gizlilik | kullanıcının analize itirazı (Widerspruch) nasıl olacak? | Hukuki | |
| Gizlilik | Vercel ile veri işleme sözleşmesi (AVV / DPA) | Hukuki, sen yaparsın | |
| Gizlilik | PostHog ile veri işleme sözleşmesi (AVV / DPA) | Hukuki, sen yaparsın | |
| Gizlilik | AB dışına aktarım (Drittlandübermittlung) var mı, neye dayanıyor? | Hukuki **[KONTROL]** | |
| Gizlilik | saklama süresi (Speicherdauer): sunucu kayıtları, analiz | Hukuki **[KONTROL]** | |
| Gizlilik | kullanıcının hakları (Betroffenenrechte) | Hukuki | |
| Gizlilik | denetim makamı (Aufsichtsbehörde) | Hukuki | |

AB'de tutulan analiz için hukuki dayanağı daha önceki bir projende incelemiştin (`requirements.md` 14). Bu proje için de geçerli mi, sen karar verirsin. Orada şu şart var: analiz çerez veya cihazda saklama kullanmaya başlarsa yeniden bakılmalı.

## 4. Dil ve teslim

- Sayfalar bugün **Türkçe ve İngilizce**. **Açık soru:** Almanca metin de gerekli mi, hangi dil bağlayıcı olacak? Almanca olacaksa sayfada nasıl gösterileceğini ayrıca yaparız.
- Her sayfa ve dil için bir Markdown dosyası ver, örneğin `impressum-tr.md`, `datenschutz-tr.md`. Metni **kelimesi kelimesine** alırız, düzeltme gerekirse sana sorarız.
- Sayfalarda şimdi yer tutucu başlıklar var. Metnin başlıkları onların yerine geçer.
- Uygulama sonradan değişirse (yeni olay, hesap, başka hizmet) metne yeniden bakılmalı.
