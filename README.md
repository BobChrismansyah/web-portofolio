## Next Update: bisa rensosive mobile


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
- `public/media/` — aset WebP/AVIF, MP4/WebM, dan poster yang sudah dioptimasi.
- `public/cv.pdf` — CV yang diunduh dari beberapa tombol.
- Script pemrosesan media lama tidak disertakan; cara menambah media ada di
  [`docs/PROJECT_GUIDE.md`](docs/PROJECT_GUIDE.md) bagian 8.

## Architecture

- `app/layout.tsx` — shell global: metadata, font, script tema sebelum paint, provider,
  Navbar, Footer, command palette, cursor, dan scroll progress.
- `app/page.tsx` — urutan section beranda; halaman studi kasus ada di `app/projects/[slug]`.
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
