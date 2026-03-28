# مشروع 2026: واجهة 3D Max AI مع Guardian Agent "كيمي"

مشروع فريد من نوعه يجمع بين:

- واجهة **3D Interactive UI** باستخدام **React + Three.js**
- **AI Agent Framework** يتحكم في السيرفرات والواجهة
- **Guardian Agent "كيمي"** يراقب ويُنظّم ويعيد تشغيل السيرفر تلقائيًا 24/7

---

## ✅ الميزات الرئيسية

### واجهة 3D
- 🤖 `Max AI Agent` 3D متحرك
- 👤 `User Avatar` 3D يتفاعل مع المستخدم
- 💬 `SpeechBubble 3D` يعرض ردود AI
- 💡 `3D Light Effects` تأثيرات إضاءة ديناميكية
- 📜 `3D Text Floating Up` نص يطفو ويختفي

### Guardian Agent "كيمي" 🧙
- 👁️ يراقب السيرفر والواجهة 24/7
- 🔄 يعيد التشغيل التلقائي إذا توقف السيرفر
- 🗑️ ينظف ملفات project/logs/cache
- 📝 يسجل السجلات (Logs) ويرسل تنبيهات
- 📊 Dashboard 3D يظهر حالة النظام
- 🚨 تنبيهات ذكية في الـ 3D UI

### Multi-Agent Orchestrator
- 🤝 Microsoft Agent Framework
- 🔗 A2A/MCP API
- 🐍 Python & Node.js hybrid environment

---

## ✅ الهيكل العام للمشروع

```
واجهة خام_نسخة_العمل/
├── server/
│   ├── index.js              # السيرفر الرئيسي
│   ├── api/                  # API endpoints
│   └── routes/
│
├── ai-client/
│   ├── src/
│   │   ├── App.jsx           # التطبيق الرئيسي
│   │   ├── Max3DAgent.jsx    # الـ Agent 3D
│   │   ├── KimiStatusPanel.jsx    # لوحة حالة كيمي
│   │   ├── KimiAlert.jsx          # تنبيهات كيمي
│   │   ├── KimiLogPanel.jsx       # سجلات كيمي
│   │   └── main.jsx
│   ├── public/
│   │   ├── max_ai_agent.glb   # نموذج 3D
│   │   └── fonts/
│   └── package.json
│
├── KimiGuard/
│   ├── kimi-guardian.py      # Guardian Agent
│   ├── config.json           # إعدادات كيمي
│   └── kimi.log              # سجلات كيمي
│
└── README.md                 # هذا الملف
```

---

## ✅ كيف تبدأ؟

### 1. تشغيل السيرفر (Port 5001)
```bash
cd server
npm install
node index.js
```

### 2. تشغيل AI Client - الواجهة 3D (Port 5184)
```bash
cd ai-client
npm install
npm run dev
```

### 3. تشغيل كيمي - Guardian Agent 24/7
```bash
python KimiGuard\kimi-guardian.py
```

### أو استدعاء كيمي لمرة واحدة:
```bash
python KimiGuard\kimi-guardian.py status
python KimiGuard\kimi-guardian.py maintenance
python KimiGuard\kimi-guardian.py clean
```

---

## ✅ API Endpoints

### Kimi Guardian API
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/kimi/status` | GET | حالة كيمي |
| `/api/kimi/alerts` | GET | التنبيهات |
| `/api/kimi/logs` | GET | السجلات |
| `/api/kimi/logs` | POST | استقبال سجلات جديدة |
| `/api/kimi` | POST | استدعاء كيمي |

### Chat API
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/chat` | POST | محادثة مع AI |
| `/api/models` | GET | قائمة النماذج |

---

## ✅ الأدوات المستخدمة (2026 Trend)

### Frontend
- ⚛️ React 18
- 🎨 Three.js + @react-three/fiber
- 🧩 @react-three/drei
- 🌊 Axios

### Backend  
- 🟢 Node.js
- 🚀 Express.js
- 📡 CORS

### Guardian Agent
- 🐍 Python 3.11
- 📊 psutil (مراقبة العمليات)
- 📡 requests (HTTP API)
- 📝 logging (السجلات)
- 🧵 threading (non-blocking)

### AI Orchestrator
- 🤖 Microsoft Agent Framework
- 🔗 A2A Protocol
- 🔌 MCP (Model Context Protocol)

---

## ✅ إعدادات كيمي (config.json)

