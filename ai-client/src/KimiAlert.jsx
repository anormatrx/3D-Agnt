import React from "react";
import { Html } from "@react-three/drei";

export default function KimiAlert({ alert }) {
  if (!alert) return null;

  const bgColor = alert.severity === "critical" ? "#ef4444" :
                  alert.severity === "warning" ? "#f59e0b" : "#22c55e";

  return (
    <Html position={[0, 1.3, -1.5]} center transform occlude>
      <div style={{
        padding: "12px 16px",
        background: bgColor,
        color: "white",
        borderRadius: 12,
        fontSize: 14,
        fontWeight: 600,
        minWidth: 200,
        textAlign: "center",
        boxShadow: "0 4px 20px rgba(0,0,0,0.4)",
        backdropFilter: "blur(4px)",
        direction: "rtl"
      }}>
        🧙 {alert.message}
      </div>
    </Html>
  );
}
