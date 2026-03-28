import React from "react";
import { Html } from "@react-three/drei";

export default function KimiStatusPanel({ status, lastCheck, issuesCount }) {
  const color =
    status === "Alive" ? "#22c55e" :
    status === "Issues" ? "#f59e0b" :
    "#ef4444";

  return (
    <Html position={[-1.8, 1.5, -1.5]} transform occlude>
      <div style={{
        minWidth: 180,
        background: "rgba(10, 10, 14, 0.75)",
        border: `1px solid ${color}`,
        borderRadius: 14,
        padding: "10px 12px",
        color: "#fff",
        fontFamily: "sans-serif",
        boxShadow: `0 0 20px ${color}33`,
        backdropFilter: "blur(8px)",
        direction: "rtl"
      }}>
        <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 6 }}>
          🧙 كيمي
        </div>
        <div style={{ color, fontWeight: 700 }}>
          {status === "Alive" ? "✅ نشط" : 
           status === "Issues" ? "⚠️ مشاكل" : 
           status === "Dead" ? "❌ متوقف" : 
           "🟡 غير معروف"}
        </div>
        <div style={{ fontSize: 12, opacity: 0.8, marginTop: 6 }}>
          آخر فحص: {lastCheck || "—"}
        </div>
        <div style={{ fontSize: 12, opacity: 0.8 }}>
          عدد المشاكل: {issuesCount ?? 0}
        </div>
      </div>
    </Html>
  );
}
