# lyra

**Spotify** için gerçek zamanlı **kinetik şarkı sözü görselleştirici** — karanlık editoryal tipografi, CRT, 35mm sinema ve After Effects lyric edit estetiğinden ilham alan, şarkının temposuna ve sözlerin anlamına göre nefes alan açık kaynaklı web uygulaması.

`lyra`, tarayıcı içinde çalışan **OAuth 2.0 PKCE** akışıyla (backend veya Client Secret gerektirmeden) doğrudan **Spotify Web API** çalma durumuna bağlanır, **LRCLIB** üzerinden milisaniye hassasiyetinde senkronize şarkı sözlerini çeker ve **60 FPS** akıcılıkla **16 özgün görsel mod** üzerinde canlandırır.

---

## Ekran Görüntüleri

| **Mix Flow (`1`) & Yüzen Kontrol Barı** | **Golden Cadence (`Y`) & Marka Logoları** |
| :---: | :---: |
| ![Mix Flow](docs/screenshots/mix-flow.png) | ![Golden Cadence & Mercedes Logosu](docs/screenshots/golden-brands.png) |

| **Cathedral (`Q`) — 14mm Uzak Ufuk** | **Crimson Noir (`8`) — Lazer Ufku** |
| :---: | :---: |
| ![Cathedral Uzak Bakış Açısı](docs/screenshots/cathedral.png) | ![Crimson Noir](docs/screenshots/crimson-noir.png) |

| **White Studio (`5`) — Dönen CD & Spektrum** | **Solitude (`T`) — Slow Balad Modu** |
| :---: | :---: |
| ![White Studio](docs/screenshots/white-studio.png) | ![Solitude Slow Mod](docs/screenshots/solitude.png) |

---

## 16 Görsel Mod

Klavyeden **`1`–`9`, `0`, `Q`, `W`, `E`, `R`, `T`, `Y`** tuşlarıyla veya alt bardaki kaydırılabilir tema şeridinden anında geçiş yapabilir; dilerseniz **Visual Studio** içinden **Auto-Cycle Modes** seçeneğini açarak modların otomatik değişmesini sağlayabilirsiniz:

| Tuş | Mod | Estetik & Karakter |
| :---: | :--- | :--- |
| `1` | **Mix Flow** *(Kinetic Mix)* | Tek bir tutarlı koyu sinema tuvalinde **19 farklı hareket dilini** şarkının temposuna (`SLOW` / `GROOVE` / `HYPE` / `DROP`) göre akıllı seçip sürekli sönümlenen Steadicam kamera ve çift katmanlı çapraz geçişlerle harmanlar. |
| `2` | **CRT 3D** *(CRT Spatial)* | Çakışmasız 3D uzamsal ızgara, 90° dikey bağlaç kelimeler, alan derinliği yankısı, RGB kromatik sapma, tel kafes geometri ve CRT tarama çizgileri. |
| `3` | **Overlay** *(Glow Overlay)* | Saf `#000000` arka plan üzerinde eğik geometrik büyük harf tipografi, yumuşak beyaz hale ve hareket bulanıklıklı girişler. |
| `4` | **Ghost** *(Ghost Serif)* | Aşındırılmış (`feTurbulence`) editoryal serif ve arkada zıt paralaksla süzülen dev hayalet yankı katmanı. |
| `5` | **CD Studio** *(White Studio)* | Ters kutuplu saf beyaz stüdyo tuvali, solda eğik koyu tipografi, sağda Spotify albüm kapağını monokrom/halftone işleyen dönen CD kutusu ve canlı dikey spektrum. |
| `6` | **Reveal** *(Luminance)* | Ortalanmış `Bodoni Moda` serif üzerinde harf-harf parlayan karaoke ışık geçişi ve genişleyen radyal hale. |
| `7` | **Obsidian** | Koyu platin ay tutulması HUD'ı, dönen usturlap derece halkaları, satırlar arası serif ↔ impact değişimi ve dev merkez sembolü. |
| `8` | **Crimson** *(Crimson Noir)* | Kan kırmızısı yatay lazer ufku, sıcak beyaz çekirdekli kırmızı parıltı ve `[ 08 // NOIR ]` köşe telemetrisi. |
| `9` | **Blueprint** | İsviçre teknik çizim estetiği — koyu kobalt ızgara, canlı `X / Y` koordinatları, animasyonlu kroki köşeleri (`┌ ┐ └ ┘`) ve indeks numaraları. |
| `0` | **35mm Tape** *(Velvet Tape)* | 35mm analog sinema letterbox barları, canlı `REC ● 24FPS` zaman kodu ve Kodak 800T kırmızı-kehribar halation parlamalı italik tipografi. |
| `Q` | **Cathedral** | **14mm uzak bakış açılı** anıtsal katedral ufku, yukarıdan süzülen volümetrik ışık huzmeleri, gotik kemer silueti ve altta ıslak ayna yansıması. |
| `W` | **Monolith** | **Uzak derin uzay geniş açılı** bakış — boşlukta süzülen 3D yarı saydam cam monolit, yörünge halkaları ve astronomik telemetri. |
| `E` | **Prism** *(Eclipse Glass)* | Dikey oluklu kırılmalı cam dokusu, süzülen buzlu prizma merceği ve inci-mor / buz-cyan / şampanya ışık dağılımı. |
| `R` | **Phantom** *(Phantom Pulse)* | Her ritimde su dalgası gibi dışa açılan 3 iç içe fısıltı yankı katmanı ve biyolüminesans turkuaz ufuk çizgisi. |
| `T` | **Solitude** | **Slow / hüzünlü şarkılara özel** ay ışığı atmosferi, yukarıda solan önceki satır anısı ve sarsıntısız ipeksi vokal akışı. |
| `Y` | **Cadence** *(Golden Cadence)* | **Orta tempo R&B / indie / groove parçalara özel** şampanya-bronz palet, lüks marka/motif plaketi ve canlı yatay vokal ilerleme iğnesi. |

