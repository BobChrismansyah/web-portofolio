#!/usr/bin/env node
// Builds the multimedia documentation set from the source folder.
//   npm run media:multimedia            # only new/changed files
//   npm run media:multimedia -- --force # re-encode everything
//
// Large camera files are re-encoded to web-friendly MP4 (H.264, faststart),
// photos become WebP/AVIF variants, and both get a poster/blur placeholder.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SOURCE = path.resolve(ROOT, process.argv.find((a) => a.startsWith("--source="))?.slice(9) ?? "../videofoto yang pernah saya edit");
const OUT = path.join(ROOT, "public", "media", "multimedia");
const MANIFEST = path.join(ROOT, "content", "generated", "multimedia.json");
const FORCE = process.argv.includes("--force");

const VIDEO_EXT = new Set([".mp4", ".mov", ".m4v", ".webm", ".mkv"]);
const IMAGE_EXT = new Set([".png", ".jpg", ".jpeg", ".webp", ".avif"]);

const CAPTIONS = {
  "0921(3).mp4": "Video sapaan & pengumuman jemaat",
  "1109(1).mp4": "Konten edukasi kesehatan — Memicu Osteoporosis",
  "Baksos2026_6.mp4": "Dokumentasi Bakti Sosial 2026",
  "Info (minggu4).mp4": "Info mingguan jemaat",
  "MBDK  3.mp4": "Konten kreatif green screen",
  "MingguTerahir.mp4": "Video perayaan minggu terakhir",
  "Timeline 1.mov": "Music video & montage perayaan",
  "5 Sisopak Serah Terima.png": "Poster Serah Terima Gedung Gereja Toraja Pos PI Bukit Sisopak",
  "banner.png": "Poster ucapan ulang tahun",
  "Poster OPEN DONASI BARANG BEKAS BAKSOS.png": "Poster Open Donasi Barang Bekas Baksos 2026",
};

// Long videos need a later frame; the first seconds are often a dark intro.
const POSTER_AT = { "Timeline 1.mov": 120 };

const slugify = (name) =>
  name.replace(/\.[^.]+$/, "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "media";

const captionFor = (file) => CAPTIONS[file] ?? file.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walk(full));
    else files.push(full);
  }
  return files;
}

function probe(file) {
  const out = execFileSync("ffprobe", [
    "-v", "error",
    "-show_entries", "format=duration",
    "-show_entries", "stream=codec_type,width,height",
    "-of", "json", file,
  ], {encoding: "utf8"});
  const data = JSON.parse(out);
  const video = data.streams?.find((s) => s.codec_type === "video");
  const audio = data.streams?.find((s) => s.codec_type === "audio");
  return {
    duration: Number(data.format?.duration ?? 0),
    width: Number(video?.width ?? 0),
    height: Number(video?.height ?? 0),
    hasAudio: Boolean(audio),
  };
}

function run(args) {
  const result = spawnSync(args[0], args.slice(1), {stdio: ["ignore", "ignore", "inherit"]});
  if (result.status !== 0) throw new Error(`${args[0]} exited with ${result.status}`);
}

async function readManifest() {
  try {
    return JSON.parse(await readFile(MANIFEST, "utf8"));
  } catch {
    return {photos: [], videos: [], failed: []};
  }
}

const even = (n) => Math.max(2, Math.round(n / 2) * 2);
const fresh = async (source, outputs) => {
  const src = (await stat(source)).mtimeMs;
  for (const output of outputs) {
    if (!existsSync(output)) return false;
    if ((await stat(output)).mtimeMs < src) return false;
  }
  return true;
};

async function buildPhoto(file, previous) {
  const original = path.basename(file);
  const id = slugify(original);
  const outDir = path.join(OUT, "photos");
  const meta = await sharp(file).metadata();
  const width = meta.width ?? 0;
  if (!width) throw new Error("could not read image dimensions");
  const aspect = Number(((meta.width ?? 1) / (meta.height ?? 1)).toFixed(4));
  const widths = [640, 1280, 1920].filter((w) => w < width);
  widths.push(Math.min(width, 1920));
  const uniqueWidths = [...new Set(widths)].sort((a, b) => a - b);
  const variants = uniqueWidths.map((w) => ({
    width: w,
    webp: `/media/multimedia/photos/${id}-${w}.webp`,
    avif: `/media/multimedia/photos/${id}-${w}.avif`,
  }));

  const prev = previous.photos?.find((p) => p.original === original && p.variants?.length === variants.length);
  const outputs = variants.flatMap((v) => [path.join(ROOT, "public", v.webp), path.join(ROOT, "public", v.avif)]);
  if (!FORCE && prev && await fresh(file, outputs)) {
    return {...prev, caption: captionFor(original)};
  }

  await mkdir(outDir, {recursive: true});
  const base = sharp(file).rotate().flatten({background: "#0b0d10"});
  for (const variant of variants) {
    const img = base.clone().resize({width: variant.width, withoutEnlargement: true});
    await img.clone().webp({quality: 80, effort: 5}).toFile(path.join(ROOT, "public", variant.webp));
    await img.clone().avif({quality: 55, effort: 4}).toFile(path.join(ROOT, "public", variant.avif));
  }

  const blur = await sharp(file).rotate().resize(16).webp({quality: 30}).toBuffer();
  return {
    id,
    original,
    width: meta.width,
    height: meta.height,
    aspect,
    takenAt: null,
    year: null,
    blurDataURL: `data:image/webp;base64,${blur.toString("base64")}`,
    variants,
    alt: captionFor(original),
    caption: captionFor(original),
    group: "multimedia",
  };
}