```json
{
  "project_path": "C:\\Users\\ANOR\\Documents\\واجهة خام_نسخة_العمل",
  "check_interval_seconds": 60,
  "max_log_age_days": 7,
  "max_stuck_hours": 24,
  "auto_restart": true,
  "notification_enabled": true,
  "processes_to_monitor": [
    {"name": "node", "args": "index.js", "friendly_name": "Server"},
    {"name": "node", "args": "vite", "friendly_name": "Vite Frontend"}
  ]
}
```

---

## ✅ مميزات كيمي التلقائية

### 1. مراقبة العمليات
- 👁️ يراقب `node index.js` (Server)
- 👁️ يراقب `npm run dev` (Frontend)

### 2. إعادة التشغيل التلقائي
- 🔄 إذا توقف السيرفر > يعيد تشغيله
- 🔄 إذا توقفت الواجهة > يعيد تشغيلها

### 3. تنظيف الملفات
- 🗑️ يحذف `.log.old` files (>7 أيام)
- 🗑️ يحذف `.cache` files (>7 أيام)
- 🗑️ يحذف `dist/` build files

### 4. تنظيم السجلات
- 📦 ينقل logs القديمة لـ `logs_archive/`
- 📝 يحتفظ بآخر 50 سجل في الذاكرة

### 5. قتل العمليات العالقة
- 💀 ينهي `node` processes (>24 ساعة)
- 💀 يحرر الذاكرة والـ CPU

### 6. إرسال السجلات للواجهة
- 📡 HTTP POST إلى `/api/kimi/logs`
- 📊 تظهر في 3D Log Panel
- ⚡ non-blocking (لا تبطئ كيمي)

---

## ✅ صفحة 3D الرئيسية

عند فتح `http://localhost:5184` ستجد:

| العنصر | الوصف | الموقع |
|--------|-------|--------|
| 🤖 Max AI | الـ Agent 3D الرئيسي | Center |
| 👤 User Avatar | ممثل المستخدم | Front |
| 🧙 Kimi Dashboard | حالة النظام | Left |
| 🔥 Kimi Alert | التنبيهات | Center-Top |
| 📜 Kimi Log Panel | السجلات | Right |
| 💬 Speech Bubble | ردود AI | Above Max |

---

## ✅ مستقبل المشروع (2027 Roadmap)

- [ ] **AI Code Generator** لتحسين كود `kimi-guardian.py`
- [ ] **AI Reasoning** لتحليل السجلات تلقائيًا
- [ ] **3D Avatar Developer** كتابة كود من داخل الـ 3D UI
- [ ] **Voice Commands** التحكم الصوتي بكيمي
- [ ] **AI-Powered Debugging** إصلاح الأخطاء تلقائيًا
- [ ] **Multi-Project Support** مراقبة عدة مشاريع

---

## ✅ المساهمة

المشروع مفتوح المصدر. يمكنك:
- إضافة ميزات جديدة
- تحسين واجهة 3D
- تطوير قدرات كيمي
- إضافة دعم لأنظمة تشغيل أخرى

---

## ✅ الترخيص

MIT License - 2026

---

**صنع بحب ❤️ في 2026**

*أول نظام 3D AI Developer Environment مع Guardian Agent ذكي*

نظام متكامل يدمج Claude API (Max) و MiniMax API مع Google Drive و GitHub لإدارة المشاريع تلقائياً.

---

## 📋 متطلبات النظام

- **Node.js** 18+ 
- **npm** 9+
- **Docker** (اختياري للتشغيل في حاويات)

---

## 🚀 التشغيل السريع

### 1. تثبيت التبعيات

```powershell
# تثبيت السيرفر
cd server
npm install

# تثبيت الواجهة
cd ../ai-client
npm install
```

### 2. إعداد متغيرات البيئة

أنشئ ملف `server/.env`:

```env
# 🔐 Claude API (Max Agent)
CLAUDE_API_KEY=your_claude_api_key

# 🔐 MiniMax API
MINIMAX_API_KEY=your_minimax_api_key
MINIMAX_GROUP_ID=your_group_id

# 🔐 Google Drive API
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_REFRESH_TOKEN=your_refresh_token

# 🔐 GitHub API
GITHUB_TOKEN=your_github_personal_access_token
```

### 3. تشغيل السيرفر

```powershell
cd server
$env:PORT=5001
node index.js
```

### 4. تشغيل الواجهة

