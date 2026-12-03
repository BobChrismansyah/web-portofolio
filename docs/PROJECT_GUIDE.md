# Panduan Proyek — Portfolio Bob Chrismansyah

> Dokumen untuk manusia **dan AI** yang akan membaca, merawat, atau mengubah proyek ini.
> Baca bagian **Peta cepat** dulu, lalu lompat ke bagian yang relevan.
>
> Terakhir diperbarui: 2 Desember 2026

---

## 1. Apa proyek ini?

Portfolio pribadi **Bob Chrismansyah**, lulusan Sistem Informasi yang berfokus pada
system administration, cloud/virtualization, dan IT support. Situs berisi profil,
pengalaman, cerita perjalanan, ringkasan angka, studi kasus proyek, galeri dokumentasi,
dan kontak.

| Aspek | Keterangan |
|---|---|
| Jenis | Portfolio satu halaman + halaman studi kasus |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS v4, CSS variables untuk tema |
| Animasi | Motion (Framer Motion), Lenis, GSAP ScrollTrigger |
| Ikon | lucide-react |
| Bahasa | Indonesia + Inggris (toggle di navbar) |
| Tema | Gelap + terang (toggle di navbar) |
| Output | Static prerender/SSG; tidak ada database atau API |
| Deploy | Vercel atau host Next.js apa pun |

### Fitur utama

- **Theme gelap/terang** — default gelap, disimpan di `localStorage`, diterapkan sebelum paint.
- **Bilingual ID/EN** — konten lengkap dua bahasa, deteksi bahasa browser, toggle manual.
- **Command palette** — `Ctrl/Cmd+K` untuk mencari bagian, proyek, dan aksi cepat.
- **Dolly zoom mode** — efek kamera global: dua latar pada kedalaman berbeda digerakkan scroll;
  toggle dari command palette, disimpan di `localStorage`, dipulihkan sebelum paint.
- **Cerita scroll-pinned** — 4 bab dengan progress dan navigasi; fallback statis di layar kecil.
- **Proyek sticky cards** — kartu bertumpuk saat scroll di desktop; normal di mobile.
- **Galeri interaktif** — filter kategori, lightbox, video hover-play.
- **Kontak** — salin email, jam Makassar live, unduh CV, tautan sosial.
- **Studi kasus** — halaman `/projects/[slug]` dengan metadata server dan konten terlokalisasi.
- **Aksesibilitas dasar** — skip link, fokus terlihat, label ARIA, dukungan keyboard pada lightbox/palette.

---

## 2. Peta cepat: mau mengubah apa?

| Kebutuhan | File utama |
|---|---|
| Teks profil, pengalaman, proyek, statistik | `content/profile.json` + `content/profile.id.json` |
| Label UI, tombol, aria-label, judul section | `lib/i18n.ts` |
| Urutan section beranda | `app/page.tsx` (lalu nomor di tiap komponen section) |
| Menu navbar | `components/sections/Navbar.tsx` |
| Isi command palette | `components/ui/CommandPalette.tsx` |
| Warna tema | `app/globals.css` (+ `lib/theme.ts`, `app/layout.tsx` untuk `theme-color`) |
| Desain hero dan foto utama | `components/sections/Hero.tsx`, `content/generated/photos.json` |
| Section kontak | `components/sections/Footer.tsx` |
| Studi kasus | `app/projects/[slug]/page.tsx`, `components/sections/CaseStudy.tsx` |
| Animasi umum | `components/motion/*`, `lib/motion.ts`, `lib/pointer.ts` |
| Daftar foto/video galeri | `content/generated/photos.json`, `content/generated/videos.json` |
| CV yang diunduh | `public/cv.pdf` |
| Metadata SEO/OG | `app/layout.tsx`, `app/projects/[slug]/page.tsx`, `app/opengraph-image.tsx` |
| Cek animasi di browser | `scripts/verify-motion.mjs` |

---

## 3. Arsitektur

