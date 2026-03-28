// server/app-request.js - معالج طلبات التطبيقات
import axios from 'axios';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const SHANNON_AI_API_KEY = process.env.SHANNON_AI_API_KEY;

// تحويل طلب المستخدم إلى Prompt Engineering
const analyzeRequest = async (userPrompt) => {
  const systemPrompt = `
أنت AI Agent متخصص في تحليل طلبات التطبيقات.
المطلوب:
1. صياغة Prompt دقيق للـ Coding Agent
2. تحديد نوع التطبيق: (web/android/windows)
3. اختيار التقنية: (react/python/flutter)
4. تقدير الوقت والتعقيد

أخرج JSON بالهيكل التالي:
{
  "refinedPrompt": "Prompt محسن",
  "appType": "android|windows|web",
  "techStack": "react|python|flutter",
  "complexity": "low|medium|high",
  "estimatedTime": "X hours"
}
`;

  try {
    const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
      model: 'anthropic/claude-3.5-sonnet',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ]
    }, {
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    const content = response.data.choices[0].message.content;
    // استخراج JSON من الرد
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    return jsonMatch ? JSON.parse(jsonMatch[0]) : null;
  } catch (error) {
    console.error('OpenRouter Error:', error.message);
    return null;
  }
};

// توليد كود بايثون للتطبيق
const generatePythonCode = async (refinedPrompt, appType) => {
  const codePrompt = `
اكتب كود Python كامل لتطبيق: ${refinedPrompt}
نوع التطبيق: ${appType}

المتطلبات:
1. كود نظيف وقابل للتشغيل
2. واجهة مستخدم بسيطة (CLI أو GUI باستخدام tkinter)
3. معالجة الأخطاء
4. تعليقات بالعربية

أخرج الكود فقط بدون شرح إضافي.
`;

  try {
    const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
      model: 'anthropic/claude-3.5-sonnet',
      messages: [
        { role: 'system', content: 'أنت مبرمج Python خبير. اكتب كود نظيف وفعال.' },
        { role: 'user', content: codePrompt }
      ]
    }, {
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    return response.data.choices[0].message.content;
  } catch (error) {
    console.error('Code Generation Error:', error.message);
    return null;
  }
};

// مراجعة Shannon AI
const reviewWithShannon = async (code) => {
  try {
    // محاكاة لـ Shannon AI Review (يمكن استبدالها بـ API حقيقي)
    const reviewPrompt = `
قم بمراجعة هذا الكود Python:
${code}

تحقق من:
1. الأمان (no hardcoded secrets)
2. جودة الكود
3.是否存在恶意代码
4. الكفاءة

أرجع: { "approved": true/false, "reasons": ["..."] }
`;

    const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
      model: 'anthropic/claude-3.5-sonnet',
      messages: [
        { role: 'system', content: 'أنت أداة مراجعة كود (Shannon AI). راجع الكود بصرامة.' },
        { role: 'user', content: reviewPrompt }
      ]
    }, {
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    const content = response.data.choices[0].message.content;
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    return jsonMatch ? JSON.parse(jsonMatch[0]) : { approved: false, reasons: ['Parse error'] };
  } catch (error) {
    console.error('Shannon Review Error:', error.message);
    return { approved: false, reasons: [error.message] };
  }
};

// المعالج الرئيسي
export const appRequestHandler = async (req, res) => {
  const { prompt } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  try {
    // الخطوة 1: تحليل الطلب
    const analysis = await analyzeRequest(prompt);
    if (!analysis) {
      return res.status(500).json({ error: 'Failed to analyze request' });
    }

    // الخطوة 2: توليد الكود
    const code = await generatePythonCode(analysis.refinedPrompt, analysis.appType);
    if (!code) {
      return res.status(500).json({ error: 'Failed to generate code' });
    }

    // الخطوة 3: مراجعة Shannon AI
    const review = await reviewWithShannon(code);
    
    if (!review.approved) {
      return res.json({
        message: 'الكود يحتاج مراجعة يدوية',
        status: 'pending_review',
        reasons: review.reasons,
        analysis,
        code
      });
    }

    // الخطوة 4: إعداد المشروع (تمت الموافقة)
    const projectId = Date.now().toString();
    
    res.json({
      message: 'تم إنشاء التطبيق بنجاح!',
      status: 'approved',
      analysis,
      project: {
        id: projectId,
        title: analysis.refinedPrompt.substring(0, 50),
        type: analysis.appType,
        tech: analysis.techStack,
        estimatedTime: analysis.estimatedTime,
        code: code,
        link: `/api/projects/${projectId}/download` // رابط تحميل ZIP
      }
    });

  } catch (error) {
    console.error('App Request Error:', error);
    res.status(500).json({ error: error.message });
  }
};

export default appRequestHandler;
