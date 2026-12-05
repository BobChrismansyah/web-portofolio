import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import profile from "@/content/profile.json";

export const dynamic = "force-static";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = `${profile.name} — ${profile.role}`;
export const runtime = "nodejs";

export default async function Image() {
  const bytes = await readFile(join(process.cwd(), "public/media/photos/bob-640.webp"));
  const portrait = `data:image/webp;base64,${bytes.toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#08090b", padding: 56 }}>
        <div style={{
          display: "flex", width: "100%", height: "100%", alignItems: "center", gap: 52,
          padding: 44, borderRadius: 36, border: "1px solid #1e2a24",
          background: "linear-gradient(135deg, #0b0f0d 0%, #08090b 70%)",
        }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={portrait} width={320} height={430} alt="" style={{ borderRadius: 26, objectFit: "cover" }} />
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 10, height: 10, borderRadius: 99, background: "#00ff99" }} />
              <span style={{ fontSize: 20, color: "#00ff99", letterSpacing: 5 }}>PORTFOLIO</span>
            </div>
            <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.02, marginTop: 22, color: "#f5f5f6" }}>{profile.name}</div>
            <div style={{ fontSize: 23, color: "#9a9da6", marginTop: 18, lineHeight: 1.4 }}>{profile.role}</div>
            <div style={{ display: "flex", gap: 18, marginTop: 30, fontSize: 18, color: "#6f737c" }}>
              <span>{profile.contact.location}</span>
              <span>·</span>
              <span>{profile.stats[0].value}+ years</span>
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