```mermaid
flowchart TB
    subgraph DATA["Konten & data"]
        EN["content/profile.json<br/>English + sumber tipe Profile"]
        ID["content/profile.id.json<br/>Indonesian"]
        MSG["lib/i18n.ts<br/>messages + profiles"]
        GEN["content/generated/*.json<br/>manifest foto & video"]
        PUB["public/media/*<br/>webp · avif · mp4 · poster"]
    end

    subgraph STATE["State & utilitas"]
        SITE["SiteProvider<br/>locale · profile · t()"]
        THEME["lib/theme.ts<br/>data-theme · localStorage"]
        CMD["lib/command.ts<br/>state command palette"]
    end

    subgraph SHELL["Shell global — app/layout.tsx"]
        NAV["Navbar"]
        PAL["CommandPalette"]
        CHROME["ScrollProgress · CustomCursor"]
        FOOT["Footer / Kontak"]
    end

    subgraph ROUTES["Routes"]
        HOME["app/page.tsx<br/>section beranda"]
        CASE["projects/[slug]<br/>CaseStudy (client)"]
        NF["not-found.tsx"]
    end

    EN --> MSG
    ID --> MSG
    GEN --> PUB
    MSG --> SITE
    SITE --> NAV
    SITE --> HOME
    SITE --> CASE
    SITE --> FOOT
    SITE --> NF
    THEME --> NAV
    CMD --> PAL
    HOME --> NAV
```

### Alur render dan pilihan pengguna

```mermaid
flowchart LR
    BUILD["npm run build"] --> HTML["HTML statis<br/>konten ID · tema gelap"]
    HTML --> PREPAINT["Inline script di head<br/>baca localStorage theme"]
    PREPAINT --> HYDRATE["Hydration React"]
    HYDRATE --> LOCALE{"localStorage locale<br/>atau bahasa browser"}
    LOCALE --> UI["UI final<br/>ID/EN · gelap/terang"]
```

Catatan penting:

- Tema sudah benar **sebelum paint** lewat script inline di `app/layout.tsx`.
- Bahasa baru ditentukan **setelah hydration** karena `getServerSnapshot()` selalu `"id"`.
  Artinya HTML awal berbahasa Indonesia; browser non-Indonesia akan berganti ke Inggris setelah JS jalan.
- Situs sepenuhnya statis. Tidak ada server yang menyimpan preferensi pengguna.

### Urutan section

```mermaid
flowchart LR
    H["Hero"] --> E["01 · Experience"] --> S["02 · Story"] --> ST["03 · Stats"]
    ST --> P["04 · Projects"] --> G["05 · Gallery"] --> C["06 · Contact<br/>(Footer global)"]
```

Section `Contact` adalah `<footer>` global di `app/layout.tsx`, bukan bagian dari `main`.
Karena itu ia juga muncul di halaman studi kasus dan 404.

---

## 4. Struktur folder

