import { ImageResponse } from "next/og";
import { siteConfig } from "@/lib/site";

export const alt = `${siteConfig.name} — ${siteConfig.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const TAGS = ["Rust", "Linux Internals", "ESP32-C6", "IoT", "TypeScript"];

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          padding: "44px",
          backgroundColor: "#010c15",
          fontFamily: "monospace",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            backgroundColor: "#0d1117",
            border: "2px solid #30363d",
            borderRadius: "20px",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "56px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 28px",
              backgroundColor: "#161b22",
              borderBottom: "1px solid #30363d",
              fontSize: "18px",
              color: "#8b949e",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div
                style={{
                  width: "12px",
                  height: "12px",
                  borderRadius: "9999px",
                  backgroundColor: "#30363d",
                }}
              />
              <div
                style={{
                  width: "12px",
                  height: "12px",
                  borderRadius: "9999px",
                  backgroundColor: "#30363d",
                }}
              />
              <div
                style={{
                  width: "12px",
                  height: "12px",
                  borderRadius: "9999px",
                  backgroundColor: "#30363d",
                }}
              />
              <span style={{ marginLeft: "12px", color: "#e6edf3" }}>
                {siteConfig.handle}
              </span>
            </div>
            <div style={{ display: "flex", gap: "20px", color: "#6e7681" }}>
              <span>_hello</span>
              <span>_about_me</span>
              <span>_projects</span>
              <span>_contact_me</span>
            </div>
          </div>

          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              padding: "54px 60px",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  fontSize: "22px",
                  color: "#607b96",
                }}
              >
                <span>{"//"}</span>
                <span>{siteConfig.location}</span>
              </div>

              <div
                style={{
                  fontSize: "64px",
                  fontWeight: 700,
                  color: "#e6edf3",
                  lineHeight: 1.08,
                  letterSpacing: "-0.02em",
                }}
              >
                {siteConfig.name}
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "14px",
                  fontSize: "30px",
                  color: "#2f81f7",
                }}
              >
                <span>&gt;</span>
                <span>{siteConfig.role}</span>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "24px",
              }}
            >
              <div style={{ display: "flex", gap: "12px" }}>
                {TAGS.map((tag) => (
                  <div
                    key={tag}
                    style={{
                      display: "flex",
                      padding: "8px 16px",
                      borderRadius: "8px",
                      border: "1px solid #30363d",
                      backgroundColor: "#010409",
                      color: tag === "Rust" ? "#f78166" : "#8b949e",
                      fontSize: "18px",
                    }}
                  >
                    {tag}
                  </div>
                ))}
              </div>

              <div style={{ fontSize: "18px", color: "#6e7681" }}>
                maxim-mertsalov.vercel.app
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
