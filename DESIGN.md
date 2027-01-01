# DESIGN.md — Azriel Aria Portfolio Design System

## Pembaruan v6.1 — "Bromo Living Observatory" Polish (Integrasi `ai_studio_code.html`)

Edisi `v6.1` menyempurnakan **Intro 4 Tahap**, **Floating Pill Navbar**, dan **Hero Dark Sepia** sambil mempertahankan **SVG Monogram `A` asli** (`viewBox="37 35 400 400"`, chevron Ivory + palang miring Camel `#C19A6B`), aset panorama `assets/bromo-observatory.webp`, aturan `overflow-x: clip`, serta seluruh seksi di bawah Hero (`Marquee`, `Karya pilihan` 4 kartu sticky, `Pernyataan`, `Meja kerja`, `Layanan`, `Penutup`, `Footer`, dan subhalaman `projects/*.html` & `journal/*.html`).

- **Intro 4 Tahap (`0.00 → 4.35s`):**
  1. `0.00–0.90s`: *Word Reel* vertikal (`Desain` → `Website` → `Otomasi`, kata aktif berubah menjadi `Newsreader` italic) + *progress bar* `000%`–`100%` (`tabular-nums`) di bawah + panorama Bromo mulai muncul perlahan.
  2. `0.90–2.10s`: *Stroke-draw* 2 punggung gunung + 11 garis kontur topografi bersih tanpa teks koordinat/elevasi.
  3. `2.10–3.35s`: Bingkai perimeter hairline Camel menyala, kotak monogram dengan **Logo `A` asli**, huruf `"AZRIEL ARIA"` muncul berurutan (`18ms` stagger), `"DIGITAL EXPERIENCE & ENGINEERING"`, dan tombol `"Enter Observatory →"` (`ESC` / `Skip →` / `Enter` / `sessionStorage`).
  4. `3.35–4.35s`: Kotak monogram bertransformasi menjadi badge Crimson membulat dan meluncur (*FLIP*) tepat ke posisi `.logo-badge` navbar sambil bingkai perimeter terbuka ke tepi layar.
- **Floating Pill Navbar + Halftone CTA:** Badge Logo `A` (`44×44` Crimson) + kapsul kaca gelap (`Beranda`, `Karya`, `Layanan`, `Kontak` dengan titik aktif & efek huruf bergulir `.roll`) + tombol *halftone* `"Mulai proyek →"`. Otomatis beradaptasi menjadi mode Ivory saat melewati Hero, sembunyi saat gulir turun, muncul saat gulir naik, dan terhubung penuh ke `#mobileDrawer` pada perangkat kecil.
- **Hero Dark Sepia Tanpa Clutter:** Headline tunggal semantik `<h1>` `"I BUILD DIGITAL / EXPERIENCES."` (baris kedua *italic*, pecah 3 baris otomatis di mobile `<= 640px`, *word-mask reveal*), deskripsi bahasa Indonesia yang menyatu dengan seksi bawah, panel `INDEX KARYA` faktual pada layar lebar (`>= 1600px`) yang tertaut ke studi kasus asli, paralaks 4 lapis (`±3px` / `±7px` / `±11px`, tipografi `0px`, mati di sentuh & `prefers-reduced-motion`), serta tombol `↺ Replay Intro` di footer.

---

## Pembaruan v6.0 — "Bromo Living Observatory" (Cinematic Field Opening × Dark Sepia Hero)

Edisi `v6.0` menyatukan **Cinematic Field Opening (Intro)** dan **Bromo Living Observatory (Hero)** menjadi satu pengalaman dokumenter editorial *Dark Sepia × Subtle Parallax* di atas palet terkunci (`#1E1714`, `#8E1B2C`, `#C19A6B`, `#F7F2E9`, `#EFE9DC`), sambil mempertahankan seluruh seksi di bawah Hero (`Marquee`, `Karya pilihan`, `Pernyataan`, `Meja kerja`, `Layanan`, `Penutup`, `Footer`, serta subhalaman `projects/*.html` & `journal/*.html`).

- **Aset Panorama:** `assets/bromo-observatory.webp` (`1920×1080`, 93 KB) & `assets/bromo-observatory-sm.webp` (`960×540`, 26 KB) — panorama gelap *Dark Sepia* Batok/Bromo/Semeru tanpa batas kotak yang meluruh mulus ke `#1E1714`, dipadukan overlay SVG topografi & ukiran punggung gunung (`.obs-topo-svg`).
- **Intro 4 Tahap (~4,35s):** Stage 1 Atmospheric Reveal → Stage 2 Landscape Formation (`stroke-dashoffset` punggung gunung + kontur topografi) → Stage 3 Identity Reveal (monogram `A` asli + `AZRIEL ARIA`, `DIGITAL EXPERIENCE & ENGINEERING`, `FIELD RECORD / 001`, `BROMO — EAST JAVA, INDONESIA`, `DESIGN · ENGINEERING · AUTOMATION`) → Stage 4 Observatory Handoff (**GSAP Flip** menerbangkan logo `A` ke floating dark pill navbar; tersedia `Skip →`, `Enter Observatory →`, `Esc`, `sessionStorage`, `↺ Replay Intro`, dan `prefers-reduced-motion`).
- **Hero 4-Layer Subtle Parallax:** Atmosphere (`±3px`) → Panorama Bromo (`±7px` + drift gulir `-36px`) → Overlay Topografi (`±11px` + drift gulir `-56px`) → Tipografi (`0px` stabil: `"I BUILD DIGITAL / EXPERIENCES."` kiri-bawah, deskripsi kanan-bawah, dan label lapangan). Paralaks kursor otomatis mati di perangkat sentuh dan `prefers-reduced-motion`.

---

## Pembaruan v5.0 — "Studio kertas" (31 Desember 2026)

