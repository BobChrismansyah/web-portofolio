import photos from "@/content/generated/photos.json";
import videos from "@/content/generated/videos.json";

export const photoList = photos.photos;
export const videoList = videos.videos;
export type Photo = (typeof photoList)[number];
export type Video = (typeof videoList)[number];
export const heroPhoto = photoList.find((p) => p.hero) ?? photoList[0];
export const photo = (id: string) => photoList.find((p) => p.id === id);
export const webp = (p: Photo, width = 1280) =>
  p.variants.find((v) => v.width === width)?.webp ?? p.variants.at(-1)!.webp;
