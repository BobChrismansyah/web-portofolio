# Bob Chrismansyah — cinematic scroll portfolio

Portfolio pribadi dengan tema gelap/terang, bahasa Indonesia/Inggris, command palette,
studi kasus proyek, dan galeri interaktif. Dibangun dengan Next.js 16 App Router,
TypeScript, Tailwind CSS v4, Motion, Lenis, GSAP ScrollTrigger, dan lucide-react.

**Dokumentasi lengkap** (arsitektur, diagram, peta file, alur tema/i18n, panduan perubahan,
changelog): [`docs/PROJECT_GUIDE.md`](docs/PROJECT_GUIDE.md).

## Run

```bash
npm install
npm run dev
npm run lint
npm run build
npm run start
```

Set `NEXT_PUBLIC_SITE_URL` (see `.env.example`) before deploying so canonical and OpenGraph URLs
are correct. Any Next.js host works; Vercel is the project default.

## Content

- `content/profile.json` — konten Inggris, sekaligus sumber tipe `Profile`.
- `content/profile.id.json` — terjemahan Indonesia; strukturnya harus sama.
- `content/generated/` — manifest foto/video yang dipakai `lib/media.ts`.
- `content/generated/multimedia.json` — manifest halaman `/multimedia`.
- `content/generated/case-studies.json` — screenshot dokumentasi studi kasus.
- `content/source/` — foto sumber yang diberikan (story dan selected work).
- `public/media/` — aset WebP/AVIF, MP4/WebM, dan poster yang sudah dioptimasi.
- `public/media/multimedia/` — hasil kompresi dokumentasi dari folder
  `../videofoto yang pernah saya edit`; proses ulang dengan `npm run media:multimedia`
  (`-- --force` untuk semua file).
- `public/cv.pdf` — CV yang diunduh dari beberapa tombol.
- Cara menambah media ada di [`docs/PROJECT_GUIDE.md`](docs/PROJECT_GUIDE.md) bagian 8.

## Architecture

- `app/layout.tsx` — shell global: metadata, font, script tema sebelum paint, provider,
  Navbar, Footer, command palette, cursor, dan scroll progress.
- `app/page.tsx` — urutan section beranda; halaman studi kasus ada di `app/projects/[slug]`,
  halaman multimedia di `app/multimedia`.
- `components/providers/` — Lenis/ScrollTrigger dan `SiteProvider` (locale, profil, `t()`).
- `components/sections/` — section sesuai urutan tampil.
- `components/motion/` — scroll, parallax, reveal, cursor, magnetic, tilt, dan text effects.
- `components/ui/` — command palette, scroll progress, dan lightbox.
- `lib/` — i18n, tema, media, format tanggal, command store, dan util pointer/motion.
- `app/opengraph-image.tsx` — kartu OG 1200×630 dari foto profil.

## Animasi

Animasi berjalan penuh secara default. `lib/useReducedMotion.ts` sengaja mengembalikan `false`,
termasuk saat perangkat meminta "reduce motion". Di layar `< 768px`, Cerita memakai daftar statis
dan kartu Proyek tidak sticky; cursor kustom serta hover video hanya aktif pada pointer presisi.

Untuk menghormati pengaturan perangkat lagi, ubah `useReducedMotion()` menjadi
`return useOsReducedMotion();` dan hapus opsi `respectReducedMotion: false` di
`components/providers/SmoothScrollProvider.tsx`. Lihat `docs/PROJECT_GUIDE.md` bagian 9.

Cek otomatis di browser sungguhan:

```bash
npm i && npx playwright install chromium
npm run build && npm run start      # terminal 1
npm run verify:motion               # terminal 2
```

## Tes di HP (iPhone / Android)

1. Komputer dan HP harus di Wi-Fi yang sama. Jalankan: `npm run dev -- -H 0.0.0.0`
2. Buka `http://<IP-komputer>:3000` di HP (cek IP: `ipconfig` di Windows, `ifconfig` di macOS/Linux).
3. Next.js 16 memblokir script dev dari alamat selain `localhost`, sehingga di HP menu, tema, dan bahasa tidak merespons.
   `next.config.ts` sudah mengizinkan alamat jaringan lokal (`192.168.*.*`, `10.*.*.*`, `172.*.*.*`, `*.local`).
   Setelah mengubah `next.config.ts`, **restart** `npm run dev`. Jika IP Anda di luar rentang itu, tambahkan ke `allowedDevOrigins`.

Cek otomatis ukuran layar HP (emulasi di browser, bukan Safari iOS asli):

```bash
npm run build && npm run start      # terminal 1
npm run verify:mobile               # terminal 2
```
