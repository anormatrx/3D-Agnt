import React from "react";
import { Html } from "@react-three/drei";

export default function KimiLogPanel({ logs = [] }) {
  return (
    <Html position={[2, 1, -1.5]} transform occlude>
      <div style={{
        width: 220,
        height: 160,
        overflowY: "auto",
        background: "rgba(10, 10, 14, 0.85)",
        border: "1px solid #555",
        borderRadius: 14,
        padding: "8px 10px",
        color: "#fff",
        fontSize: 11,
        fontFamily: "Arial, sans-serif",
        boxShadow: "0 0 20px rgba(80,80,120,0.4)",
        backdropFilter: "blur(8px)",
        direction: "rtl"
      }}>
        <div style={{
          fontSize: 13,
          fontWeight: 700,
          marginBottom: 8,
          borderBottom: "1px solid #444",
          paddingBottom: 4,
        }}>
          🧙 سجل كيمي
        </div>
        {logs.length === 0 ? (
          <div style={{ opacity: 0.4 }}>لا سجلات حاليًا</div>
        ) : (
          <div>
            {logs.map((log, i) => {
              const color =
                log.level === "ERROR" ? "#ef4444" :
                log.level === "WARNING" ? "#f59e0b" :
                "#22c55e";
              return (
                <div key={i} style={{ marginBottom: 4, lineHeight: 1.2 }}>
                  <span style={{
                    color,
                    fontWeight: 700,
                    fontSize: 10,
                  }}>
                    [{log.level}]{" "}
                  </span>
                  <span style={{ fontSize: 10 }}>
                    {new Date(log.timestamp).toLocaleTimeString()}
                  </span>
                  <br />
                  <span style={{ color: "#ccc" }}>
                    {log.message.length > 60
                      ? log.message.substring(0, 60) + "..."
                      : log.message}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Html>
  );
}
