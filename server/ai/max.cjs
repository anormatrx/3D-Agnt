// max.cjs

const config = require('./config.cjs');
const https = require('https');

// خطة افتراضية محلية
const DEFAULT_PLAN = {
  objective: "تطوير مشروع AI Agent Hub",
  steps: [
    { task: "قراءة ملفات docs", description: "قراءة docs\\شرح.txt و docs\\تفصيل.txt لفهم المشروع" },
    { task: "تنظيم src", description: "تنظيم src إلى components/hooks/utils" },
    { task: "إنشاء ملف ThreeBackground.jsx", description: "إنشاء three.js خلفية متحركة" },
    { task: "تنفيذ أوامر shell", description: "npm install framer-motion lucide-react" }
  ]
};

async function getPlan(prompt) {
  // التحقق من وجود API Key
  if (!config.claude.apiKey || config.claude.apiKey === 'YOUR_CLAUDE_API_KEY') {
    console.log('⚠️  CLAUDE_API_KEY غير مُعيّن، استخدام الوضع المحلي');
    return DEFAULT_PLAN;
  }

  const headers = {
    'Content-Type': 'application/json',
    'x-api-key': config.claude.apiKey,
    'anthropic-version': '2023-06-01'
  };

  const body = JSON.stringify({
    model: config.claude.model,
    messages: [{ role: "user", content: prompt }],
    max_tokens: 1024
  });

  const options = {
    hostname: 'api.anthropic.com',
    path: '/v1/messages',
    method: 'POST',
    headers
  };

  return new Promise((resolve) => {
    const req = https.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => { data += chunk; });

      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          
          // التحقق من وجود خطأ
          if (json.error) {
            console.log('⚠️  خطأ في Claude API:', json.error.message);
            console.log('🤖 استخدام الوضع المحلي');
            return resolve(DEFAULT_PLAN);
          }
          
          const text = json.content?.[0]?.text;
          if (!text) {
            console.log('⚠️  رد غير متوقع من Claude API');
            return resolve(DEFAULT_PLAN);
          }
          
          const plan = JSON.parse(text);
          console.log('✅ Max (Claude API) وضع الخطة');
          resolve(plan);
        } catch (e) {
          console.log('⚠️  خطأ في parse الرد:', e.message);
          console.log('🤖 استخدام الوضع المحلي');
          resolve(DEFAULT_PLAN);
        }
      });
    });

    req.on('error', (err) => {
      console.log('⚠️  خطأ في الاتصال:', err.message);
      console.log('🤖 استخدام الوضع المحلي');
      resolve(DEFAULT_PLAN);
    });
    
    req.write(body);
    req.end();
  });
}

module.exports = { getPlan };
