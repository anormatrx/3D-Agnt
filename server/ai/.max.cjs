// server\ai\max.cjs

function getPlan(prompt) {
  const plan = {
    objective: "تطوير مشروع AI Agent Hub",
    steps: [
      {
        task: "قراءة ملفات docs",
        description: "قراءة docs\\شرح.txt و docs\\تفصيل.txt و docs\\الكود البرمجي.txt لفهم المشروع"
      },
      {
        task: "تنظيم src",
        description: "تنظيم src إلى components/hooks/utils"
      },
      {
        task: "إنشاء ملف ThreeBackground.jsx",
        description: "إنشاء three.js خلفية متحركة"
      },
      {
        task: "إضافة Framer Motion و Lucide",
        description: "npm install framer-motion lucide-react"
      }
    ]
  };

  return plan;
}

// صدر الدالة كـ getPlan
module.exports = { getPlan };