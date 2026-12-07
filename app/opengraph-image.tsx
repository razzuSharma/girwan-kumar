import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { site } from "@/lib/site";

// The preview card shown when the site is shared on Facebook, WhatsApp, Viber, X, LinkedIn, etc.
export const alt = `${site.name} — ${site.credentials}, ${site.jobTitle} in Biratnagar, Nepal`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const portrait = await readFile(join(process.cwd(), "public", "og-portrait.jpg"));
  const portraitSrc = `data:image/jpeg;base64,${portrait.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "linear-gradient(135deg, #f0fdfa 0%, #ffffff 55%, #ccfbf1 100%)",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 0 0 80px", width: 760 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 28 }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 18,
                background: "linear-gradient(135deg, #14b8a6, #0f766e)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontSize: 48,
                fontWeight: 700,
              }}
            >
              +
            </div>
            <div
              style={{
                display: "flex",
                padding: "8px 20px",
                borderRadius: 999,
                background: "rgba(20,184,166,0.12)",
                color: "#0f766e",
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: 3,
              }}
            >
              ACCEPTING NEW PATIENTS
            </div>
          </div>
          <div style={{ display: "flex", fontSize: 64, fontWeight: 800, color: "#0f172a", lineHeight: 1.05 }}>
            Dr. Girwan Kumar
          </div>
          <div style={{ display: "flex", fontSize: 64, fontWeight: 800, color: "#0f172a", lineHeight: 1.05 }}>
            Budhathoki
          </div>
          <div style={{ display: "flex", marginTop: 20, fontSize: 32, color: "#0d9488", fontWeight: 700 }}>
            {`${site.credentials} · ${site.jobTitle}`}
          </div>
          <div style={{ display: "flex", marginTop: 14, fontSize: 26, color: "#475569" }}>
            {`${site.hospital}, Biratnagar`}
          </div>
          <div style={{ display: "flex", marginTop: 34, fontSize: 26, color: "#0f172a", fontWeight: 600 }}>
            {`Book an appointment · ${site.phone}`}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", width: 440 }}>
          <img src={portraitSrc} width={400} height={569} alt="" style={{ objectFit: "cover", borderRadius: "48px 48px 0 0" }} />
        </div>
      </div>
    ),
    size
  );
}