```text
bob-portfolio/
├─ app/
│  ├─ layout.tsx              # Shell global: metadata, font, theme script, provider,
│  │                          # Navbar, CommandPalette, Footer, cursor, scroll progress
│  ├─ page.tsx                # Urutan section beranda (server component)
│  ├─ globals.css             # Tailwind import, CSS variables tema, utility kustom
│  ├─ not-found.tsx           # 404 terlokalisasi (client)
│  ├─ icon.svg                # Favicon
│  ├─ opengraph-image.tsx     # Generator OG image 1200×630
│  ├─ robots.ts               # robots.txt
│  ├─ sitemap.ts              # sitemap dari profil proyek
│  └─ projects/[slug]/
│     └─ page.tsx             # Metadata + generateStaticParams; render <CaseStudy />
├─ components/
│  ├─ providers/
│  │  ├─ SiteProvider.tsx     # Locale store, profil aktif, t(), useSite()
│  │  └─ SmoothScrollProvider.tsx  # Lenis + sinkronisasi GSAP ScrollTrigger
│  ├─ sections/
│  │  ├─ Navbar.tsx           # Navigasi desktop/mobile, toggle tema & bahasa,
│  │  │                       # active section, tombol palette
│  │  ├─ Hero.tsx             # Headline, CTA, foto, badge skill
│  │  ├─ ExperienceSection.tsx# Pengalaman + skill + pendidikan + sertifikasi
│  │  ├─ StorySection.tsx     # Cerita pinned 4 bab / fallback statis
│  │  ├─ StatsSection.tsx     # Angka dengan count-up
│  │  ├─ ProjectsSection.tsx  # Kartu proyek sticky + link studi kasus
│  │  ├─ GallerySection.tsx   # Filter kategori, grid masonry, video
│  │  ├─ CaseStudy.tsx        # Konten halaman studi kasus (client)
│  │  └─ Footer.tsx           # Kontak, salin email, jam live, sosial
│  ├─ motion/
│  │  ├─ Reveal.tsx           # Reveal on scroll + grup/stagger
│  │  ├─ TextEffects.tsx      # MagneticLetterText, ScrambleText, TextRoll, hover image
│  │  ├─ Magnetic.tsx         # Tombol magnetik
│  │  ├─ TiltCard.tsx         # Kartu tilt 3D
│  │  ├─ ParallaxLayer.tsx    # Parallax ringan
│  │  ├─ DraggableBadge.tsx   # Badge tech stack bisa digeser
│  │  ├─ InteractiveGrid.tsx  # Grid hero mengikuti pointer
│  │  └─ CustomCursor.tsx     # Cursor kustom desktop
│  └─ ui/
│     ├─ CommandPalette.tsx   # Ctrl/Cmd+K
│     ├─ Lightbox.tsx         # Lightbox galeri + keyboard/swipe
│     └─ ScrollProgress.tsx   # Garis progress scroll
├─ content/
│  ├─ profile.json            # Sumber konten Inggris + tipe utama
│  ├─ profile.id.json         # Terjemahan Indonesia (struktur harus sama)
│  └─ generated/
│     ├─ photos.json          # Manifest foto, varian, alt, group, hero
│     └─ videos.json          # Manifest video, poster, caption, durasi
├─ lib/
│  ├─ i18n.ts                 # Tipe Locale, profil per bahasa, kamus pesan
│  ├─ theme.ts                # toggleTheme, currentTheme, event themechange
│  ├─ command.ts              # Store buka/tutup command palette
│  ├─ media.ts                # photoList, videoList, heroPhoto, webp()
│  ├─ format.ts               # Format rentang bulan ID/EN
│  ├─ motion.ts               # Spring/transisi bersama
│  ├─ pointer.ts              # Posisi pointer global
│  ├─ site.ts                 # siteUrl dari NEXT_PUBLIC_SITE_URL
│  └─ useReducedMotion.ts     # Hook viewport/pointer + kebijakan motion
├─ public/
│  ├─ cv.pdf                  # CV yang diunduh
│  └─ media/
│     ├─ photos/              # WebP/AVIF hasil optimasi
│     └─ videos/              # MP4/WebM + poster
├─ scripts/
│  └─ verify-motion.mjs       # Smoke test animasi dengan Playwright
├─ next.config.ts             # Loader Tailwind untuk Turbopack
├─ package.json
├─ AGENTS.md                  # Aturan Next.js untuk agen (ditulis ulang oleh `next dev`)
└─ docs/PROJECT_GUIDE.md      # Dokumen ini
```

Folder `.next/`, `node_modules/`, dan `tsconfig.tsbuildinfo` adalah artefak build, jangan diedit manual.

---

## 5. Route dan rendering

| Route | File | Mode | Catatan |
|---|---|---|---|
| `/` | `app/page.tsx` | Static | Semua section beranda |
| `/projects/virtual-cybersecurity-laboratory` | `app/projects/[slug]/page.tsx` | SSG | Dari `profile.projects` |
| `/projects/ppgt-community-website` | idem | SSG | |
| `/projects/bangkit-machine-learning` | idem | SSG | |
| `/_not-found` | `app/not-found.tsx` | Static | 404 terlokalisasi client |
| `/opengraph-image` | `app/opengraph-image.tsx` | Static | PNG 1200×630 |
| `/robots.txt`, `/sitemap.xml` | `app/robots.ts`, `app/sitemap.ts` | Static | URL dari `siteUrl` |

`generateStaticParams()` di halaman proyek dibangun dari `profile.json` (English).
Metadata studi kasus juga selalu dari versi English; konten di layar mengikuti locale aktif.
Jika menambah proyek, halaman dan sitemap otomatis ikut dibangun.

---

## 6. Tema gelap/terang

### Cara kerja

1. Script inline di `app/layout.tsx` membaca `localStorage.theme` sebelum React jalan.
   Nilai selain `"light"` dianggap gelap, jadi default selalu gelap.
2. Tema diterapkan sebagai `data-theme="dark" | "light"` pada `<html>`.
3. `app/globals.css` mendefinisikan variabel di `:root` (gelap) dan `[data-theme="light"]`.
4. Tombol navbar memanggil `toggleTheme()` dari `lib/theme.ts`; fungsi ini juga:
   - menyimpan pilihan ke `localStorage`;
   - memperbarui `<meta name="theme-color">`;
   - mengirim event `themechange`.
5. Tailwind memakai variabel lewat `@theme inline`: `bg-bg`, `text-fg`, `text-muted`,
   `bg-surface`, `border-line`, `bg-accent`, `text-on-accent`.

