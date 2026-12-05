import photos from "@/content/generated/photos.json";
import videos from "@/content/generated/videos.json";
import multimedia from "@/content/generated/multimedia.json";
import caseStudies from "@/content/generated/case-studies.json";

export const photoList = photos.photos;
export const videoList = videos.videos;
export const multimediaPhotos = multimedia.photos;
export const multimediaVideos = multimedia.videos;
export const caseStudyPhotos = caseStudies.photos;
export type Photo = (typeof photoList)[number];
export type Video = (typeof videoList)[number];
export type MultimediaPhoto = (typeof multimediaPhotos)[number];
export type MultimediaVideo = (typeof multimediaVideos)[number];
export const heroPhoto = photoList.find((p) => p.hero) ?? photoList[0];
export const photo = (id: string) => photoList.find((p) => p.id === id);
export const caseStudyPhoto = (id: string) => caseStudyPhotos.find((p) => p.id === id);
export const webp = (p: { variants: { width: number; webp: string }[] }, width = 1280) =>
  p.variants.find((v) => v.width === width)?.webp ?? p.variants.at(-1)!.webp;
