import React from "react";
import { Html } from "@react-three/drei";

function IndonesiaCodeEditor3D({ code, setCode, onRun, onRunWithFix }) {
  return (
    <Html
      position={[-0.5, 1.2, -1]}
      transform
      occlude
      pointerEvents="auto"
    >
      <div
        onPointerDown={(e) => e.stopPropagation()}
        style={{
          width: 440,
          height: 280,
          background: "linear-gradient(145deg, #001d3d, #001326)",
          border: "2px solid #00a8ff",
          borderRadius: 12,
          padding: "10px 12px",
          color: "#fff700",
          fontFamily: "Indonesia, monospace",
          fontSize: 12,
          boxShadow: "0 0 20px rgba(3,244,255,0.3)",
        }}
      >
        <div style={{
          fontWeight: 700,
          fontSize: 14,
          marginBottom: 8,
          textAlign: "center",
          textShadow: "0 0 10px rgba(255,247,0,0.5)"
        }}>
          🇮🇩 Indonesia Code Editor
        </div>

        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="# اكتب كود Python هنا..."
          style={{
            width: "100%",
            height: 180,
            background: "rgba(10,10,30,0.85)",
            border: "1px solid #ff6b35",
            borderRadius: 6,
            padding: 8,
            fontSize: 12,
            color: "#fff700",
            fontFamily: "Consolas, monospace",
            resize: "none",
            outline: "none",
          }}
        />

        <div style={{
          display: "flex",
          gap: 8,
          marginTop: 8,
        }}>
          <button
            style={{
              background: "linear-gradient(90deg, orange, #ff6b35)",
              color: "#fff",
              border: "1px solid #ff6b35",
              padding: "6px 10px",
              borderRadius: 6,
              fontSize: 12,
              cursor: "pointer",
              fontWeight: 600,
              flex: 1,
            }}
            onClick={onRun}
          >
            ▶️ تنفيذ
          </button>
          <button
            style={{
              background: "linear-gradient(90deg, #00a8ff, #008cd6)",
              color: "#fff",
              border: "1px solid #00a8ff",
              padding: "6px 10px",
              borderRadius: 6,
              fontSize: 12,
              cursor: "pointer",
              fontWeight: 600,
              flex: 1,
            }}
            onClick={onRunWithFix}
          >
            🛠️ تصحيح + تنفيذ
          </button>
        </div>
      </div>
    </Html>
  );
}

export default IndonesiaCodeEditor3D;