### Palet

| Variabel | Gelap | Terang | Dipakai untuk |
|---|---|---|---|
| `--bg` | `#08090b` | `#f3f1ea` | Latar halaman |
| `--fg` | `#f5f5f6` | `#101210` | Teks utama |
| `--muted` | `#9a9da6` | `#5b615c` | Teks sekunder |
| `--accent` | `#00ff99` | `#00734d` | Aksen, link, tombol |
| `--on-accent` | `#000000` | `#ffffff` | Teks di atas aksen |
| `--surface` | `#121417` | `#fbfaf6` | Kartu/panel |
| `--line` | putih 11% | hitam 14% | Border dan garis |
| `--glow` | hijau 25% | hijau 18% | `text-glow` |

### Mengubah warna

1. Ubah nilai di `:root` **dan** `[data-theme="light"]` pada `app/globals.css`.
2. Jika menambah variabel baru, daftarkan juga di blok `@theme inline`.
3. Perbarui warna `theme-color` di `lib/theme.ts` dan `viewport` di `app/layout.tsx`.
4. Cek kontras teks utama, tombol aksen, dan border di kedua tema.

Jangan menulis warna hardcode baru di komponen. Gunakan token tema agar toggle tetap konsisten.

---

## 7. Bahasa Indonesia/Inggris

### Sumber data

- `content/profile.json` — konten Inggris; tipe `Profile` diturunkan dari file ini.
- `content/profile.id.json` — konten Indonesia; **struktur harus identik**.
- `lib/i18n.ts` — menggabungkan keduanya menjadi `profiles` dan menyimpan kamus
  `idMessages`/`enMessages` untuk label UI.
- `components/providers/SiteProvider.tsx` — menyimpan locale aktif dan menyediakan
  `profile`, `locale`, `setLocale`, `toggleLocale`, dan `t(key)`.

### Cara memilih bahasa

1. `localStorage.locale` jika ada (`"id"` atau `"en"`).
2. Jika tidak ada, `navigator.language` yang diawali `"id"` → Indonesia.
3. Selain itu → Inggris.
4. Server selalu merender `"id"` (`getServerSnapshot`), lalu hydration menyesuaikan.

`setLocale()` juga mengubah atribut `lang` pada `<html>` dan memberi tahu semua komponen.
`useSyncExternalStore` dipakai agar locale konsisten antar-komponen dan antar-tab.

### Menambah teks UI

1. Tambah key baru di `idMessages` (`lib/i18n.ts`).
2. Tambah key yang sama di `enMessages`. Karena bertipe `Record<MessageKey, string>`,
   TypeScript akan error jika ada yang tertinggal.
3. Panggil `t("keyBaru")` di komponen client.

### Menambah/mengubah konten profil

1. Edit `content/profile.json` dan `content/profile.id.json` bersamaan.
2. Jaga nama field, urutan array pengalaman, dan `slug` proyek tetap sinkron.
3. `profile.id.json` di-cast ke tipe `Profile`, jadi kesalahan bentuk tidak selalu
   tertangkap TypeScript. Bandingkan manual dengan versi Inggris.
4. Tanggal memakai format `YYYY-MM`; `lib/format.ts` yang mengubahnya menjadi nama bulan.

### Batasan i18n yang perlu diketahui

- Bahasa tidak ada di URL, jadi berbagi tautan tidak membawa pilihan bahasa.
- Metadata, JSON-LD, OG image, dan `<title>` selalu memakai `profile.json` (English).
- Atribut `lang` awal adalah `id`; berubah setelah hydration.
- Caption/alt galeri berasal dari manifest media dan saat ini tidak diterjemahkan.
- Halaman 404 dan studi kasus adalah client component agar ikut berganti bahasa.

---

## 8. Konten, foto, dan video

### Profil (`content/profile.json`)

Field tingkat atas: `name`, `role`, `summary`, `stats`, `education`, `experience`,
`projects`, `skills`, `certifications`, `languages`, `contact`, `socials`.

Field penting:

- `stats[]` — `{ label, value }`. Nilai desimal ditampilkan 2 angka; integer mendapat `+`.
- `experience[]` — `company`, `role`, `start`, `end`, `location`, `bullets[]`.
- `projects[]` — `slug`, `title`, `company`, `period`, `summary`, `highlights[]`,
  `tech[]`, `links[]`, `cover` (id foto), `year`.
- `contact` — `email` dan `location` (dipakai Footer dan command palette).
- `socials[]` — `{ label, url }`.

