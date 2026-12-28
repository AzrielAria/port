# DESIGN.md — Azriel Aria Portfolio Design System

**Versi:** `2.2` (Selaras dengan Figma `Azriel Aria — Portofolio 02` + penyempurnaan *Frosted Header* & *Soft Mat Frames*)  
**Situs Live:** [https://azrielaria.github.io/port/](https://azrielaria.github.io/port/)  
**Pemilik:** Azriel Aria Wirata Nugraha — Web Developer, UI/UX & Otomasi Python (Surabaya, Indonesia)

---

## 1. Arah Desain & Identitas Visual

Portofolio ini menggabungkan **estetika editorial cetak-digital minimalis** dengan **kejujuran teknis (*Evidence before Decoration*)**. Tampilan dijaga agar tenang, terstruktur, dan berkarakter pribadi — bukan template SaaS generik.

### Prinsip Utama
1. **Bukti di atas dekorasi:** Setiap klaim proyek disertai konteks verifikasi nyata (jumlah tes otomatis, angka teramati dengan penyebut, tautan studi kasus, atau audit on-chain) tepat di dekat karyanya.
2. **Kontras antar-pita (*Band Rhythm*):** Hierarki halaman dibangun lewat pergantian warna latar hangat dan gelap (`Crimson` → `Ivory` → `Sand` → `Ivory` → `Warm Ink` → `Ivory` → `Sand` → `Crimson` → `Warm Ink`) serta garis pemisah tipis `1px` (*hairline*), bukan kotak-kotak berbayangan tebal.
3. **Aksen tertahan:** Warna merek utama digunakan secara selektif (label seksi, tautan aktif, tombol utama, dan Hero) agar tangkapan layar proyek tetap menjadi pusat perhatian tanpa tabrakan warna.
4. **Identitas khas yang wajib dipertahankan:**
   - Palet **Macedonian Crimson, Camel, Ivory, Sand, dan Warm Ink**.
   - **Monogram geometris `A`** (chevron Ivory/Crimson dengan palang diagonal Camel `#C8A274`).
   - **Ilustrasi cukil kayu Gunung Bromo** pada Hero.
   - **3D Welcome Gate** bertekstur keramik *matte* + kuningan Camel yang terbuka hingga pengunjung menekan `Get Started →`.

---

## 2. Sistem Warna & Design Tokens

Seluruh token warna didefinisikan terpusat di `assets/tokens.css`.

### 2.1 Warna Inti & Permukaan
| Token CSS | Nilai | Peran & Penggunaan |
| --- | --- | --- |
| `--crimson` | `#8E1B2C` | Aksen merek utama: label seksi, tautan, tombol submit, filter aktif, pita Kontak (`07`), monogram `A` saat header digulir |
| `--crimson-deep` / `--crimson-hover` | `#731422` | Latar dasar Hero, teks tombol Ivory di Hero, state hover tombol Crimson |
| `--camel` | `#C19A6B` | Aksen sekunder, garis fokus `:focus-visible`, palang diagonal monogram `A` (`#C8A274`) |
| `--camel-gold` | `#E5C59F` | Kicker, nomor urut (`01`–`03`), dan catatan kaki di atas latar gelap (`Warm Ink` & `Crimson`) |
| `--hero-gold` | `#E9C294` | Kicker Hero, garis aksen kiri kicker, dan indikator progres gulir atas |
| `--ivory` | `#F7F2E9` | Kanvas utama terang (`01 Karya pilihan`, `03 Tentang saya`, `05 Alur kerja`) dan teks terang di atas latar gelap |
| `--sand` | `#EFE8DA` | Permukaan pembeda sekunder (`02 Eksperimen & prototipe`, `06 FAQ`) |
| `--surface` | `#FFFDF8` | Permukaan kartu formulir (`Formulir pesan`), modal ringkasan cepat, dan kotak kutipan studi kasus |
| `--ink` | `#1E1714` | Teks utama di latar terang, pita gelap `04 Layanan`, dan Footer (`Kaki halaman`) |
| `--muted` | `#5A4D46` | Teks deskripsi, metadata, dan keterangan sekunder di latar terang |
| `--rule` | `#D9CBB3` | Garis pemisah tipis `1px` (*hairline*) di atas `Ivory` dan `Sand` |
| `--rule-ink` | `#594337` | Garis pemisah tipis `1px` di atas latar gelap `Warm Ink` |

### 2.2 Sapuan Bingkai Proyek (*Soft Editorial Mat Frames*)
Bingkai screenshot pada `01 Karya pilihan` menggunakan sapuan warna ber-opacity rendah agar tidak menabrak warna antarmuka tiap aplikasi:

| Proyek | Token Background | Token Border | Hover Background |
| --- | --- | --- | --- |
| **KRONIK** | `rgba(142, 27, 44, 0.08)` | `rgba(142, 27, 44, 0.15)` | `rgba(142, 27, 44, 0.12)` |
| **GOVOTE** | `rgba(193, 154, 107, 0.14)` | `rgba(193, 154, 107, 0.24)` | `rgba(193, 154, 107, 0.20)` |
| **LEDGERGUARD** | `rgba(168, 138, 102, 0.11)` | `rgba(168, 138, 102, 0.21)` | `rgba(168, 138, 102, 0.17)` |
| **Starter Kit** | `rgba(30, 23, 20, 0.06)` | `rgba(30, 23, 20, 0.13)` | `rgba(30, 23, 20, 0.10)` |

### 2.3 Warna Status Semantik (Halaman Studi Kasus)
- **Teruji (*Success*):** Teks `#195134`, Latar `#E9F2EC`, Border `#BCD8C6`
- **Teramati (*Observed / Crimson*):** Teks `#7C1524`, Latar `#F5E6E8`, Border `#DFB7BE`
- **Rencana (*Planned / Warning*):** Teks `#6B4D25`, Latar `#F4EDE1`, Border `#DECAA8`

---

## 3. Tipografi

Menggunakan **maksimal 2 keluarga Google Web Fonts** ditambah monospace sistem native agar cepat dimuat dan konsisten lintas perangkat:

- **Editorial Display & Headings (`--font-serif`):** `'Newsreader', Georgia, 'Times New Roman', serif` (Regular `400`, Medium `500`, Italic `400`)
- **UI & Body (`--font-sans`):** `'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', sans-serif` (Regular `400`, Medium `500`, SemiBold `600`, Bold `700`)
- **Technical Labels & Evidence (`--font-mono`):** `ui-monospace, 'Cascadia Mono', 'SFMono-Regular', Menlo, Consolas, monospace`

### Skala Tipografi
| Elemen | Font | Ukuran | Line-Height | Tracking |
| --- | --- | --- | --- | --- |
| Hero Title Baris 1 | Newsreader `400` | `clamp(2.65rem, 7.1vw, 6.4rem)` | `1.02` | `-0.04em` |
| Hero Title Baris 2 (`<em>`) | Newsreader Italic `400` | `0.945em` | `1.05` | `-0.04em` |
| Section Heading (`h2`) | Newsreader `400` | `clamp(2.35rem, 4.6vw, 4.25rem)` | `1.06` | `-0.04em` |
| Contact Display (`07`) | Newsreader `400` + Italic | `clamp(2.65rem, 5.4vw, 4.95rem)` | `1.01` | `-0.04em` |
| Service Row Name | Newsreader `400` | `clamp(1.75rem, 3.1vw, 2.68rem)` | `1.20` | `-0.03em` |
| Process Step Number | Newsreader Italic `400` | `46px` | `1.06` | `-0.04em` |
| Project Card Title | Plus Jakarta Sans `700` | `clamp(22px, 2.2vw, 30px)` | `1.25` | `-0.03em` |
| Lab / Skill Heading | Plus Jakarta Sans `700` | `20px` | `1.40` | `-0.03em` |
| Body Copy | Plus Jakarta Sans `400` | `15px`–`16px` (`18px` di Hero/Kontak) | `1.62`–`1.68` | `0` |
| Section Kicker & Stack | System Mono `400` | `13px` (`12px` minimum absolut) | `1.50` | `0.06em`–`0.08em` |

### Aturan Penulisan Tipografi
- Semua heading menerapkan `text-wrap: balance;` dan paragraf menerapkan `text-wrap: pretty;`.
- Semua angka metrik dan data verifikasi menggunakan `font-variant-numeric: tabular-nums;`.
- Tidak ada teks di bawah `12px` di seluruh situs.

---

## 4. Tata Letak, Grid & Skala Spasi

### Skala Spasi (`assets/tokens.css`)
Menggunakan kelipatan `4px`/`8px`: `4px`, `8px`, `12px`, `16px`, `24px`, `32px`, `48px`, `64px`, `96px`.

### Container & Breakpoint Responsif
- **Measure desktop:** `1240px` di dalam kanvas `1440px` (`padding-inline: 100px` pada `>= 1400px`, `40px` pada `>= 1280px`, `32px` pada `>= 640px`, `20px` pada mobile).
- **Padding vertikal seksi:** `64px` (mobile) / `82px` (desktop `>= 768px`).
- **5 Viewport Uji Wajib:** `360px` (Small Mobile), `390px` (Mobile), `768px` (Tablet), `1024px` (Laptop), `1440px` (Desktop).

### Urutan Seksi Homepage (`index.html`)
1. **Hero (`#beranda`)** — Latar ilustrasi Gunung Bromo + gradient scrim Crimson kiri-ke-kanan, navigasi 5 tautan (`Proyek`, `Tentang`, `Layanan`, `Alur kerja`, `FAQ`), CTA `Konsultasi proyek ↗` & `Lihat karya ↓`, serta tombol kecil `↺ Putar intro 3D`.
2. **01 / PROYEK — `Karya pilihan` (`#proyek`, Ivory)** — Filter pill (`Semua`, `Web`, `UI/UX`, `Python`) + grid 2×2 proyek utama (`KRONIK`, `GOVOTE`, `LEDGERGUARD`, `Next Editorial AI Starter Kit`).
3. **02 / LAB — `Eksperimen & prototipe` (`#lab`, Sand)** — Grid 4 kolom (`Web Photobooth`, `Kopi Seduh Nusantara`, `Inventaris UMKM`, `Otomasi Data Python`) + strip editorial `Catatan Teknis #01`.
4. **03 / PROFIL — `Tentang saya` (`#tentang`, Ivory)** — Split 2 kolom (`520fr : 648fr`): bio & tautan GitHub/CV di kiri, 4 baris keahlian berpemisah hairline di kanan.
5. **04 / LAYANAN — `Yang bisa saya bantu` (`#layanan`, Warm Ink)** — 3 baris horizontal penuh (`01 Web Development`, `02 UI/UX & Prototyping`, `03 Otomasi Python`) dipisahkan hairline `#594337`.
6. **05 / PROSES — `Alur kerja` (`#proses`, Ivory)** — 4 kolom tahap (`01 Konsultasi` → `04 Publikasi & serah terima`).
7. **06 / FAQ — `Pertanyaan umum` (`#faq`, Sand)** — Split 2 kolom (`520fr : 648fr`): pengantar + tautan WhatsApp di kiri, 4 Q&A terbuka berpemisah hairline di kanan.
8. **07 / KONTAK — `Mari bahas proyek Anda.` (`#kontak`, Crimson)** — Ajakan & kontak langsung di kiri, kartu `#FFFDF8` `Formulir pesan` (`radius 16px`) di kanan dengan tombol `Kirim ke WhatsApp ↗` dan `Draft Email ↗`.
9. **Footer (`Kaki halaman`, Warm Ink)** — Monogram `A Azriel Aria`, hak cipta + lokasi Surabaya, dan tautan `GitHub ↗`.

---

## 5. Spesifikasi Komponen Kunci

### 5.1 Sticky Header 3 State (`.site-header`)
- **State 1 — Top of Hero (`scrollY <= 36`):** Transparan di atas Hero Crimson, tinggi `78px`, teks Ivory, garis bawah horizontal `rgba(247, 242, 233, 0.28)`.
- **State 2 — Mid Hero (`.hero-tinted`):** Merah semi-transparan `rgba(115, 20, 34, 0.56)` + `backdrop-filter: blur(10px)` saat masih berada di atas ilustrasi Gunung Bromo.
- **State 3 — Scrolled Past Hero (`.scrolled`):** Menyusut ke `64px`, berubah menjadi **frosted Warm Ivory semi-transparan** (`rgba(247, 242, 233, 0.84)` + `backdrop-filter: blur(16px) saturate(140%)`), garis tepi bawah `rgba(217, 203, 179, 0.82)`, logo chevron `A` menjadi Crimson `#8E1B2C`, teks navigasi menjadi Warm Ink `#1E1714`, indikator aktif Crimson, dan tombol pill `Hubungi saya ↗` berbingkai Crimson halus.

### 5.2 Kartu Karya Pilihan (`.work-card`)
- **Bingkai gambar (`.mat-frame`):** Rasio `604 / 376`, padding `6.2% 6.4%`, `border-radius: 13px`, latar sapuan warna rendah + border hairline halus. Screenshot di dalam (`.shot-wrap`) memakai `border-radius: 6px` dan bayangan lembut `0 12px 28px -8px rgba(30, 23, 20, 0.14)`.
- **Metadata:** Judul + tombol panah bundar `44×44px` (`↗` membuka demo/situs live), deskripsi 2 baris, stack mono berwarna Crimson dipisah `/`.
- **Baris Bukti (`.work-bukti`):** Garis pemisah tipis `1px` di atas, berisi fakta verifikasi singkat (`28 tes otomatis Vitest`, `45/52 DPT (86,5%)`, dll.), tautan `Studi kasus →` (atau `Ringkasan arsitektur →`), serta tautan `GitHub ↗` / `Audit on-chain ↗`.

### 5.3 Template Studi Kasus & Journal (`assets/case-study.css`)
Digunakan oleh `projects/govote.html`, `projects/ledgerguard.html`, `projects/kronik.html`, dan `journal/mencegah-tagihan-ganda-ledgerguard.html`:
- Header gelap tipis dengan tombol `← Semua proyek`.
- Hero studi kasus dengan `meta-strip` 4 kolom (`Status`, `Peran Saya`, `Stack Utama`, `Verifikasi / Hasil`).
- Tata letak 2 kolom (`230px` sticky TOC + `max-width: 780px` kolom baca).
- Komponen khusus: `.diagram-card` (SVG arsitektur), `.artifact-grid` / `.artifact-card` (artefak proses asli seperti ERD/DFD GOVOTE), `.decision-card` (opsi vs keputusan vs trade-off), `.failure-card` (*Yang gagal dan kubetulkan* dengan aksen garis kiri `3px` Crimson), serta tabel bukti berlabel `.ev-observed` / `.ev-tested` / `.ev-planned`.

---

## 6. Gerakan, Interaksi & 3D Welcome Gate

### 6.1 Sinkronisasi Animasi (`GSAP 3.12` + `ScrollTrigger` + `Lenis`)
- Menggunakan **satu loop `requestAnimationFrame` terpusat**: `Lenis` dijalankan dengan `autoRaf: false`, di-tick dari `gsap.ticker.add(...)`, tersinkron via `lenis.on('scroll', ScrollTrigger.update)`, dan `gsap.ticker.lagSmoothing(0)`.
- Semua animasi dibungkus `gsap.context()` dan dibersihkan pada event `pagehide`.
- Hanya menganimasikan properti GPU-friendly (`transform` dan `opacity`), dengan `clearProps: 'transform,opacity'` setelah selesai.

### 6.2 Matte 3D Welcome Gate (`assets/intro-3d.js`)
- Dibangun menggunakan **Three.js** (`ExtrudeGeometry` langsung dari koordinat poligon monogram `A`) dengan material **keramik Ivory *matte*** (`roughness: 0.78`, `metalness: 0.02`) + **kuningan Camel *satin*** (`roughness: 0.42`, `metalness: 0.48`), tanpa *emissive glow* atau cincin neon.
- Berputar pelan di atas kanvas gelap `#171311` bersama teks `Get to know me` dan tetap menunggu sampai pengguna mengklik **`Get Started →`** (atau menekan `Enter`/`Escape`).
- Saat diklik: melakukan putaran penutup `360°` presisi ke depan, terbang tepat ke koordinat `#headerLogoMark` di kiri atas, melakukan *cross-fade*, lalu **membuang seluruh resource WebGL** (`dispose`) agar konsumsi GPU nol saat browsing.
- **Fallback aman:** Jika CDN gagal/lambat atau `prefers-reduced-motion: reduce` aktif, overlay otomatis terbuka/dilewati (`forceUnlock()`) sehingga halaman tetap dapat dipakai 100%.

---

## 7. Aksesibilitas, Media & Standar Kualitas

- **Target sentuh mobile:** Seluruh tombol, filter, link header/drawer, dan panah bundar memiliki ukuran minimum `44×44px`.
- **Keyboard & Screen Reader:** Tersedia `.skip-link`, `:focus-visible` dengan outline `2px solid var(--camel)` (`offset: 3px`), atribut `aria-pressed` pada filter, `aria-expanded` pada drawer mobile, serta modal yang mendukung penutupan via `Escape` dan mengembalikan fokus ke tombol pemicu.
- **Optimasi aset gambar:** Semua gambar utama dan screenshot disajikan lewat `<picture>` dengan prioritas **WebP** + fallback **JPG**, atribut `width`/`height` eksplisit (zero CLS), dan `fetchpriority="high"` hanya pada Hero.
- **Mode cetak (`@media print`):** Menyembunyikan header sticky, overlay 3D, tombol kembali ke atas, dan modal agar halaman bersih bila dicetak ke PDF.

### Daftar Larangan (*Anti-AI-Slop Rules*)
- **Jangan** menambahkan marquee logo berjalan terus-menerus, efek *neon glow*, *drop shadow* berat berwarna, atau gradien mencolok di kartu.
- **Jangan** membungkus setiap tag teknologi ke dalam puluhan *pill/chip* penuh border — gunakan pemisah `/` atau daftar baris hairline.
- **Jangan** menampilkan angka statistik tanpa sumber, penyebut, atau konteks (dan selalu bedakan *Automated Testing* dari *Security Audit* formal).

---

## 8. Peta Berkas Utama

```text
portfolio/
├── index.html                           # Homepage utama (7 seksi + 3D Welcome Gate + Modal)
├── DESIGN.md                            # Dokumen sistem desain ini
├── assets/
│   ├── tokens.css                       # Seluruh CSS custom properties (warna, spasi, font)
│   ├── main.css                         # Stylesheet homepage, header 3-state, soft mat frames
│   ├── case-study.css                   # Stylesheet bersama untuk studi kasus & journal
│   ├── intro-3d.js                      # Modul Three.js + GSAP untuk 3D Welcome Gate
│   ├── favicon.svg                      # Monogram geometris A (Crimson + Ivory + Camel)
│   ├── hero-mountain.{webp,jpg}         # Ilustrasi Hero Gunung Bromo
│   └── projects/                        # Screenshot WebP/JPG + diagram asli GOVOTE (ERD & DFD)
├── projects/
│   ├── govote.html                      # Studi kasus 01 (termasuk artefak ERD/DFD & kegagalan)
│   ├── ledgerguard.html                 # Studi kasus 02 (idempotensi, HMAC & kegagalan)
│   └── kronik.html                      # Studi kasus 03 (Hybrid RRF, Tepi Bukti & kegagalan)
├── journal/
│   └── mencegah-tagihan-ganda-ledgerguard.html
└── demos/
    ├── photobooth/index.html            # Demo WebRTC + Canvas API
    ├── landing-umkm/index.html          # Demo Landing Page UMKM + WhatsApp order
    ├── katalog-inventaris/index.html    # Demo Manajemen Stok + ekspor CSV
    └── python-automation/index.html     # Demo Simulasi Pipeline Python
```