---

## Öne Çıkan Özellikler

- **Şarkıyla Koordineli Tempo, Slow/Mid & Rock Drop Motoru** — Şarkının BPM verisi ile canlı LRC kelime yoğunluğunu kıyaslayarak `CALM`, `BUILDING`, `STEADY` ve `DROP SURGE` fazlarını algılar. Yavaş başlayıp yükselen rock/nakarat patlamalarında sinematik şok dalgası, hızlanan kamera akışı ve warp ivmesi devreye girerken; yavaş baladlarda yumuşak, dingin ve sarsıntısız akış korunur.
- **28 Müzik-Koordineli Sinematik Geçiş & 26 Kamera Yörüngesi** — Geçişler rastgele değil; şarkının temposuna ve sözlerin anlamına göre seçilir (uçmak/yükselmek → yukarı geçiş, yağmur/derinlik → aşağı perde, hız/otomobil → yatay whip, katedral/uzay → uzaklaşan derinlik geçişi). **16 prosedürel yerleşim** ve **26 sürekli 3D kamera yörüngesi** desteklenir.
- **~200 Vektör İkon & Marka/Model Logosu (TR + EN Bağlam Duyarlı)** —
  - **150+ genel semantik ikon** (`ç, ğ, ı, İ, ö, ş, ü` karakterleri, Türkçe ek kökleri ve sesteş/bağlam ayrımı dahil: ör. `"ay!"` ünlemi veya `"iki ay"` takvim ayı Ay ikonunu tetiklemez; `"gül geç"` fiili Gül ikonunu tetiklemez).
  - **48 marka & model logosu** — Otomotiv (`Mercedes-Benz`, `BMW`, `Audi`, `Porsche`, `Ferrari`, `Lamborghini`, `Tesla`, `Rolls-Royce`, `Bentley`, `Bugatti`, `McLaren`, `Maserati`, `Mustang`, `Chevrolet`, `Dodge SRT`, `Volkswagen`, `Toyota/Supra`, `Honda/Moto`), Lüks Moda & Saat (`Nike`, `Adidas`, `Gucci`, `Louis Vuitton`, `Chanel`, `Dior`, `Prada`, `Balenciaga`, `Versace`, `YSL`, `Fendi`, `Supreme`, `Chrome Hearts`, `Jordan`, `Rolex`, `Audemars Piguet`, `Patek Philippe`, `Cartier`, `Omega`) ve Kültür/Teknoloji (`Apple`, `Spotify`, `YouTube`, `PlayStation`, `Red Bull`, `Hennessy`, `Starbucks`, `Crypto`, `NASA`, `F1`, `Ayyıldız`).
