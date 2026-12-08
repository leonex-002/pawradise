import { ImageResponse } from "next/og";

export const alt = "Pawradise — Hər pəncəyə bir yuva, hər həyata bir ümid.";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "linear-gradient(135deg, #FFF8EE 0%, #DDEFE4 100%)",
          color: "#222222",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "18px",
              background: "#245C46",
              color: "#FFF8EE",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "28px",
              fontWeight: 700,
            }}
          >
            P
          </div>
          <span
            style={{
              fontSize: "34px",
              fontWeight: 700,
              color: "#245C46",
            }}
          >
            Pawradise
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "60px",
              fontWeight: 800,
              lineHeight: 1.12,
              color: "#1B3B2E",
              maxWidth: "960px",
            }}
          >
            Hər pəncəyə bir yuva, hər həyata bir ümid.
          </div>
          <div
            style={{
              fontSize: "26px",
              color: "#3F534A",
              maxWidth: "880px",
            }}
          >
            Azərbaycanın 14 iqtisadi rayonu üzrə sahibsiz heyvanların xilas
            edilməsi və pulsuz sahibləndirilməsi platforması.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "16px",
          }}
        >
          {["Pulsuz sahibləndirmə", "14 İqtisadi Rayon Xəritəsi", "Sığınacaqlar"].map(
            (chip) => (
              <div
                key={chip}
                style={{
                  background: "#245C46",
                  color: "#FFF8EE",
                  padding: "12px 24px",
                  borderRadius: "999px",
                  fontSize: "20px",
                  fontWeight: 600,
                }}
              >
                {chip}
              </div>
            )
          )}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
