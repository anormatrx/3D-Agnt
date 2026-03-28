// server\ai\main.ai.cjs
// المحرك الرئيسي - Max + MiniMax

const max = require('./max.cjs');
const { executeTask } = require('./mini-executor.cjs');

async function main() {
  const prompt = `
    أريد تطوير مشروع AI Agent Hub.
    أساسًا:
    - اقرأ ملفات docs\\شرح.txt و docs\\تفصيل.txt و docs\\الكود البرمجي.txt.
    - قم بتنظيم src إلى components/hooks/utils.
    - أنشئ ملف ThreeBackground.jsx في src/components.
    - أعدّل AICommandBar.jsx لدعم Three.js.
    - اكتب خطة تنفيذية بصيغة JSON.
  `;

  console.log("🚀 بدء دورة Max + MiniMax");

  try {
    const plan = await max.getPlan(prompt);
    console.log("\n📋 Max وضع الخطة:", JSON.stringify(plan, null, 2));

    plan.steps.forEach(step => {
      executeTask(step);
    });

    console.log("\n✅ الدورة انتهت بنجاح!");
  } catch (e) {
    console.error("❌ خطأ في Max أو MiniMax:", e.message);
  }
}

main();