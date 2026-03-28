import React, { useState } from "react";
import { Html } from "@react-three/drei";

function ICONRoom({ onClose }) {
  const [code, setCode] = useState(`
import os
import sys
from PIL import Image, ImageDraw

# مثال: حفظ أيقونة 32x32
img = Image.new("RGB", (32, 32), color="blue")
draw = ImageDraw.Draw(img)
draw.ellipse((8, 8, 24, 24), fill="white")
img.save("icon32.png")

print("تم إنشاء_icon بنجاح")
`);
  const [output, setOutput] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [iconPath, setIconPath] = useState("icon32.png");
  const [isGeneratingIcon, setIsGeneratingIcon] = useState(false);

  const generateIcon = () => {
    setIsGeneratingIcon(true);
    setTimeout(() => setIsGeneratingIcon(false), 2000);
  };

  const runPythonCode = async () => {
    try {
      const res = await fetch("http://localhost:5001/api/icon/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      setOutput(data.output);
    } catch (err) {
      setOutput("❌ خطأ في الاتصال بالـ ICON Agent");
    }
  };

  const analyzeCode = async () => {
    setIsAnalyzing(true);
    setOutput("🤖 AI Agent يحلل الكود...");
    setSuggestions([]);
    
    try {
      const res = await fetch("http://localhost:5001/api/icon/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      
      if (data.was_fixed) {
        setCode(data.fixed_code);
        setOutput("✅ تم إصلاح الكود تلقائياً!\n\n" + (data.output || ""));
      } else if (data.suggestions && data.suggestions.length > 0) {
        setSuggestions(data.suggestions);
        setOutput("💡 اقتراحات التحسين:\n" + data.suggestions.map(s => "• " + s.message).join("\n"));
      } else {
        setOutput("✅ الكود صحيح! لا توجد أخطاء أو اقتراحات.");
      }
    } catch (err) {
      setOutput("❌ خطأ في الاتصال بـ AI Agent: " + err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <Html position={[0, 1.5, -1]} transform occlude>
      <div style={{
        width: 520,
        height: 400,
        background: "rgba(20,20,60,0.95)",
        border: "2px solid #90f",
        borderRadius: 16,
        padding: "12px 16px",
        color: "#fff",
        fontFamily: "sans-serif",
        zIndex: 1000,
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
          <h3 style={{ margin: 0, fontSize: 16 }}>
            🧩 ICON Room – Python Icon Agent
          </h3>
          <button
            onClick={onClose}
            style={{
              background: "#600",
              border: "none",
              color: "white",
              padding: "4px 8px",
              borderRadius: 4,
              fontSize: 12,
            }}
          >
            × إغلاق
          </button>
        </div>

        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          style={{
            width: "100%",
            height: 180,
            fontSize: 12,
            background: "#000",
            color: "#0f0",
            padding: 8,
            border: "1px solid #444",
            borderRadius: 6,
            fontFamily: "Consolas, monospace",
            resize: "none",
          }}
        />

        <div style={{ display: "flex", gap: 8, marginBottom: 8, marginTop: 8 }}>
          <button
            onClick={runPythonCode}
            style={{
              background: "#090",
              border: "none",
              color: "#fff",
              padding: "6px 10px",
              borderRadius: 6,
              fontSize: 12,
            }}
          >
            ▶ تنفيذ Python
          </button>
          <button
            onClick={analyzeCode}
            disabled={isAnalyzing}
            style={{
              background: isAnalyzing ? "#666" : "#07c",
              border: "none",
              color: "#fff",
              padding: "6px 10px",
              borderRadius: 6,
              fontSize: 12,
              cursor: isAnalyzing ? "wait" : "pointer",
            }}
          >
            {isAnalyzing ? "🤔 يحلل..." : "🧠 AI تحليل"}
          </button>
          <button
            onClick={generateIcon}
            disabled={isGeneratingIcon}
            style={{
              background: isGeneratingIcon ? "#666" : "#ff7c00",
              border: "none",
              color: "#fff",
              padding: "6px 10px",
              borderRadius: 6,
              fontSize: 12,
              cursor: isGeneratingIcon ? "wait" : "pointer",
            }}
          >
            {isGeneratingIcon ? "🖼️ يولد..." : "🖼️ توليد أيقونة"}
          </button>
        </div>

        <div style={{ marginBottom: 8 }}>
          <input
            type="text"
            value={iconPath}
            onChange={(e) => setIconPath(e.target.value)}
            placeholder="اسم الأيقونة (مثال: icon32.png)"
            style={{
              width: "100%",
              padding: "4px 8px",
              fontSize: 11,
              background: "#222",
              color: "#fff",
              border: "1px solid #444",
              borderRadius: 4,
            }}
          />
        </div>

        <div style={{
          background: "#111",
          padding: 8,
          maxHeight: 120,
          overflowY: "auto",
          fontSize: 11,
          border: "1px solid #333",
          borderRadius: 4,
        }}>
          <pre style={{ margin: 0, whiteSpace: "pre-wrap" }}>
            {output || "جاهز للتنفيذ..."}
          </pre>
        </div>
      </div>
    </Html>
  );
}

export default ICONRoom;
