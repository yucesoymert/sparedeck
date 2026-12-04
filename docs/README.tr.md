<p align="center"><img src="../agent/PhoneBox.Agent/phonebox.ico" width="72" alt="SpareDeck simgesi"></p>

<h1 align="center">SpareDeck</h1>

<p align="center">
  <a href="../README.md">English</a> ·
  <b>Türkçe</b> ·
  <a href="README.de.md">Deutsch</a> ·
  <a href="README.fr.md">Français</a> ·
  <a href="README.es.md">Español</a> ·
  <a href="README.it.md">Italiano</a> ·
  <a href="README.pt.md">Português</a> ·
  <a href="README.pt-BR.md">Português (Brasil)</a> ·
  <a href="README.ro.md">Română</a> ·
  <a href="README.nl.md">Nederlands</a> ·
  <a href="README.pl.md">Polski</a> ·
  <a href="README.ru.md">Русский</a> ·
  <a href="README.el.md">Ελληνικά</a> ·
  <a href="README.vi.md">Tiếng Việt</a> ·
  <a href="README.zh.md">中文 (简体)</a> ·
  <a href="README.ja.md">日本語</a> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.id.md">Bahasa Indonesia</a> ·
  <a href="README.th.md">ไทย</a> ·
  <a href="README.uk.md">Українська</a> ·
  <a href="README.hi.md">हिन्दी</a> ·
  <a href="README.cs.md">Čeština</a> ·
  <a href="README.ar.md">العربية</a> ·
  <a href="README.zh-Hant.md">中文（繁體）</a>
</p>

<p align="center"><b>Eski bir Android telefonu bilgisayarınız için bir masaüstü kontrol paneline dönüştürün.</b><br>
USB veya Wi-Fi üzerinden PC istatistikleri, yapay zekâ kodlama oturumları, müzik, dokunmatik kontroller ve ikinci ekran olarak bir tarayıcı sekmesi.<br>
Windows, Linux ve macOS. Root, SpareDeck hesabı veya bulut hizmeti gerekmez.</p>

<p align="center"><sub>Ersin KOÇ'un <a href="https://github.com/ersinkoc/phonebox">PhoneBox</a> projesi (MIT) üzerine kuruludur: görünümü ve kullanımı yenilenmiş bir çatal.</sub></p>

<p align="center">
  <a href="https://yucesoymert.github.io/sparedeck/"><b>Canlı demoyu dene</b></a> ·
  <a href="https://github.com/yucesoymert/sparedeck/releases/latest"><b>İndir</b></a> ·
  <a href="#hızlı-başlangıç"><b>Hızlı başlangıç</b></a>
</p>

<p align="center">
  <a href="https://github.com/yucesoymert/sparedeck/actions/workflows/build.yml"><img src="https://github.com/yucesoymert/sparedeck/actions/workflows/build.yml/badge.svg" alt="Derleme durumu"></a>
  <a href="https://github.com/yucesoymert/sparedeck/releases/latest"><img src="https://img.shields.io/github/v/release/yucesoymert/sparedeck?label=release" alt="Son sürüm"></a>
  <img src="https://img.shields.io/badge/Windows%20%C2%B7%20Linux%20%C2%B7%20macOS-.NET%2010-512bd4" alt="Windows, Linux, macOS; .NET 10">
  <img src="https://img.shields.io/badge/Android-5%2B-3ddc84" alt="Android 5+">
  <a href="../LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT lisansı"></a>
</p>

<p align="center"><img src="hero-0.6.png" width="900" alt="Otomasyon, ana sayfa ve planlayıcı sayfalarını gösteren üç telefonda SpareDeck"><br>
<sub>Demo verileriyle örnek düzenler.</sub></p>

SpareDeck, tam ekran bir **Android uygulamasını** küçük bir **masaüstü ajanıyla** eşleştirir. Tarayıcı tabanlı görsel düzenleyicide panelinizi oluşturun: **140+ widget**, **30 şablon**, çoklu sayfalar ve canlı önizleme. Birden fazla telefonu kendi düzenleriyle bağlayın veya tek bir telefonu eşleştirilmiş bilgisayarlar arasında değiştirin.