- **48 Göz Yormayan Animasyonlu Arka Plan Döngüsü** — Yazının okunabilirliğini bozmayan, `screen` karışım modlu 48 hafif arka plan hareket döngüsü (kıvılcım, yağmur, gözyaşı halkaları, kar, şimşek, aurora, ışık huzmeleri, kırılmalı prizma, ay tutulması, okyanus dalgası, duman, hiper-hız, EKG kalp atışı, radar, DNA sarmalı, 3D ufuk ızgarası, 35mm sinema şeridi vb.).
- **Parantez İçi `(Backing Vocal / Fısıltı)` Özel Katmanı** — Satır içindeki parantezli sözler ana vokalin yanında zarif italik fısıltı olarak görünür; tamamı parantezli satırlar sola/sağa açılan stereo yankı sahnesine dönüşür.
- **Spotify OAuth 2.0 PKCE + LRCLIB Canlı Arama** — Spotify hesabınızı bağlamadan da yerleşik vitrin parçalarıyla veya **Search Song** üzerinden herhangi bir gerçek şarkının senkron sözlerini aratıp tüm 16 modu hemen deneyebilirsiniz.
- **Visual Studio (`FX & Sync`)** — Kamera Lensi (`Close` / `50mm` / `Wide` / `Distant`), Geçiş Hızı (`Dreamy` / `Balanced` / `Snappy`), Yazı Boyutu, Hareket Yoğunluğu, Bloom, Arka Plan Opaklığı, Kadraj (`Full` / `16:9` / `4:3`), Senkron Kaydırma (`±3000ms`), OBS Temiz Mod (`H`) ve Otomatik Mod Döngüsü.

---

## Kurulum & Çalıştırma

### 1. Projeyi İndir ve Başlat

```bash
git clone https://github.com/kitsunesgh/lyra.git
cd lyra
npm install
npm run dev
```

Tarayıcınızda `http://127.0.0.1:5173` adresini açın. Demo vitrin parçalarıyla görselleştirici anında başlar.

### 2. Spotify Hesabını Bağla (Ücretsiz & Yerel)

1. [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) üzerinden yeni bir uygulama oluşturun (**Web API** seçeneğini işaretleyin).
2. Uygulama ayarlarındaki **Redirect URI** alanına birebir şu adresi ekleyin:
   ```text
   http://127.0.0.1:5173/callback
   ```
3. Oluşan **Client ID** değerini kopyalayın.
4. `lyra` içindeki **Connect Spotify** butonuna tıklayıp Client ID'nizi yapıştırın (veya `.env.example` dosyasını `.env` olarak kopyalayıp `VITE_SPOTIFY_CLIENT_ID` satırına yazın).
5. Spotify'da herhangi bir şarkı açın — `lyra` şarkıyı ve senkron sözlerini gerçek zamanlı yakalayacaktır.

> **Not:** Spotify yerel geliştirme için `localhost` yerine `127.0.0.1` loopback adresini zorunlu tutar. `vite.config.ts` varsayılan olarak `127.0.0.1:5173` üzerinde çalışacak şekilde ayarlanmıştır.

---

## Spotify Hız Limiti (HTTP 429) & Akıllı Kota Koruması

Spotify Web API, **Development Mode** uygulamaları için iki katmanlı hız/kota sınırı uygular:
1. **Kısa Vadeli Rate Limit:** Kayan **30 saniyelik** pencerede çok sık istek atıldığında devreye girer.
2. **Development Mode Kotası:** Spotify geliştirici **hesabına bağlı ortak kota havuzudur** (kesin sınır Spotify tarafından gizli tutulur ve aynı geliştirici hesabındaki tüm Development Mode uygulamaları aynı havuzu paylaşır). Limit aşıldığında Spotify `HTTP 429 Too Many Requests` ve saniye cinsinden bekleme süresi (`Retry-After`) döndürür; limit aktifken istek atmaya devam edilirse ceza süresi katlanarak uzayabilir.