Edisi `v5.0` menggabungkan rasa studio kreatif bertekstur kertas (terinspirasi bahasa desain `componine.com` tanpa menyalin aset/teks/kode) dengan identitas asli Azriel Aria.

### Token Inti (ditambahkan di `assets/tokens.css`, seluruh token lama dipertahankan untuk subhalaman)
- **Palet tetap:** Crimson `#8E1B2C`, Dark Crimson `#731422` (`--dark-crimson`), Camel `#C19A6B`, Ivory `#F7F2E9`, Sand `#EFE9DC`, Ink `#1E1714`.
- **Tekstur kertas:** `--noise` (SVG `feTurbulence`, overlay `body::after` dengan `opacity: 0.06`, `pointer-events: none`).
- **Halftone:** `--halftone` (`radial-gradient` titik `1px` / `6px`) untuk sisi kiri & kanan tombol kapsul utama `.btn-halftone`.
- **Tipografi:**
  - Judul (`--text-display`): `Newsreader 400`, `clamp(48px, 9vw, 144px)`, `line-height: 0.95`, `letter-spacing: -0.035em`.
  - Isi (`--text-body`): `Plus Jakarta Sans`, `17px / 1.6`.
  - Label (`--text-label`): `monospace`, `13px`, `letter-spacing: 0.06em`, huruf besar.
- **Easing:** `--ease-out` (`cubic-bezier(0.16, 1, 0.3, 1)` = `expo.out`), `--ease-inout` (`cubic-bezier(0.87, 0, 0.13, 1)` = `expo.inOut`).

### Komponen Kunci
- **`.logo-badge` + `#headerLogoMark`:** Badge Crimson membulat `36px` (`border-radius: 22%`) ala `assets/favicon.svg` menampung monogram `A` (Ivory + palang Camel `#C19A6B`).
- **`.btn-halftone`:** Kapsul Crimson `min-height: 48px` dengan dua lapisan titik halftone bermask gradasi yang bergeser keluar `4px` saat hover. Varian `.btn-halftone--on-dark` menambah border Ivory tipis untuk latar Dark Crimson.
- **`.corner` (`tl|tr|bl|br`):** Empat ornamen sudut tipis `14px` (border `1px` Camel + titik `3px`) pada lembar proyek, thumbnail hero, dan kartu meja kerja.
- **`.roll`:** Teks bergulir dua lapis per huruf (`350ms expo.out`, stagger `18ms`); otomatis menjadi `:active { scale(0.98) }` di perangkat sentuh.
- **Aksen tunggal di penutup:** Satu klip kertas SVG dan satu cap `"Terbuka untuk proyek"` (Crimson, border ganda, miring `-8deg`).

### Urutan Seksi & Aturan Gerak (`assets/app.js` + `assets/bromo-scene.js`)
1. **Intro & Preloader (`#introLayer`):** `0%→100%` (maks `1.8s`), reel kata `Desain / Website / Otomasi` (`400ms`), gambar garis Bromo SVG (`stroke-dashoffset` `2s`), matahari naik `240px` (`1.6s`), logo `A` muncul, lalu klik `Get Started` menerbangkan logo `A` ke navbar dengan **GSAP Flip** (`1.2s expo.inOut`) sambil membuka tirai `clip-path`. Hanya otomatis di kunjungan pertama per sesi (`sessionStorage`), tersedia `Lewati` / `Esc`.
2. **Navbar (`#siteHeader`):** `Beranda`, `Karya`, `Layanan`, `Kontak` (`.roll`), sembunyi saat scroll turun, muncul saat scroll naik.
3. **Hero (`#beranda`):** Rata tengah, reveal per kata (`y 110%→0`, `900ms`, stagger `70ms`, `expo.out`), 3 thumbnail miring (`-6`, `4`, `-3` deg) mengambang `8px` (`6s`) + parallax kursor maks `12px` di desktop (statis di ponsel).
4. **Pita teknologi (`.tech-band`):** Marquee 30s (`React`, `Next.js`, `TypeScript`, `PostgreSQL`, `Supabase`, `Python`, `Figma`), berhenti saat hover/fokus.
5. **Karya pilihan (`#karya`):** 4 lembar statis bertumpuk sticky di desktop (`GOVOTE` kerja tim `#731422`, `LedgerGuard` `#1E1714`, `KRONIK` `#C19A6B`, `Starter Kit` `#EFE9DC`); kartu di belakang mengecil ke `0.94` & meredup lewat `.sheet-dim` opacity, gambar terbuka dengan `clip-path` (`900ms`) dan zoom `1.04` saat hover.
6. **Pernyataan (`#pernyataan`):** Opacity per kata `0.15→1` mengikuti scroll (`scrub`).
7. **Meja kerja (`#meja`):** 6 kartu potongan karya sendiri (grid di ponsel, **GSAP Draggable** miring `+2deg` saat diangkat di desktop).
8. **Layanan (`#layanan`):** 3 baris bernomor; desktop memakai sapuan latar Crimson dari bawah (`clip-path` `450ms`) + pratinjau gambar mengikuti kursor, ponsel memakai akordeon ketuk.
9. **Penutup (`#kontak`) & Footer:** Bidang Dark Crimson `"Ada yang ingin dibuat?"`, matahari terbit di balik logo `A`, WhatsApp, kartu catatan email `azrielariawn@gmail.com` + cap, footer `Surabaya, Indonesia`, `GitHub ↗`, `© 2026 Azriel Aria`.
- **`prefers-reduced-motion`:** Tanpa intro, marquee, parallax, scrub, atau Lenis; semua konten langsung terlihat.
- **Tanpa `overflow: hidden`:** Semua leluhur elemen sticky memakai `overflow-x: clip` pada `body`.