### Galeri

`content/generated/photos.json` berisi `photos[]`:

```json
{
  "id": "setup-at-multimedia",
  "width": 1920,
  "height": 1280,
  "aspect": 1.5,
  "blurDataURL": "data:image/...",
  "variants": [
    { "width": 640, "webp": "/media/photos/setup-at-multimedia-640.webp", "avif": "..." },
    { "width": 1280, "webp": "...", "avif": "..." }
  ],
  "alt": "Deskripsi foto",
  "group": "multimedia",
  "hero": false
}
```

- `group` yang dikenal: `community`, `portrait`, `multimedia`, `workspace`.
- `hero: true` menentukan foto utama Hero; jika tidak ada, dipakai foto pertama.
- `webp(photo, width)` memilih varian sesuai lebar, lalu jatuh ke varian terakhir.
- Foto dengan id tertentu dipakai langsung oleh kode:
  - Hero: `bob`
  - Experience preview: `multimedia`, `setup-at-multimedia`, `volunteer`
  - Story: `multimedia`, `setup-at-multimedia`, `volunteer`, `my-desk-setup-and-ready-for-wfh`
  - Cover proyek: lihat `projects[].cover` di profil
  Jangan mengganti id tanpa memperbarui referensi tersebut.
- Video hanya tampil saat filter `all`; video tidak masuk lightbox.
- Untuk menambah foto: siapkan file WebP/AVIF di `public/media/photos/`, tambah entri
  manifest (termasuk `blurDataURL`), lalu galeri otomatis menampilkannya.
  Script pemrosesan media lama **tidak ada di repo ini**; aset optimized sudah di-commit.
- Untuk menambah video: siapkan MP4/WebM + poster di `public/media/videos/`, lalu tambah
  entri di `videos.json` (`mp4`, `webm`, `poster`, `caption`, `duration`).

### CV

Ganti `public/cv.pdf`. Semua tombol unduh mengarah ke path yang sama, jadi tidak perlu
mengubah kode.

---

## 9. Interaksi dan animasi

| Fitur | Lokasi | Perilaku |
|---|---|---|
| Smooth scroll | `SmoothScrollProvider.tsx` | Lenis + update ScrollTrigger |
| Progress bar | `ScrollProgress.tsx` | Skala horizontal mengikuti scroll |
| Cursor kustom | `CustomCursor.tsx` | Hanya pointer presisi; label `data-cursor` |
| Navbar | `Navbar.tsx` | Sembunyi saat scroll ke bawah hanya di ≥1024px; section aktif via IntersectionObserver |
| Toggle tema/bahasa | Navbar | `toggleTheme()` / `setLocale()` |
| Command palette | `CommandPalette.tsx` | `Ctrl/Cmd+K`, cari section/proyek, aksi tema/dolly zoom/bahasa/email/CV |
| Dolly zoom | `DollyZoom.tsx`, `lib/dollyzoom.ts` | Dua latar `translateZ` digerakkan variabel `--dolly` (scroll 0→1); konten tetap ukuran |
| Hero | `Hero.tsx` | Grid interaktif, foto parallax/tilt, badge bisa digeser |
| Nama hero | `TextEffects.tsx` | Huruf terangkat saat hover; warna hover memakai class CSS |
| Cerita | `StorySection.tsx` | 4 bab pinned di desktop; daftar statis di `<768px` |
| Angka | `StatsSection.tsx` | Count-up saat masuk viewport |
| Proyek | `ProjectsSection.tsx` | Kartu sticky bertumpuk di desktop |
| Galeri | `GallerySection.tsx` | Filter, masonry, hover zoom, lightbox, video hover |
| Kontak | `Footer.tsx` | Salin email, mailto, jam Asia/Makassar, unduh CV, sosial |

### Kebijakan motion

`lib/useReducedMotion.ts` saat ini **selalu mengembalikan `false`** — animasi penuh
sengaja selalu dijalankan, termasuk saat OS meminta reduced motion. Yang tetap adaptif:

- `useCompactViewport()` (`max-width: 767px`) memakai fallback statis untuk Cerita dan
  menonaktifkan kartu proyek sticky.
- `useFinePointer()` mematikan cursor kustom dan efek hover gambar di perangkat sentuh.

Jika ingin menghormati setelan OS lagi, ubah `useReducedMotion()` agar memakai
`useOsReducedMotion()` dan hapus `respectReducedMotion: false` di `SmoothScrollProvider`.
Jangan mengubah ini tanpa memahami efeknya pada scene pinned dan ScrollTrigger.