## PhoneBox'tan farkı

SpareDeck, Ersin KOÇ'un [PhoneBox](https://github.com/ersinkoc/phonebox) projesi üzerine kuruludur. Ajan, widget'lar,
entegrasyonlar ve düzen editörü PhoneBox'ın emeğidir ve bunların hakkı ona aittir. SpareDeck bunun UI/UX odaklı bir
sürümüdür: PhoneBox'ın yaptığı her şeyi korur, telefonun masadaki görünümünü ve hissini değiştirir:

### Sekme yayını (Tab cast): telefon ikinci ekran olarak

Bir tarayıcı sekmesini telefona koyun, bilgisayarda çalışmaya devam edin: bir video, bir canlı yayın, bir pano. Sekme arka planda kalabilir ya da pencere küçültülebilir; Chrome yayınlanan bir sekmeyi çizmeye devam eder, böylece görüntü telefonda akmaya, ses de bilgisayarda çalmaya devam eder.

- **SpareDeck Tab Cast** eklentisine bir tıklama yayını başlatır, bir tıklama daha durdurur. Chrome, Edge, Brave ve Arc'ta çalışır.
- USB üzerinden saniyede 30 kareye kadar; eklentinin rozeti telefona kaç kare gittiğini gösterir.
- YouTube'da bir videoda `F`'ye basın, telefonu yalnızca video doldursun: Chrome yayınlanan sekmenin tam ekranını sekmenin içinde tutar.
- Yayın açıkken gece ekranı gelmez, yayın bitince geri gelir.
- Kareler yalnızca bilgisayarınızdaki ajana gider, ajan da onları yalnızca bu eklentiden kabul eder.

[extras/tabcast](../extras/tabcast) klasöründen kurun (`chrome://extensions` içinde Paketlenmemiş öğe yükle), ardından **Tab cast** widget'ını kendi sayfasına ekleyin.

<p align="center"><img src="screenshots/sparedeck/tabcast.png" width="780" alt="Arka plandaki bir sekmeden video gösteren Tab cast sayfası"></p>

### Yapay zekâ kullanımı bir bakışta

Bir ajan çalışırken önemli olan her şey, masanın öbür ucundan okunacak şekilde: her planın 5 saatlik ve haftalık limitlerinin ne kadarı kullanıldı, ne zaman sıfırlanıyor ve bu hızla limit ondan önce doluyor mu; her Claude Code, Codex, Grok ve Cursor oturumu, ne yaptığı ve hangisinin sizi beklediği; ve hepsinin çalıştığı bilgisayar. Burada Amber CRT temasıyla.

<table>
<tr><td><img src="screenshots/sparedeck/ai-amber.png" width="440" alt="AI kotaları: Claude ve Codex limitleri ve hız"><br><sub>AI kotaları: Claude ve Codex limitleri ve hız</sub></td><td><img src="screenshots/sparedeck/sessions-amber.png" width="440" alt="Oturumlar ve GitHub incelemeleri"><br><sub>Oturumlar ve GitHub incelemeleri</sub></td></tr>
<tr><td><img src="screenshots/sparedeck/system-amber.png" width="440" alt="CPU, GPU, bellek ve ağ"><br><sub>CPU, GPU, bellek ve ağ</sub></td><td><img src="screenshots/sparedeck/dashboard-amber.png" width="440" alt="Pano: saat, göstergeler, müzik ve tuşlar"><br><sub>Pano: saat, göstergeler, müzik ve tuşlar</sub></td></tr>
</table>

### Pano temaları

Her kartı giydiren altı tema; telefonun kendi **Ayarlar** ekranından ya da masaüstü ayarlarından tüm telefonlar için seçilir.