```powershell
cd ai-client
npm run dev
```

---

## 📁 هيكل المشروع

```
ai-agent-hub/
├── 📁 server/                    # السيرفر الخلفي
│   ├── index.js                 # نقطة الدخول الرئيسية
│   ├── ai/
│   │   ├── max.cjs             # وكيل Max (Claude API)
│   │   ├── mini-executor.cjs   # وكيل MiniMax (التنفيذ)
│   │   ├── main.ai.cjs         # المحرك الرئيسي
│   │   └── config.cjs          # إعدادات API Keys
│   ├── drive.service.js        # خدمة Google Drive
│   ├── github.service.js       # خدمة GitHub
│   ├── .env                    # 🔐 متغيرات البيئة (لا تُرفع!)
│   └── token.json              # رموز Google OAuth
│
├── 📁 ai-client/               # واجهة React
│   ├── src/
│   │   └── App.jsx            # التطبيق الرئيسي
│   ├── index.html
│   └── vite.config.js
│
├── 📁 docs/                    # التوثيق
├── Dockerfile                  # Docker للواجهة
├── docker-compose.yml          # Docker Compose
└── .dockerignore
```

---

## 🔌 نقاط النهاية (Endpoints)

### 🤖 AI APIs

| المسار | الطريقة | الوصف |
|--------|---------|-------|
| `/api/models` | GET | قائمة نماذج AI المتاحة |
| `/api/chat` | POST | شات مع Max AI |

**مثال:**
```bash
curl -X POST http://localhost:5001/api/chat \
  -H "Content-Type: application/json" \
  -d '{"modelId":"max-ai","prompt":"أريد إنشاء مشروع React"}'
```

### 📁 Google Drive APIs

| المسار | الطريقة | الوصف |
|--------|---------|-------|
| `/auth/status` | GET | حالة الاتصال |
| `/drive/list` | GET | قائمة الملفات |
| `/drive/search` | GET | البحث في Drive |
| `/drive/upload` | POST | رفع ملفات |
| `/backup/zip` | GET | تحميل backup |
| `/backup/drive` | POST | رفع backup لـ Drive |

### 🐙 GitHub APIs

| المسار | الطريقة | الوصف |
|--------|---------|-------|
| `/github/user` | GET | معلومات المستخدم |
| `/github/repos` | GET | قائمة المستودعات |
| `/github/repos` | POST | إنشاء مستودع جديد |

**مثال:**
```bash
curl -X POST http://localhost:5001/github/repos \
  -H "Content-Type: application/json" \
  -d '{"name":"my-new-repo","description":"وصف المشروع"}'
```

---

## 🔐 إدارة الأمان

### ⚠️ لا تُرفع API Keys!

```bash
# تأكد من وجود هذه في .gitignore
.env
token.json
server/token.json
```

### 🛡️ نصائح الأمان

1. **استخدم `.env`** لجميع API Keys
2. **لا تُرفع** `.env` أبداً إلى Git
3. **استخدم** Personal Access Tokens بدلاً من كلمات المرور
4. **قم بتدوير** الرموز بشكل دوري

---

## 🐳 التشغيل بـ Docker

```powershell
# بناء وتشغيل
docker-compose up --build

# أو منفصلاً
docker-compose up server
docker-compose up web
```

---

## 🧪 الاختبار

### اختبار Max AI
```bash
curl http://localhost:5001/api/chat \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"modelId":"max-ai","prompt":"أريد تطوير مشروع React مع Vite"}'
```

### اختبار Google Drive
```bash
curl http://localhost:5001/drive/list
```

### اختبار GitHub
```bash
curl http://localhost:5001/github/repos
```

---

## 🛠️ صيانة النظام

### تحديث التبعيات
```powershell
cd server
npm update

cd ../ai-client
npm update
```

### فحص الأخطاء
```powershell
# فحص السيرفر
cd server
npm audit

# فحص الواجهة
cd ../ai-client
npm audit
```

---

## 📝 الملاحظات

- السيرفر يعمل على **المنفذ 5001**
- الواجهة تعمل على **المنفذ 5173-5175**
- تأكد من تشغيل السيرفر قبل الواجهة
- CORS مُفعل للسماح بالاتصال بين الواجهة والسيرفر

---

## 📧 الدعم

للأسئلة أو المشاكل، يرجى فتح issue في المستودع.

---

**صنع بـ ❤️ لـ AI Agent Hub**

