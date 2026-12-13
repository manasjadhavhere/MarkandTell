import { ImageResponse } from "next/og";
import { PATH_JOIN, PATH_LEFT, PATH_RIGHT, PATH_TOP } from "@/features/constellation/geometry";
import { site } from "@/content/site";

export const alt = `${site.name} — ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Default share image for every route. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "72px 84px",
          background: "radial-gradient(circle at 78% 45%, #20262c 0%, #11161b 38%, #090b0e 80%)",
          color: "#f2f2f2",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 30, letterSpacing: 4, color: "#bfbfbf", textTransform: "uppercase" }}>
            {site.name}
          </div>
          <div style={{ fontSize: 92, lineHeight: 1, letterSpacing: -4, display: "flex", flexDirection: "column" }}>
            <span>We Build,</span>
            <span>You Grow,</span>
            <span style={{ color: "#d0d7dd", fontStyle: "italic" }}>They Notice.</span>
          </div>
          <div style={{ fontSize: 28, color: "#c0c7cc" }}>Independent creative &amp; digital marketing agency · Mumbai</div>
        </div>
        <svg width="360" height="282" viewBox="-4 -4 109.3 87.2" fill="#d9e0e4">
          <path d={PATH_TOP} />
          <path d={PATH_LEFT} />
          <path d={PATH_RIGHT} />
          <path d={PATH_JOIN} />
        </svg>
      </div>
    ),
    size,
  );
}