<table>
<tr><td><img src="screenshots/sparedeck/theme-porcelain.png" width="300" alt="Porcelain"><br><sub>Porcelain</sub></td><td><img src="screenshots/sparedeck/theme-crt.png" width="300" alt="Green CRT"><br><sub>Green CRT</sub></td><td><img src="screenshots/sparedeck/theme-crt-amber.png" width="300" alt="Amber CRT"><br><sub>Amber CRT</sub></td></tr>
<tr><td><img src="screenshots/sparedeck/theme-mac.png" width="300" alt="Classic Mac"><br><sub>Classic Mac</sub></td><td><img src="screenshots/sparedeck/theme-mac-dark.png" width="300" alt="Classic Mac dark"><br><sub>Classic Mac dark</sub></td><td><img src="screenshots/sparedeck/theme-mac-purple.png" width="300" alt="Classic Mac purple"><br><sub>Classic Mac purple</sub></td></tr>
</table>

### Sakin ekranlar

İlk sayfa, rakamlara bakmadığınız zamanlar için sakin bir ekrandır: gökyüzü, saat ve hava durumuyla bir LED pano, bir split-flap kalkış panosu, büyük bir dijital saat ve noktalardan bir dalga manzarası. Değiştirmek için yukarı ya da aşağı kaydırın.

<table>
<tr><td><img src="screenshots/sparedeck/calm-board.png" width="440" alt="LED pano"><br><sub>LED pano</sub></td><td><img src="screenshots/sparedeck/calm-flights.png" width="440" alt="Split-flap pano"><br><sub>Split-flap pano</sub></td></tr>
<tr><td><img src="screenshots/sparedeck/calm-digital.png" width="440" alt="Dijital saat"><br><sub>Dijital saat</sub></td><td><img src="screenshots/sparedeck/calm-wave.png" width="440" alt="Nokta dalgası"><br><sub>Nokta dalgası</sub></td></tr>
</table>

### Deck sayfaları

Deck, düz siyah ekranda bir tuş sayfasıdır: uygulamalar yalnızca kendi logolarıyla, çerçevesiz görünür; sistem tuşları (ses, sessiz, ekranı kapat, kilit) siyah zemin üzerinde beyaz ikonlardır.

- Bir tuş bir uygulamayı, bağlantıyı, klasörü ya da dosyayı açar, kısayol tuşu ya da metin yazar, medyayı kontrol eder, makro ya da komut çalıştırır.
- İstediğiniz kadar Deck sayfası açın, her birinin kendi ızgarası olsun (3×2, 4×2, 4×3, 5×3, 6×3 ya da 6×4); tuşların üzerinde yukarı ya da aşağı kaydırarak birinden diğerine geçin.
- Bir tuş, ikonu yerine kendi resminizi ya da bir GIF'i (4 MB'a kadar) gösterebilir.

<p align="center"><img src="screenshots/sparedeck/deck.png" width="780" alt="Deck sayfası: uygulama logoları ve siyah sistem tuşları"></p>

### Pixel art

Kendi klasörünüzdeki pixel art ve GIF'lerden oluşan, siyah ekranda bir sayfa. Küçük resimler keskin piksellerle büyütülür, GIF'ler hareket etmeye devam eder; tek bir resim sabitlenebilir ya da hepsi sırayla gösterilebilir. Klasör sistemin klasör seçme penceresiyle seçilir; iCloud'un yalnızca çevrimiçi tuttuğu resimler gösterilirken indirilir.

### Daha sakin bir telefon

Sayfa noktaları yalnızca sayfa değişirken görünür; tuş, pixel art ya da sekme yayını sayfaları her temada düz siyahtır, temanın çerçevesi olmadan.

### Masaüstü ayarları

Bilgisayardaki ayarlar sayfası da yenilendi: grafit bir kenar çubuğu, beyaz bir çalışma alanı ve telefonun gösterdiği gibi, tuşu tuşuna bir telefon çerçevesinin içinde çizilen Deck. Açık ve koyu görünüm sistemi izler.