---

## 10. Panduan perubahan umum

### A. Mengubah teks atau terjemahan

- Teks profil → kedua file `content/profile.*.json`.
- Label tombol/aria → `lib/i18n.ts` (kedua kamus).
- Nomor section → komponen section masing-masing (hardcoded `01`–`06`).
- Setelah edit: `npm run lint && npx tsc --noEmit && npm run build`.

### B. Menambah proyek

1. Tambah objek di `projects[]` pada **kedua** profil. `slug` harus unik dan sama.
2. Pastikan `cover` menunjuk id foto yang ada.
3. Halaman `/projects/[slug]`, metadata, sitemap, command palette, dan link "proyek berikutnya"
   otomatis mengikuti array tersebut.
4. Nomor urut kartu dihitung otomatis; tidak perlu mengubah kode.
5. Cek halaman baru di kedua bahasa dan kedua tema.

### C. Mengubah urutan section

1. Ubah urutan komponen di `app/page.tsx`.
2. Ubah nomor label di komponen section terkait.
3. Ubah urutan `links` di `Navbar.tsx` dan `sectionLinks` di `CommandPalette.tsx`.
4. Footer/Contact adalah global; jika dipindah, sesuaikan juga urutan navigasi.
5. Cek active-section highlight dan scroll anchor.

### D. Menambah section baru

1. Buat komponen di `components/sections/`.
2. Tambahkan ke `app/page.tsx` dan beri `id`.
3. Tambahkan ke `links` Navbar, `sectionLinks` palette, dan urutan nomor.
4. Tambahkan teks judul/deskripsi ke `lib/i18n.ts` (dua bahasa).
5. Jika section perlu data baru, tambahkan ke kedua profil.
6. Perbarui dokumen ini dan changelog.

### E. Menambah aksi command palette

1. Tambah item di `CommandPalette.tsx` (`Group` = `actions`).
2. Gunakan `t("key")` untuk label dan ikon lucide.
3. Jika aksi membuka halaman, gunakan `router.push`/`goTo` yang sudah ada.
4. Jika aksi baru menyentuh state global, letakkan store-nya di `lib/`, bukan di komponen.

### F. Menambah foto/video

Lihat bagian 8. Untuk foto yang dipakai section tertentu, perbarui referensi id di
komponen terkait. Jalankan build untuk memastikan manifest valid.

### G. Mengubah email/sosial/CV

- Email dan sosial: kedua file profil (nilai harus sama).
- CV: ganti `public/cv.pdf`.
- Command palette dan Footer membaca `profile.contact.email`, jadi otomatis ikut.

---

## 11. Responsivitas

Breakpoint utama:

| Breakpoint | Perilaku |
|---|---|
| `< 640px` | Layout satu kolom, galeri 1 kolom, tombol wrap |
| `640–767px` | Galeri 2 kolom; section lain satu kolom |
| `768–1023px` | Grid konten `md` aktif; Cerita/Proyek memakai layout pinned/sticky; navbar masih mobile |
| `≥ 1024px` | Navbar desktop, Hero 2 kolom, kontak 2 kolom, galeri 3 kolom |
| `≥ 1280px` | Container maksimal `max-w-7xl` |

Perilaku khusus:

- Judul hero memakai `clamp(2.75rem, 7vw, 7rem)`; pada 320px nama turun ke dua baris
  dan tetap muat tanpa overflow.
- Logo navbar boleh turun dua baris pada 320px.
- Email kontak memakai `break-all` dan ukuran dasar `text-lg` agar tidak terpotong di 320px.
- Cerita dan kartu proyek memakai versi statis di bawah 768px, dan juga saat tinggi
  viewport ≤ 520px (landscape ponsel). Snapshot server juga memakai versi statis agar
  ponsel tidak sempat merender layout pinned saat hidrasi.
- Menu mobile dibatasi `max-height: calc(100dvh - 4rem)` dan bisa di-scroll, jadi semua
  tautan tetap terjangkau di landscape.
- Hero, body, halaman 404, dan panel sticky Cerita memakai `svh`, bukan `vh`, agar tidak
  tertutup address bar iOS.
- `section[id]` dan `footer[id]` punya `scroll-margin-top: 5rem` untuk navbar fixed.
- Navbar tidak pernah auto-hide di bawah 1024px, jadi tombol menu selalu bisa di-tap;
  auto-hide saat scroll ke bawah tetap berlaku di desktop. Tombol hamburger 44px.
