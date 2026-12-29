# DESIGN.md — Azriel Aria Portfolio Design System

**Versi:** `2.8` (*Streamlined 4-Section Editorial Architecture · Calm Bromo Intro · Stacking Karya Pilihan · Archival Ornaments*)  
**Situs Live:** [https://azrielaria.github.io/port/](https://azrielaria.github.io/port/)  
**Pemilik:** Azriel Aria Wirata Nugraha — Web Developer, UI/UX & Otomasi Python (Surabaya, Indonesia)  
**Kontak Resmi:** `azrielariawn@gmail.com` · WhatsApp `+62 851-6311-4969` · [GitHub](https://github.com/AzrielAria)

---

## 1. Arah Desain & Identitas Visual

Portofolio ini memadukan **estetika editorial cetak-digital minimalis** yang terinspirasi seni cukil/ukiran (*intaglio / woodcut*) Gunung Bromo dengan prinsip **kejujuran teknis (*Evidence before Decoration*)**. Setiap elemen dekoratif berfungsi sebagai bingkai arsip cetak yang selaras — bukan efek neon atau template SaaS generik.

### Prinsip Utama
1. **Bukti di atas dekorasi:** Setiap klaim proyek ditopang konteks verifikasi nyata (jumlah tes otomatis Vitest, angka teramati lengkap dengan penyebut di proyek terkait, sandbox interaktif di browser, studi kasus, dan audit on-chain).
2. **Irama warna pita tanpa tabrakan (*Band Rhythm*):** Alur baca ringkas tanpa informasi berlebih, dibangun dari pergantian latar hangat dan gelap secara selang-seling sehingga tidak pernah ada dua bagian bersebelahan dengan warna dasar yang sama:
   `Hero (Crimson Bromo)` → `Pita Ringkasan (Warm Ink)` → `01 Tentang Saya (Sand)` → `02 Karya Pilihan (Ivory)` → `03 Layanan Inti (Warm Ink)` → `04 Kontak (Crimson)` → `Footer (Warm Ink)`.
3. **Kohesi visual dari pembuka hingga penutup:** Siluet Gunung Bromo ukir, cincin matahari, awan Mega Mendung, dan monogram geometris `A` hadir konsisten dari layar intro hingga ornamen garis tipis di sekeliling halaman.
4. **Identitas inti yang wajib dipertahankan:**
   - Palet **Macedonian Crimson, Camel, Ivory, Sand, dan Warm Ink**.
   - **Monogram geometris `A`** datar tanpa gradien/glow (chevron Ivory/Crimson dengan palang miring Camel `#C19A6B`).
   - **Calm Minimal Engraved SVG Mount Bromo Intro** (gunung berarsir, matahari, logo `A`, `AZRIEL ARIA`, dan tombol `Get Started`).
   - **Display `Karya pilihan` berupa 4 lembar editorial berwarna bertumpuk (`position: sticky`)** saat di-scroll di desktop maupun HP.

---

## 2. Sistem Warna & Design Tokens

Seluruh token utama didefinisikan terpusat di `assets/tokens.css`.

### 2.1 Warna Inti & Permukaan
| Token CSS | Nilai | Peran & Penggunaan |
| --- | --- | --- |
| `--crimson` | `#8E1B2C` | Aksen merek utama: label seksi, tautan aktif, tombol utama, filter aktif, pita `04 Kontak`, dan monogram `A` pada header saat digulir |
| `--crimson-deep` / `--crimson-hover` | `#6C1321` / `#731422` | Hover tombol Crimson, latar lembar proyek `GOVOTE`, bayangan keterbacaan Hero (`.bromo-shade`), dan teks tombol Ivory |
| `--camel` | `#C19A6B` | Aksen sekunder, garis fokus `:focus-visible`, palang diagonal monogram `A`, latar lembar proyek `KRONIK`, dan garis ukir ornamen |
| `--camel-gold` | `#E5C59F` | Kicker, nomor, tag `◇`, dan aksen garis pada latar gelap (`Warm Ink`) |
| `--hero-gold` | `#E9C294` | Garis progres gulir atas, tautan aktif header di Hero, dan kicker/label pada latar `Crimson` |
| `--ivory` | `#F7F2E9` | Kanvas utama terang (`02 Karya pilihan`) serta teks terang di latar gelap |
| `--sand` | `#EFE9DC` | Kanvas sekunder hangat (`01 Tentang saya`) — serta `#EFE8DA` untuk lembar proyek `Next Editorial AI Starter Kit` |
| `--surface` | `#FCF9F4` | Kartu `Dossier Singkat`, kartu `Mulai percakapan singkat`, dan modal ringkasan proyek |
| `--ink` | `#1E1714` | Teks utama di latar terang, pita ringkasan, pita `03 Layanan Inti`, lembar proyek `LEDGERGUARD`, dan Footer |
| `--ink-surface` | `#2A211D` | Permukaan 3 kartu layanan `03 Layanan Inti` (`rgba(42, 33, 29, 0.65)`) |
| `--muted` | `#584D46` | Teks deskripsi, keterangan sekunder, dan metadata di atas latar terang |
| `--rule` | `#DFD5C5` | Garis pemisah tipis `1px` (*hairline*) di atas `Ivory` dan `Sand` |
| `--rule-ink` | `#594337` | Garis pemisah tipis `1px` di atas latar gelap `Warm Ink` |

### 2.2 Tema 4 Lembar Bertumpuk `Karya pilihan` (`#featuredGrid .work-card`)
Setiap proyek utama tampil sebagai lembar folio berwarna utuh yang saling menumpuk saat digulir:

| Urutan | Proyek | Latar (`--bg`) | Teks (`--fg`) | Border Lembar (`--sheet-border`) |
| --- | --- | --- | --- | --- |
| `01` (`4n+1`) | **GOVOTE** | `#731422` (Deep Crimson) | `#F7F2E9` (Ivory) | `rgba(247, 242, 233, 0.14)` |
| `02` (`4n+2`) | **LEDGERGUARD** | `#1E1714` (Warm Ink) | `#F7F2E9` (Ivory) | `rgba(193, 154, 107, 0.22)` |
| `03` (`4n+3`) | **KRONIK** | `#C19A6B` (Camel) | `#1E1714` (Warm Ink) | `rgba(30, 23, 20, 0.14)` |
| `04` (`4n`) | **Next Editorial AI Starter Kit** | `#EFE8DA` (Sand) | `#1E1714` (Warm Ink) | `rgba(30, 23, 20, 0.16)` |

### 2.3 Warna Status Semantik (Studi Kasus & Sandbox)
- **Teruji / Lolos (`--success`):** Teks `#195134`, Latar `#E9F2EC`, Border `#BCD8C6`
- **Peringatan / Rencana (`--warning`):** Teks `#6B4D25`, Latar `#F4EDE1`, Border `#DECAA8`
- **Bahaya / Diblokir (`--danger`):** Teks `#7C1524`, Latar `#F5E6E8`, Border `#DFB7BE`

---

## 3. Tipografi

Menggunakan **maksimal 2 keluarga Google Web Fonts** ditambah monospace sistem native agar cepat dimuat, tajam, dan hemat bandwidth:

- **Editorial Display & Headings (`--font-serif`):** `'Newsreader', Georgia, 'Times New Roman', serif` (`400`, `500`, `italic 300/400`)
- **UI & Body (`--font-sans`):** `'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', sans-serif` (`400`, `500`, `600`, `700`)
- **Technical Labels & Evidence (`--font-mono`):** `ui-monospace, 'Cascadia Mono', 'SFMono-Regular', Menlo, Consolas, monospace`

### Skala Tipografi Aktual (`assets/main.css`)
| Elemen | Font | Ukuran | Line-Height | Tracking |
| --- | --- | --- | --- | --- |
| Intro Brand (`AZRIEL ARIA`) | Newsreader `400` Uppercase | `clamp(28px, 3.4vw, 46px)` | `1.00` | `0.22em` (`0.16em` mobile) |
| Hero Title (`h1`) | Newsreader `400` + Italic `<em>` | `clamp(2.65rem, 6.2vw, 5.2rem)` | `1.01` | `-0.03em` |
| Section Heading (`h2`) | Newsreader `400` | `clamp(1.9rem, 3.6vw, 3rem)` | `1.08` | `-0.03em` |
| Stacking Project Title (`.work-title`) | Newsreader `400` | `clamp(26px, 4.1vw, 56px)` | `1.05` | `-0.025em` |
| Contact Heading (`04`) | Newsreader `400` + Italic | `clamp(2.1rem, 3.8vw, 3rem)` | `1.08` | `-0.03em` |
| Evidence Value & Bento Title | Newsreader `400` | `clamp(1.5rem, 2.2vw, 1.85rem)` / `26px` | `1.20` | `-0.02em` |
| Dossier & Quick Contact Title | Newsreader `400` | `22px` / `28px` | `1.20` | `0` |
| Body Copy | Plus Jakarta Sans `400` | `14.5px`–`16.5px` (`14px` di kartu proyek HP) | `1.56`–`1.70` | `0` |
| Section Kicker / Mono Metadata | System Mono `400` | `12px`–`13.5px` (**minimum absolut `12px`**) | `1.50` | `0.04em`–`0.08em` |

### Aturan Tipografi
- Semua heading menerapkan `text-wrap: balance;`, semua paragraf menerapkan `text-wrap: pretty;`.
- Seluruh angka metrik, jumlah tes, dan nomor tahap memakai `font-variant-numeric: tabular-nums;`.
- Tidak ada ukuran font di bawah `12px` di seluruh stylesheet.

---

## 4. Tata Letak, Grid & Arsitektur Informasi

### Skala Spasi (`assets/tokens.css`)
Menggunakan kelipatan konsisten `4px` / `8px`: `4px`, `8px`, `12px`, `16px`, `24px`, `32px`, `48px`, `64px`, `84px`, `96px`.

### Container & Breakpoint
- **Lebar maksimal kontainer:** `1288px` (`padding-inline`: `20px` mobile, `24px` pada `>= 640px`, `32px` pada `>= 1024px`).
- **Padding vertikal seksi (`.sec-pad`):** `64px` (mobile) / `84px` (desktop `>= 1024px`), `scroll-margin-top: 64px`.
- **Viewport uji standar:** `360px` (HP kecil), `390px` (HP standar), `768px` (Tablet), `1024px` (Laptop), `1440px` (Desktop).

### Urutan Seksi Homepage (`index.html`, v2.8 — Ringkas 4 Seksi Utama)
Navigasi diringkas menjadi **4 tautan inti**: `Tentang`, `Karya Pilihan`, `Layanan`, `Kontak` (+ tombol `Hubungi saya ↗`). Seksi Proses, Eksperimen/Journal, dan FAQ ditiadakan dari beranda agar halaman utama fokus, cepat dipindai, dan bebas *information overload* (halaman studi kasus, journal, dan demo tetap tersedia langsung melalui tautan proyek/repositori).

1. **Intro & Hero (`#beranda`)** — Latar gradien fajar Gunung Bromo ukir (`#4d0d18` → `#8E1B2C` → `#a4503f`), headline `Web Developer & Otomasi Python` (tanpa kicker atas dan tanpa baris pill), perkenalan 1 kalimat singkat, CTA `Lihat karya pilihan ↓`, `Konsultasi proyek ↗`, dan `↺ Putar intro`.
2. **Pita Ringkasan Terverifikasi (`.evidence-strip`, Warm Ink)** — Grid 2×2 (mobile) / 4 kolom (desktop) dengan tag `◇`:
   - `◇ PRODUK LIVE` — **4 proyek** (*GOVOTE, LedgerGuard, KRONIK & Starter Kit*)
   - `◇ AUTOMATED TEST` — **50 tes** (*Suite otomatis Vitest: 28 + 17 + 5*)
   - `◇ IDEMPOTENCY` — **0 duplikat** (*Tagihan ganda pada uji paralel LedgerGuard*)
   - `◇ SANDBOX & LAB` — **4 demo aktif** (*Uji langsung di browser tanpa setup*)
3. **`01 / TENTANG SAYA` (`#tentang`, Sand)** — Split 2 kolom: heading *"Fokus pada web yang cepat, rapi, dan terbukti bekerja."* + bio 1 kalimat + tombol `GitHub ↗` & `Hubungi saya →` di kiri; 1 kartu **`Dossier Singkat`** (`• TERSEDIA UNTUK PROYEK`, 3 meta ringkas `DOMISILI / FOKUS UTAMA / STANDAR RILIS`, dan 3 pilar bernomor `01–03`) di kanan.
4. **`02 / PROYEK — Karya pilihan` (`#proyek`, Ivory)** — Filter kategori (`Semua`, `Web`, `UI/UX`, `Python`) + 4 lembar proyek berwarna (`01 / WEB & ON-CHAIN` → `04 / STARTER KIT & SECURITY`) yang menumpuk *sticky* saat di-scroll (HP & desktop) + modal ringkasan cepat.
5. **`03 / LAYANAN INTI — Yang bisa saya bantu` (`#layanan`, Warm Ink)** — Grid **3 kolom sejajar** (`01 · WEB DEVELOPMENT`, `02 · UI/UX & DESIGN SYSTEM`, `03 · OTOMASI PYTHON`) dengan deskripsi padat 2 baris.
6. **`04 / KONTAK — Mari bahas proyek Anda.` (`#kontak`, Crimson)** — Deskripsi singkat + `Email: azrielariawn@gmail.com` & `WhatsApp: +62 851-6311-4969` di kiri; kartu ringkas **`Mulai percakapan singkat`** (`#FCF9F4`, tanpa formulir panjang) dengan 2 aksi langsung `Kirim ke WhatsApp ↗` dan `Draft Email ↗` di kanan.
7. **Footer (Warm Ink)** — Monogram `A Azriel Aria · Surabaya, Indonesia` di kiri dan `GitHub ↗` di kanan.

---

## 5. Sistem Ornamen Ukir Bromo & Arsip Cetak

Agar kanvas terang maupun gelap terasa hidup dan berkarakter tanpa menjadi ramai, setiap seksi dibingkai sistem ornamen terpadu:

1. **Tekstur Kertas Titik Halus (*Micro Dot-Grain*):** Pola `radial-gradient` `1px` berjarak `28px–32px` pada opacity `5.5%–8%` di `.band-ivory`, `.band-sand`, `.band-ink`, dan `.band-crimson`.
2. **Rel Margin Arsip Desktop (`>= 1360px`):** Garis vertikal halus `1px` di tepi kiri-kanan luar kontainer (`1344px`) dengan gradasi memudar di ujung atas dan bawah.
3. **Medali Pemisah Seksi (`.band-medallion`):** 4 medali bundar `34×34px` berposisi tepat di garis sambungan tengah antar-seksi (`#tentang`, `#proyek`, `#layanan`, `#kontak`), berisi ikon garis tipis monogram `A`, bintang kompas `✦`, atau belah ketupat `◇`.
4. **Tanda Sudut Cetak (`.orn-tick`):** 4 siku registrasi cetak `18×18px` di empat sudut tiap seksi pada tablet/desktop (disembunyikan di `< 768px`).
5. **8 Ilustrasi SVG Ukiran Garis Halus (`.ornament-layer`):**
   - Dibungkus dalam `<div class="ornament-layer" aria-hidden="true">` dengan `position: absolute; inset: 0; overflow: clip; pointer-events: none; z-index: 0;` — **tidak pernah** memasang `overflow: hidden` pada `<section>` agar `position: sticky` tetap bekerja sempurna.
   - Opacity dibatasi lembut (`0.12–0.16`, turun ke `0.08` di mobile) di bawah konten (`z-index: 2`):
     - `#tentang`: stempel guilloché monogram `A` + sudut filigri belah ketupat.
     - `#proyek`: kompas matahari ukir + kontur Mega Mendung.
     - `#layanan`: awan Mega Mendung emas + siluet garis punggung Bromo.
     - `#kontak`: siluet ukir Gunung Bromo & sinar fajar (mengikat kembali tema visual pembuka situs).

---

## 6. Spesifikasi Komponen Kunci

### 6.1 Sticky Header Adaptif 3 State (`.site-header`)
- **Pra-Masuk (Intro):** Transparan penuh; teks navigasi tersembunyi (`.nav-reveal`) sehingga hanya monogram `#headerLogoMark` yang tampil besar di tengah matahari.
- **Masuk di Atas Hero (`.is-entered`):** Latar kaca Crimson lembut `rgba(115, 20, 34, 0.62)` + `backdrop-filter: blur(12px)`, tinggi `74px`, teks Ivory, tombol pill `Hubungi saya ↗` Ivory.
- **Digulir Melewati Hero (`.scrolled`):** Menyusut ke `64px`, berubah menjadi **frosted Warm Ivory** `rgba(247, 242, 233, 0.88)` + `backdrop-filter: blur(16px) saturate(140%)`, border `rgba(223, 213, 197, 0.9)`, logo chevron `A` menjadi Crimson `#8E1B2C`, teks navigasi Warm Ink `#1E1714`, indikator aktif Crimson, dan tombol pill menjadi Crimson.

### 6.2 Lembar Bertumpuk `Karya pilihan` (`#featuredGrid .work-card`)
- **Desktop (`>= 900px`):** Grid 2 kolom `5fr : 7fr`, `position: sticky` dengan offset kaskade `top: 78px / 90px / 102px / 114px`, tinggi `min-height: clamp(470px, calc(100svh - 148px), 600px)`, `margin-bottom: 9vh` (`0` pada kartu terakhir). Screenshot (`.shot-wrap`) menempel rapat ke tepi kanan-bawah dengan `border-radius: 12px 0 0 0`.
- **Mobile (`< 900px`):** Tetap menggunakan `position: -webkit-sticky; position: sticky;` dengan offset kaskade `top: 70px / 80px / 90px / 100px`, `z-index: 1–4`, `min-height: 484px`, `margin-bottom: 10vh`, tangkapan layar di atas (`order: -1`, `loading="eager" decoding="sync"` agar bebas kedip putih saat swipe cepat).
- **Interaksi:** Klik tangkapan layar membuka modal ringkasan cepat (`#projectModal`), klik tombol bundar `↗` membuka demo/situs live, dan footer lembar memuat bukti terverifikasi + tautan `Studi kasus →` / `Uji sandbox & studi kasus →` + `GitHub ↗` / `Audit on-chain ↗`.

### 6.3 Kartu Ringkas Beranda (`Dossier Singkat`, `Layanan Inti 3 Kolom`, `Kontak Cepat`)
- **`Dossier Singkat` (`.dossier-card`):** 1 kartu `#FCF9F4` ber-border `1px solid var(--rule)` (`radius 14px`) yang merangkum status `• TERSEDIA UNTUK PROYEK`, grid 3 kolom meta (`DOMISILI`, `FOKUS UTAMA`, `STANDAR RILIS`), serta 3 pilar bernomor `01–03`.
- **`03 / LAYANAN INTI` (`.bento-services-3`):** Grid 3 kolom sejajar pada `>= 1024px` (2 kolom tablet, 1 kolom mobile) di atas latar gelap `Warm Ink` dengan permukaan kartu `rgba(42, 33, 29, 0.65)`.
- **`Mulai percakapan singkat` (`.contact-quick-card`):** Kartu `#FCF9F4` ringkas tanpa input formulir panjang — langsung menyediakan tautan `Kirim ke WhatsApp ↗` (pesan sapaan terisi otomatis) dan `Draft Email ↗` (`mailto:azrielariawn@gmail.com`).

### 6.4 Template Studi Kasus, Sandbox & Journal (`assets/case-study.css`)
- Digunakan bersama oleh `projects/{govote,ledgerguard,kronik,starter-kit}.html` dan `journal/mencegah-tagihan-ganda-ledgerguard.html`.
- Mencakup header gelap tipis `← Semua proyek`, `meta-strip` 4 kolom, TOC sticky 2 kolom, diagram arsitektur SVG, artefak proses asli GOVOTE (`ERD` & `DFD`), kartu keputusan teknis, seksi *Yang gagal dan kubetulkan*, serta 2 sandbox interaktif langsung di browser pada `projects/starter-kit.html` (**SSRF URL Guard Tester** & **Sliding-Window Rate Limiter Tester**).

---

## 7. Sistem Intro & Gerakan (Desktop & Mobile)

### 7.1 Calm Minimal Engraved SVG Mount Bromo Intro (`assets/intro-bromo.js`)
- Dibangun 100% dari **SVG vektor prosedural ringan** (tanpa video MP4 dan tanpa CDN Three.js): punggung Gunung Bromo 3 lapis dengan arsiran lereng `stroke-dashoffset`, matahari terbit bercincin tipis, kabut, asap kawah, dan siluet cemara (bintang, burung, awan, dan sinar matahari disembunyikan khusus pada mode intro tenang).
- **Logo `A` Vektor Tajam:** `#headerLogoMark` diposisikan tepat di pusat matahari memakai `scene.getScreenCTM()` dan transformasi 2D murni (`translate(...) scale(...)`, tanpa `will-change: transform`) agar tetap tajam tanpa pikselasi saat membesar.
- **Transisi Masuk (`Get Started` / `Enter`):** Logo `A` meluncur mulus (`transform 1.6s cubic-bezier(.7,0,.2,1)`) ke pojok kiri atas navbar, `#bromoWorld` bergeser ke kanan (`370px` desktop / `120px` mobile), `.bromo-shade` memudar masuk, konten Hero tampil berurutan, dan scroll halaman terbuka.
- **Kontrol & Fallback:** Tersedia `Lewati intro →`, tombol `Esc`, `↺ Putar intro`, persistensi sesi `sessionStorage` (`azriel_bromo_intro_seen`), parameter `?intro=1` / `?skip=1`, serta auto-skip penuh untuk `prefers-reduced-motion: reduce`.

### 7.2 Animasi Scroll Mobile & Desktop (`GSAP 3.12` + `ScrollTrigger` + `Lenis`)
- **Desktop (`pointer: fine`):** Single-loop `Lenis` (`autoRaf: false`) dihubungkan ke `gsap.ticker` dengan `gsap.ticker.lagSmoothing(0)` dan `lenis.on('scroll', ScrollTrigger.update)`.
- **Mobile (`pointer: coarse`):** Menggunakan **native touch momentum scroll** (tanpa intersepsi Lenis) + `ScrollTrigger.config({ ignoreMobileResize: true })` agar naik-turunnya address bar browser HP tidak memutus animasi, ditambah refresh `ScrollTrigger` setelah intro selesai.
- **Animasi Kedalaman Kartu Bertumpuk:** Setiap lembar `Karya pilihan` mengecil halus (`scale: 1 → 0.945`, `transform-origin: center top`, `scrub: true`) saat lembar berikutnya naik menimpanya — aktif mulus di HP maupun desktop dan terikat ulang otomatis ketika filter kategori diklik.
- **Lifecycle:** Semua animasi dibungkus `gsap.context()` dan dibersihkan (`revert`) pada event `pagehide`.

---

## 8. Aksesibilitas, Performa & Aturan Penjagaan Kualitas

- **Target sentuh:** Semua tombol, filter, tautan aksi kartu proyek, menu mobile, dan panah bundar memiliki ukuran minimal `44×44px` (`50px` untuk tombol `Get Started`).
- **Aksesibilitas:** `.skip-link`, `:focus-visible` `2px solid var(--camel)` (`offset: 3px`), `aria-pressed` pada filter, `aria-expanded` pada drawer mobile, `aria-hidden="true"` pada seluruh ornamen, dan modal yang mengembalikan fokus ke tombol pemicu saat ditutup (`Escape` / klik luar / `✕`).
- **Media & Cache:** Screenshot proyek disajikan via `<picture>` (WebP prioritas + fallback JPG) dengan atribut `width`/`height` eksplisit (zero CLS), serta query string versi (`?v=20261229c`) pada CSS/JS inti agar pembaruan langsung terbaca di browser HP tanpa tersangkut cache.
- **Mode Cetak (`@media print`):** Menyembunyikan header, overlay intro, tombol kembali ke atas, progress bar, dan modal.

### Larangan Desain (*Anti-AI-Slop Guardrails*)
- **Jangan** menambahkan marquee berjalan terus-menerus, efek *neon glow* / *drop-shadow* warna mencolok, atau kartu berulang tanpa hierarki.
- **Jangan** memasang `overflow: hidden` pada `<section>` atau ancestor `#featuredGrid` (selalu gunakan `.ornament-layer { overflow: clip }`) agar `position: sticky` tidak rusak.
- **Jangan** menampilkan klaim metrik tanpa sumber/penyebut atau mengklaim tes unit otomatis sebagai *Security Audit* formal.

---

## 9. Peta Berkas Utama (Produksi)

```text
portfolio/
├── index.html                           # Homepage v2.8 (Calm Bromo Intro, 4 seksi utama, ornamen, modal)
├── DESIGN.md                            # Dokumen sistem desain ini
├── assets/
│   ├── tokens.css                       # CSS custom properties (warna, spasi, tipografi, easing)
│   ├── main.css                         # Stylesheet homepage, intro tenang, sticky works, ornamen
│   ├── case-study.css                   # Stylesheet bersama studi kasus, sandbox & journal
│   ├── intro-bromo.js                   # Generator SVG Gunung Bromo ukir & kontroler logo A
│   ├── favicon.svg                      # Monogram geometris A (Crimson + Ivory + Camel)
│   └── projects/                        # Screenshot WebP/JPG proyek, lab & diagram asli GOVOTE
├── projects/
│   ├── govote.html                      # Studi kasus GOVOTE (ERD/DFD asli & bukti on-chain)
│   ├── ledgerguard.html                 # Studi kasus LEDGERGUARD (idempotency, HMAC & DLQ)
│   ├── kronik.html                      # Studi kasus KRONIK (Hybrid RRF & Tepi Bukti)
│   └── starter-kit.html                 # Studi kasus + 2 sandbox langsung (SSRF Guard & Rate Limit)
├── journal/
│   └── mencegah-tagihan-ganda-ledgerguard.html
└── demos/
    ├── photobooth/index.html            # Demo WebRTC + Canvas API + Mode Demo instan
    ├── landing-umkm/index.html          # Demo Kopi Seduh Nusantara + kalkulator pesanan WA
    ├── katalog-inventaris/index.html    # Demo Inventaris UMKM (CRUD stok + ekspor CSV)
    └── python-automation/index.html     # Demo simulator pembersih data katalog + ekspor CSV
```