- **Her Deck sayfası için bir sekme:** adını değiştirin, ikon verin, ızgarasını seçin, sayfa ekleyin ya da silin.
- **Bir tuşu diğerinin üzerine sürükleyin**, yerleri değişsin; bir tuşu seçip doğrudan üzerinde deneyin ya da silin.
- **Bir tuşa sağ tıklayın**: ikonunu ya da rengini değiştirin, resim ya da GIF yükleyin veya varsayılana dönün.
- **Uygulama aç**, Mac'te yüklü uygulamaları ikonlarıyla listeler; tek tıkla tuşun adını, komutunu ve logosunu doldurur.

<table>
<tr><td><img src="screenshots/sparedeck/settings-deck.png" width="440" alt="Ayarlar › Deck, açık"><br><sub>Ayarlar › Deck, açık</sub></td><td><img src="screenshots/sparedeck/settings-deck-dark.png" width="440" alt="Ayarlar › Deck, koyu"><br><sub>Ayarlar › Deck, koyu</sub></td></tr>
<tr><td><img src="screenshots/sparedeck/settings-key-menu.png" width="440" alt="Tuşa sağ tık: ikon, renk, resim"><br><sub>Tuşa sağ tık: ikon, renk, resim</sub></td><td><img src="screenshots/sparedeck/settings-app-picker.png" width="440" alt="Tuş düzenleyici ve yüklü uygulamalar"><br><sub>Tuş düzenleyici ve yüklü uygulamalar</sub></td></tr>
</table>

## Neler yapabilirsiniz?

| Kullanım alanı | Telefonda görünenler |
|---|---|
| **PC izleme** | CPU, GPU, RAM, diskler, ağ ve ping; grafikler, GPU detayları ve işlem kontrolleri |
| **Yapay zekâ kodlama** | Claude, Codex ve Antigravity kotaları, sıfırlama süreleri ve tüketim tahminleri; yerel Claude Code ve Codex oturumları; GitHub incelemeleri ve CI durumu |
| **Dokunmatik kontroller** | Uygulama ve URL kısayolları, tuş kombinasyonları ve makrolar; [Control Deck](CONTROL-DECK.md) üzerinden uygulama sesi, mikrofon, medya, OBS ve sistem kontrolleri |
| **Günlük kullanım** | Şimdi Oynatılıyor, internet radyosu, saatler, hava durumu, takvimler, notlar, kontrol listeleri, pomodoro ve zamanlayıcılar |
| **Otomasyon** | Webhook değerleri ve bildirimler, Home Assistant kontrolleri ve bilgisayardaki etkinliğe tepki veren kurallar |