- Interaksi tap nyata (buka menu → tap link → buka menu lagi → tap link terakhir) diuji
  pada 320, 390, 844, dan 851px: header tetap `top: 0`, tanpa overflow horizontal.

Matriks yang sudah diuji dengan Playwright (tanpa overflow dokumen/navbar):

- Chromium: `1920×1080`, `1440×900`, `1366×768`, `1280×800`, `1024×768`, `820×1180`,
  `768×1024`, `430×932`, `390×844`, `375×667`, `360×800`, `320×568`, `851×393`, `844×390`.
- WebKit: iPhone 13 `390×664`, iPhone SE `320×568`, iPhone 13 landscape `844×390`.

WebKit diuji untuk metrik layout dan menu; screenshot penuh belum. Firefox belum diuji
otomatis. Cek manual di keduanya sebelum rilis besar, terutama `text-glow`,
`mix-blend-difference` pada cursor, dan video.

---

## 12. Menjalankan, memverifikasi, dan deploy

```bash
npm install
npm run dev        # development
npm run lint       # ESLint
npx tsc --noEmit   # typecheck
npm run build      # production build
npm run start      # jalankan hasil build
```

Cek animasi di browser sungguhan:

```bash
npm run build && npm run start   # terminal 1
npx playwright install chromium  # sekali saja
npm run verify:motion            # terminal 2
```

Checklist manual sebelum deploy:

- [ ] Toggle tema di beranda dan halaman studi kasus.
- [ ] Toggle bahasa di desktop dan mobile; cek `html lang`.
- [ ] `Ctrl/Cmd+K`: cari section/proyek, jalankan aksi tema, salin email, unduh CV.
- [ ] Filter galeri, buka lightbox, navigasi panah/Escape, mainkan video.
- [ ] Salin email di kontak dan cek feedback "Tersalin/Copied".
- [ ] Jam kontak berjalan dan sesuai WITA.
- [ ] Menu mobile, Escape, dan tautan anchor; navbar tetap terlihat setelah tap link.
- [ ] Mode dolly zoom via `Ctrl/Cmd+K`: aktif, bertahan setelah reload, tidak menutupi lightbox/menu.
- [ ] Tidak ada overflow horizontal pada 320px dan 768px.
- [ ] Tidak ada error console.
- [ ] Ganti CV dan cek file terunduh.

Deploy:

1. Set `NEXT_PUBLIC_SITE_URL` (contoh `https://domain.com`) di environment host.
2. Build seperti biasa. Semua route akan diprerender.
3. Tidak ada runtime secret atau database yang dibutuhkan.
4. Jika URL berubah, canonical, sitemap, robots, dan OG mengikuti variabel tersebut.

---

## 13. Riwayat perubahan terakhir

| Area | Perubahan | File terkait |
|---|---|---|
| Tema | Toggle gelap/terang, default gelap, anti-flash, token CSS, meta `theme-color` | `app/globals.css`, `app/layout.tsx`, `lib/theme.ts`, `Navbar.tsx` |
| Bahasa | Konten ID lengkap, kamus UI, toggle, deteksi browser, `html lang` | `content/profile.id.json`, `lib/i18n.ts`, `SiteProvider.tsx`, `Navbar.tsx` |
| Urutan | Hero → 01 Pengalaman → 02 Cerita → 03 Ringkasan → 04 Proyek → 05 Galeri → 06 Kontak | `app/page.tsx`, section, `Navbar.tsx`, `CommandPalette.tsx` |
| Kontak | Redesign dua kolom, headline besar, salin email, jam live, kartu sinyal kontak | `Footer.tsx` |
| Interaksi | Command palette, filter galeri, highlight section aktif, copy feedback | `CommandPalette.tsx`, `lib/command.ts`, `GallerySection.tsx`, `Navbar.tsx` |
| Studi kasus | Metadata tetap server; konten dipindah ke client agar ikut locale | `app/projects/[slug]/page.tsx`, `CaseStudy.tsx` |
| Cerita | Crossfade dipersempit agar dua judul bab tidak bertumpuk saat transisi | `StorySection.tsx` |
| Hero | Warna hover huruf dipindah dari Motion ke CSS; memperbaiki huruf B/“ah” yang tertinggal warna lama setelah ganti tema | `TextEffects.tsx` |
| Responsif | Email kontak diperkecil di layar sempit; audit 320–1920px | `Footer.tsx` |
| Responsif lanjutan | Menu landscape bisa di-scroll, Cerita statis di viewport pendek, `svh` untuk iOS, snapshot server compact, indikator dev disembunyikan | `Navbar.tsx`, `useReducedMotion.ts`, `StorySection.tsx`, `Hero.tsx`, `app/layout.tsx`, `next.config.ts` |
| Navbar mobile | Auto-hide dimatikan di bawah 1024px agar hamburger selalu terjangkau; target sentuh 44px | `Navbar.tsx` |
| Dolly zoom | Mode efek kamera global: dua latar `translateZ` digerakkan `--dolly`, toggle di command palette, dipulihkan sebelum paint, persist di `localStorage` | `DollyZoom.tsx`, `lib/dollyzoom.ts`, `app/globals.css`, `app/layout.tsx`, `CommandPalette.tsx`, `lib/i18n.ts` |
| Dokumentasi | Panduan proyek ini + pembaruan README | `docs/PROJECT_GUIDE.md`, `README.md` |

