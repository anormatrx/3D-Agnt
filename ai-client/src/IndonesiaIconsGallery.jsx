import React, { useState } from "react";
import { Html } from "@react-three/drei";

function IndonesiaIconsGallery({ icons = [] }) {
  const [selectedIcon, setSelectedIcon] = useState(null);

  return (
    <Html position={[0.5, 1.2, -1]} transform occlude>
      <div style={{
        width: 360,
        height: 300,
        background: "linear-gradient(145deg, #0a2d4d, #061b30)",
        border: "2px solid #00a8ff",
        borderRadius: 12,
        padding: "10px 12px",
        color: "#fff",
        fontFamily: "Indonesia, sans-serif",
        fontSize: 12,
        boxShadow: "0 0 20px rgba(3,244,255,0.3)",
      }}>
        <div style={{
          fontWeight: 700,
          fontSize: 14,
          marginBottom: 8,
          textAlign: "center",
          textShadow: "0 0 10px rgba(255,244,255,0.5)",
        }}>
          🇮🇩 Indonesia Icons Gallery
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, maxHeight: 200, overflowY: "auto" }}>
          {icons.map((icon, i) => (
            <div
              key={i}
              onClick={() => setSelectedIcon(icon)}
              style={{
                width: 48,
                height: 48,
                background: "rgba(10,10,30,0.85)",
                border: "1px solid #ff6b35",
                borderRadius: 6,
                display: "grid",
                placeItems: "center",
                cursor: "pointer",
                transition: "transform 0.2s",
              }}
            >
              <img
                src={icon.url}
                alt={icon.name}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  borderRadius: 4,
                }}
              />
            </div>
          ))}
        </div>

        {selectedIcon && (
          <div style={{
            marginTop: 8,
            padding: 8,
            background: "rgba(10,10,30,0.85)",
            border: "1px solid #00a8ff",
            borderRadius: 8,
          }}>
            <div style={{ fontWeight: 700 }}>{selectedIcon.name}</div>
            <div style={{ fontSize: 12, opacity: 0.8 }}>
              {selectedIcon.size}x{selectedIcon.size} PNG
            </div>
            <button
              style={{
                marginTop: 4,
                background: "linear-gradient(90deg, #00a8ff, #008cd6)",
                color: "#fff",
                border: "1px solid #00a8ff",
                padding: "4px 8px",
                borderRadius: 4,
                fontSize: 12,
                cursor: "pointer",
              }}
              onClick={() => setSelectedIcon(null)}
            >
              إغلاق
            </button>
          </div>
        )}
      </div>
    </Html>
  );
}

export default IndonesiaIconsGallery;