Model, zamanlama ve token ayrıntıları için bir yapay zekâ oturumuna dokunun. Telefondan **İzin ver** veya **Reddet** yanıtı vermek için Claude Code izin istemlerini etkinleştirin. İsteğe bağlı [CodexBar entegrasyonu](GUIDE.md#widgets) kota sağlayıcıları ve maliyet özeti ekler.

<p align="center"><a href="tour-0.6.mp4"><img src="tour-0.6.gif" width="780" alt="Bildirimler, Claude Code izin istemi ve otomatik sayfa geçişini gösteren SpareDeck turu"></a><br>
<sub>Demo verileriyle tur: bildirimler, izin istemleri ve otomatik sayfa geçişi. <a href="tour-0.6.mp4">MP4 izle</a></sub></p>

## Hızlı başlangıç

**Android 5+ telefon** (Android 6 veya üstü önerilir) ve desteklenen bir bilgisayara ihtiyacınız vardır. USB bağlantısı veri kablosu ve USB hata ayıklama kullanır; Wi-Fi eşleştirme ikisi olmadan da çalışır. Sürüm ajanları .NET içerdiğinden ayrıca runtime kurmanız gerekmez.

### 1. Masaüstü ajanını kurun

**Windows 10/11 x64** — normal bir PowerShell penceresine yapıştırın:

```powershell
irm https://raw.githubusercontent.com/yucesoymert/sparedeck/main/setup.ps1 | iex
```

**Linux veya macOS** — kendi kullanıcınızla çalıştırın:

```sh
curl -fsSL https://raw.githubusercontent.com/yucesoymert/sparedeck/main/setup.sh | bash
```

Kurulum en son sürümü indirir, SHA-256 sağlama toplamını doğrular, eksik bağımlılıkları ve oturum açılışında başlatmayı sunar ve <http://127.0.0.1:8765> adresinde ayarları açar. Android uygulamasını USB üzerinden de yükleyebilir. Ayarları ve eşleştirmeleri koruyarak güncellemek veya onarmak için kurulumu tekrar çalıştırabilirsiniz.

> **Windows imzalama:** sürüm ajanları kod imzalı değildir. SmartScreen veya antivirüs yazılımları uyarı verebilir. Bkz. [kurulum uyarıları](SETUP.md#quick-start). USB hata ayıklamaya yalnızca güvendiğiniz bilgisayarlarda izin verin.

Çalıştırmadan önce betikleri inceleyin: [Windows](../setup.ps1) · [Linux/macOS](../setup.sh).
[Kurulum kılavuzu](SETUP.md) seçenekleri, bağımlılıkları, kurulum yollarını, sorun gidermeyi ve kaldırmayı kapsar.

### 2. Telefonu bağlayın

| USB | Yalnızca Wi-Fi |
|---|---|
| **Geliştirici seçenekleri → USB hata ayıklama**'yı açın, veri kablosunu bağlayın ve telefondaki yetkilendirme istemini onaylayın. Kurulumun uygulamayı yüklemesine izin verin veya **Ayarlar → Genel → Telefon uygulamasını yükle**'yi kullanın. | [Son sürümden](https://github.com/yucesoymert/sparedeck/releases/latest) APK'yı yükleyin. **Ayarlar → Genel → Wi-Fi & Tailscale**'i etkinleştirin, istendiğinde ajanı yeniden başlatın ve **Telefonu Wi-Fi ile eşleştir**'i seçin. Eşleştirme QR kodunu tarayın ve doğrulama kodunu onaylayın. |
| Bağlandığında ekranı uyandırır ve paneli açar; adb üzerinden uygulama güncellemelerini destekler. | adb veya geliştirici seçenekleri gerekmez; daha sonra USB yapılandırmadıkça uygulama güncellemelerini elle yükleyin. |

Otomatik USB/Wi-Fi geçişi için Wi-Fi'yi etkinleştirin ve telefonu bir kez USB üzerinden bağlayın.
[Bağlantı ayrıntıları ve Tailscale kurulumu →](SETUP.md#wi-fi--tailscale)

### 3. Kendinize göre düzenleyin

<http://127.0.0.1:8765> adresini açın (veya Windows sistem tepsisi simgesine çift tıklayın). **Sayfalar** altında bir şablon seçin, widget'ları sürükleyip boyutlandırın ve **Kaydet**'e basın. Kaydedilmemiş değişiklikleri canlı verilerle görmek için **Canlı önizleme**'yi kullanın.
Sayfalar arasında gezinmek için kaydırın, sayfa noktalarına dokunun veya telefonun ses tuşlarını kullanın.

## Sayfalar ve şablonlar

Home, System, AI quotas, Sessions, Music, Planner, Automation veya Control Deck şablonlarıyla başlayın, ardından 12 × 6 ızgarayı telefonunuza göre uyarlayın. Dikey ve yatay düzenler desteklenir. Smart Stack tek bir yuvaya 12 adede kadar widget yerleştirir.

| Ana Sayfa | Yapay zekâ oturumları |
|---|---|
| ![Saat, hava durumu, medya ve PC metrikleri](screenshots/home.png) | ![Kodlama oturumları ve GitHub etkinliği](screenshots/work.png) |
| **Sistem** | **Düzen düzenleyici** |
| ![CPU, GPU, bellek ve ağ grafikleri](screenshots/system.png) | ![Görsel düzenleyicide sayfalar ve widget ayarları](screenshots/settings-editor.png) |

Ekran görüntüleri demo verileri kullanır. [Şablon galerisi ve widget'lara göz atın](GUIDE.md#pages--templates).
[Görünüm kılavuzu](APPEARANCE.md) ile yazı tiplerini, boyutları, boşlukları, köşeleri ve yüzeyleri genel veya sayfa/widget bazında değiştirin.

## Platform desteği

| | Windows | Linux | macOS |
|---|---|---|---|
| Sürüm derlemeleri | x64 | x64 / ARM64, glibc | Apple Silicon / Intel |
| CPU, RAM, diskler, ağ, işlemler | ✓ | ✓ | ✓ |
| GPU verisi | Windows sayaçları; `nvidia-smi` ile NVIDIA; LibreHardwareMonitor ile ek sensörler | NVIDIA / AMD; Intel saat hızı | macOS tarafından sunulduğunda Apple Silicon |
| Medya | Sistem medya oturumları | `playerctl` | `nowplaying-cli`; Spotify / Music yedeği |
| Ses düzeyi | Yerel | `wpctl` / `pactl` | Sistem çıkışı; cihaza göre değişir |
| Ajan arayüzü | Tepsi simgesi + tarayıcı ayarları | Tarayıcı ayarları | Tarayıcı ayarları |

## Belgeler

| Kılavuz | İçerik |
|---|---|
| [Kurulum ve bağlantılar](SETUP.md) | Kurulum seçenekleri, uyarılar, elle ve kaynaktan kurulum, USB, Wi-Fi, Tailscale, güncellemeler, kaldırma |
| [Kullanıcı kılavuzu](GUIDE.md) | Şablon galerisi, widget'lar, yapay zekâ entegrasyonları, düzenleyici, Claude Code istemleri, webhook'lar ve kurallar |
| [Görünüm](APPEARANCE.md) | Yazı tipleri, yüzeyler, ön ayarlar, kalıtım ve canlı önizleme |
| [Control Deck](CONTROL-DECK.md) | Ses, medya, OBS, kısayollar, görevler, protokoller ve platform sınırları |
| [Geliştirme](DEVELOPMENT.md) | Mimari, yerel demo, derlemeler, testler ve izole ajan çalıştırma |
| [Katkıda bulunma](../CONTRIBUTING.md) | Katkı kapsamı, inceleme beklentileri, gizlilik ve zorunlu kontroller |
| [Değişiklik günlüğü](../CHANGELOG.md) | Sürüm geçmişi ve yayınlanmamış değişiklikler |
| [Sürüm kontrol listesi](RELEASING.md) | Bakımcı derleme, imzalama ve yayınlama iş akışı |

## Güvenlik ve gizlilik

Masaüstü ayar sunucusu `127.0.0.1:8765` adresini dinler; USB bağlantısı `adb reverse` üzerinden ulaşır. İsteğe bağlı Wi-Fi bağlantısı 8766 portunda sabitlenmiş sertifika ve eşleştirilmiş anahtarla HTTPS kullanır. Ayarlar ve eşleştirme uç noktaları yerel kalır. SpareDeck kendi telemetri, analiz veya hesap sistemine sahip değildir. Ayrıntılar için [gizlilik politikasına](../PRIVACY.md) ve [SECURITY.md](../SECURITY.md) dosyasına bakın.

## Geliştirme

Ajan **.NET 10**; Android uygulaması ise düz JavaScript widget'ları ile **Kotlin ve WebView** kullanır.
Python 3 ile simüle edilmiş veriler kullanarak paneli ve düzenleyiciyi kaynaktan önizleyebilirsiniz:

```sh
python tools/demo-server.py
```

<http://127.0.0.1:8790/panel/> veya <http://127.0.0.1:8790/settings/> adresini açın.

## Lisans

[MIT](../LICENSE)