Catatan bug hero: sebelumnya `whileHover` di `MagneticLetterText` menulis `color` inline.
Huruf yang pernah di-hover menyimpan warna tema lama, sehingga setelah toggle tema huruf
pertama/terakhir tampak gelap di latar gelap atau putih di latar terang. Sekarang Motion
hanya mengatur transform, dan warna hover ditangani class `hover:text-accent`.

---

## 14. Invarian dan jebakan

1. **Dua profil harus sinkron.** Tambah field di satu sisi → tambah di sisi lain.
2. **`MessageKey` berasal dari `idMessages`.** Menambah key hanya di satu kamus akan gagal typecheck.
3. **Urutan section ada di beberapa tempat.** `app/page.tsx`, `Navbar.links`, dan
   `CommandPalette.sectionLinks` harus searah. Nomor label hardcoded di tiap section.
4. **Footer adalah global.** Jangan menambahkan Footer kedua di `page.tsx`.
5. **`ScrambleText` memakai `key={text}`.** Jangan menghapus key; tanpanya teks tidak
   ter-reset saat locale berubah.
6. **Jangan animasikan `color` lewat Motion pada nama hero.** Gunakan class CSS agar
   warna selalu mengikuti tema.
7. **`useReducedMotion()` sengaja `false`.** Animasi penuh adalah keputusan desain saat ini.
8. **Locale server selalu `id`.** Jangan membaca `localStorage` saat render server.
9. **Metadata/SEO tetap English.** Perubahan locale hanya di client.
10. **Manifest media adalah sumber galeri.** Menambah file tanpa entri JSON tidak akan tampil.
11. **Beberapa id foto hardcoded** di Hero, Experience, Story. Ganti id = perbarui komponen.
12. **Video hanya di filter “Semua”.** Ini disengaja agar filter foto tetap ringkas.
13. **Theme script harus tetap di `<head>`** dan `suppressHydrationWarning` tetap ada di `<html>`.
14. **`public/cv.pdf` adalah satu-satunya file CV.** Ganti isinya, bukan path-nya.
15. **`next.config.ts` memakai loader Tailwind Turbopack.** Jangan hapus tanpa mengganti setup CSS.

---

## 15. Untuk AI berikutnya — urutan kerja yang disarankan

1. Baca dokumen ini, `AGENTS.md`, lalu `content/profile.json` dan `lib/i18n.ts`.
   `AGENTS.md` memperingatkan bahwa Next.js 16 punya breaking changes; baca panduan
   terkait di `node_modules/next/dist/docs/` sebelum mengubah API/framework.
2. Tentukan apakah perubahan menyentuh teks, data, layout, tema, atau logika i18n.
3. Cari referensi dengan `grep` sebelum mengedit; banyak label/nomor terduplikasi.
4. Edit file sekecil mungkin; jangan menambah dependency untuk hal yang sudah ada.
5. Untuk perubahan yang terlihat: jalankan dev server, uji di 1440px dan 390px minimal,
   lalu cek 320px untuk overflow.
6. Jalankan `npm run lint`, `npx tsc --noEmit`, dan `npm run build`.
7. Perbarui bagian 13 (changelog) dan bagian terkait di dokumen ini.
8. Jangan menghapus `scripts/verify-motion.mjs`; itu satu-satunya smoke test animasi.

Jika ragu antara mengubah data atau kode: ubah data dulu. Sebagian besar konten, galeri,
dan daftar proyek sudah digerakkan oleh JSON/manifest.