async function buildVideo(file, previous) {
  const original = path.basename(file);
  const id = slugify(original);
  const outDir = path.join(OUT, "videos");
  const mp4Path = path.join(outDir, `${id}.mp4`);
  const posterPath = path.join(outDir, `${id}-poster.jpg`);
  const prev = previous.videos?.find((v) => v.original === original);
  if (!FORCE && prev && await fresh(file, [mp4Path, posterPath])) {
    return {...prev, caption: captionFor(original)};
  }

  const info = probe(file);
  if (!info.width || !info.height || !info.duration) throw new Error("could not read video metadata");
  const landscape = info.width >= info.height;
  const outWidth = even(Math.min(landscape ? 1280 : 720, info.width));
  const outHeight = even(outWidth * (info.height / info.width));

  await mkdir(outDir, {recursive: true});
  console.log(`\n→ ${original} (${Math.round(info.duration)}s, ${info.width}x${info.height})`);
  run([
    "ffmpeg", "-hide_banner", "-loglevel", "error", "-stats", "-y",
    "-i", file,
    "-map", "0:v:0", "-map", "0:a:0?",
    "-vf", `scale=${outWidth}:${outHeight}:flags=lanczos,fps=30,setsar=1`,
    "-c:v", "libx264", "-preset", "medium", "-crf", "27",
    "-maxrate", landscape ? "2500k" : "1800k", "-bufsize", landscape ? "5000k" : "3600k",
    "-profile:v", "main", "-level", "4.0", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "96k", "-ac", "2",
    "-movflags", "+faststart", "-sn", "-dn",
    mp4Path,
  ]);

  const posterAt = POSTER_AT[original] ?? Math.min(5, Math.max(0.5, info.duration * 0.1));
  run([
    "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
    "-ss", String(posterAt), "-i", file,
    "-frames:v", "1", "-vf", `scale=${outWidth}:${outHeight}:flags=lanczos`,
    "-q:v", "3", posterPath,
  ]);

  const {size} = await stat(mp4Path);
  return {
    id,
    original,
    duration: Number(info.duration.toFixed(2)),
    width: outWidth,
    height: outHeight,
    aspect: Number((outWidth / outHeight).toFixed(4)),
    mp4: `/media/multimedia/videos/${id}.mp4`,
    poster: `/media/multimedia/videos/${id}-poster.jpg`,
    sizeMB: Number((size / 1024 / 1024).toFixed(2)),
    caption: captionFor(original),
    group: "multimedia",
  };
}

async function main() {
  if (!existsSync(SOURCE)) throw new Error(`source folder not found: ${SOURCE}`);
  if (!existsSync(path.join(ROOT, "node_modules", "sharp"))) {
    throw new Error("sharp is missing; run npm install first");
  }
  try {
    execFileSync("ffmpeg", ["-version"], {stdio: "ignore"});
  } catch {
    throw new Error("ffmpeg/ffprobe not found in PATH; install ffmpeg first");
  }
  const previous = await readManifest();
  const files = (await walk(SOURCE)).sort((a, b) => a.localeCompare(b));
  const photos = [];
  const videos = [];
  const failed = [];

  for (const file of files) {
    const ext = path.extname(file).toLowerCase();
    try {
      if (IMAGE_EXT.has(ext)) photos.push(await buildPhoto(file, previous));
      else if (VIDEO_EXT.has(ext)) videos.push(await buildVideo(file, previous));
    } catch (error) {
      failed.push({file: path.basename(file), error: String(error.message ?? error)});
      console.error(`FAILED ${path.basename(file)}: ${error.message ?? error}`);
    }
  }

  photos.sort((a, b) => a.original.localeCompare(b.original));
  videos.sort((a, b) => a.original.localeCompare(b.original));
  await mkdir(path.dirname(MANIFEST), {recursive: true});
  await writeFile(MANIFEST, `${JSON.stringify({photos, videos, failed}, null, 2)}\n`);
  console.log(`\n${photos.length} photo(s), ${videos.length} video(s), ${failed.length} failed`);
  console.log(`manifest: ${path.relative(ROOT, MANIFEST)}`);
  if (failed.length) process.exitCode = 1;
}

main().catch((error) => {
  console.error(error.message ?? error);
  process.exit(1);
});