`lyra`, **60 FPS görsel akıcılıktan ödün vermeden** Spotify kotasını korumak için çok katmanlı bir senkronizasyon motoru kullanır:

- **60 FPS Yerel İnterpolasyon (Sıfır Takılma):** Şarkının zaman çizgisi tarayıcıda `requestAnimationFrame` ile milisaniye hassasiyetinde hesaplanır. Söz geçişleri, harf-harf parlama, kamera yörüngeleri ve ritim efektleri API sorgu aralığından bağımsız olarak her zaman 60 FPS akıcılıkta çalışır.
- **Uyarlanabilir Akıllı Polling:**
  - Şarkı çalarken ortalama **10 saniyede bir** tek bir `/v1/me/player/currently-playing` isteği atar (dakikada yalnızca ~6 istek).
  - Şarkının bitimine `< 11 saniye` kaldığında bitiş anından **~450 ms sonrasına** hassas bir istek zamanlar; böylece yeni şarkı ve sözleri anında yakalanır.
  - Şarkı duraklatıldığında **15 sn**, aktif çalma yoksa kademeli **10 → 15 → 20 sn** aralığına geçer.
  - Lyra üzerinden *Sonraki / Önceki Şarkı* butonuna basıldığında ~650 ms sonra tek bir anlık senkron isteği ile yeni parça hemen yüklenir.
- **Arka Plan & Çoklu Sekme Koruması:** Sekme arka plandayken veya pencere küçültüldüğünde API istekleri **tamamen durdurulur** (`0` istek), sekmeye dönüldüğünde anında yeniden senkronlanır. Birden fazla `lyra` sekmesi açıksa son durum `BroadcastChannel` ve yerel önbellek üzerinden paylaşılır; mükerrer istek atılmaz.
- **Profil Önbelleği & Otomatik 429 Devre Kesici:** `/v1/me` profil bilgisi 12 saat önbelleklenir. Herhangi bir `429` yanıtı geldiğinde `Retry-After` süresi `localStorage` üzerinde kalıcı olarak korunur; art arda hata veya uzun ceza durumunda ceza süresinin uzamaması için otomatik istekler **tamamen durdurulur** ve ekranda manuel **"Şimdi Tekrar Dene"** / **"Demo Moduna Geç"** seçenekleri gösterilir.

> **İpucu:** Başka bir uygulama nedeniyle Spotify hesabınızda zaten `429` cezası varsa, tarayıcıda `F12 → Network → currently-playing → Response headers` içindeki `retry-after` (saniye) değerini kontrol edip süre dolana kadar `lyra`'yı yerleşik demolar veya **Search Song (LRCLIB)** ile Spotify API kullanmadan deneyimleyebilirsiniz.

---

## Klavye Kısayolları

| Tuş | İşlev |
| :---: | :--- |
| `1`–`9`, `0`, `Q`–`Y` | 16 kinetik görsel mod arasında anında geçiş |
| `Space` | Oynat / Duraklat |
| `H` | Temiz / OBS Modu (tüm arayüz kontrollerini gizle / göster) |
| `A` | Kadraj değiştir (`Full` → `16:9` → `4:3`) |
| `[` / `]` | Şarkı sözü senkronunu `-100ms` / `+100ms` kaydır |
| `F` | Tam ekran aç / kapat |

---

## Teknoloji Yığını

- **React 19 + TypeScript + Vite 6**
- **Spotify Web API** (Authorization Code Flow + PKCE)
- **LRCLIB API** (Açık senkron LRC şarkı sözü veritabanı)
- **CSS3 3D Transforms, SVG Filtreleri & HTML5 Canvas**

---

## Lisans

MIT — detaylar için [LICENSE](./LICENSE) dosyasına bakın.
