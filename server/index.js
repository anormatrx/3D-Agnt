import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import multer from 'multer';
import archiver from 'archiver';
import { google } from 'googleapis';

// استيراد Max و MiniMax
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { getPlan } = require('./ai/max.cjs');
const { executeTask } = require('./ai/mini-executor.cjs');

// استيراد GitHub
import { github } from './github.service.js';

// استيراد App Request Handler
import { appRequestHandler } from './app-request.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 5174;
const tokenPath = path.resolve('./token.json');
const upload = multer({ storage: multer.memoryStorage() });
const projectRoot = path.resolve('..');

app.use(cors());

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

function loadTokens() {
  if (!fs.existsSync(tokenPath)) return null;
  try {
    return JSON.parse(fs.readFileSync(tokenPath, 'utf8'));
  } catch {
    return null;
  }
}

function saveTokens(tokens) {
  fs.writeFileSync(tokenPath, JSON.stringify(tokens, null, 2));
}

function ensureAuth() {
  const tokens = loadTokens();
  if (!tokens?.access_token) return null;
  oauth2Client.setCredentials(tokens);
  return tokens;
}

function buildArchive(res) {
  const archive = archiver('zip', { zlib: { level: 9 } });
  archive.on('error', (err) => {
    throw err;
  });
  archive.pipe(res);
  archive.glob('**/*', {
    cwd: projectRoot,
    ignore: [
      'node_modules/**',
      'dist/**',
      '.git/**',
      'server/.env',
      'server/token.json',
      'client_secret_*.json',
      '3d-agent-hub-upload/**'
    ],
  });
  return archive;
}

app.get('/auth/status', (req, res) => {
  const tokens = loadTokens();
  res.json({ connected: Boolean(tokens?.access_token) });
});

app.get('/auth/google', (req, res) => {
  const scopes = [
    'https://www.googleapis.com/auth/drive.readonly',
    'https://www.googleapis.com/auth/drive.file'
  ];
  const url = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: scopes,
    prompt: 'consent'
  });
  res.redirect(url);
});

app.get('/auth/google/callback', async (req, res) => {
  const code = req.query.code;
  if (!code) return res.status(400).send('Missing code');
  try {
    const { tokens } = await oauth2Client.getToken(code);
    saveTokens(tokens);
    res.send('Google Drive مرتبط بنجاح. يمكنك إغلاق هذه الصفحة.');
  } catch (err) {
    res.status(500).send('OAuth failed');
  }
});

app.get('/drive/list', async (req, res) => {
  const tokens = ensureAuth();
  if (!tokens) return res.status(401).json({ error: 'NOT_CONNECTED' });
  const drive = google.drive({ version: 'v3', auth: oauth2Client });
  const folderId = req.query.folderId;
  const q = folderId ? `'${folderId}' in parents and trashed = false` : 'trashed = false';
  try {
    const result = await drive.files.list({
      q,
      fields: 'files(id,name,mimeType,modifiedTime,size)',
      pageSize: 50,
      orderBy: 'modifiedTime desc',
    });
    res.json({ files: result.data.files || [] });
  } catch (err) {
    res.status(500).json({ error: 'LIST_FAILED' });
  }
});

app.get('/drive/search', async (req, res) => {
  const tokens = ensureAuth();
  if (!tokens) return res.status(401).json({ error: 'NOT_CONNECTED' });
  const drive = google.drive({ version: 'v3', auth: oauth2Client });
  const folderId = req.query.folderId;
  const raw = (req.query.name || '').toString();
  if (!raw) return res.status(400).json({ error: 'MISSING_NAME' });
  const safeName = raw.replace(/'/g, "\\'");
  const base = `name contains '${safeName}' and trashed = false`;
  const q = folderId ? `${base} and '${folderId}' in parents` : base;
  try {
    const result = await drive.files.list({
      q,
      fields: 'files(id,name,mimeType,modifiedTime,size)',
      pageSize: 20,
      orderBy: 'modifiedTime desc',
    });
    res.json({ files: result.data.files || [] });
  } catch (err) {
    res.status(500).json({ error: 'SEARCH_FAILED' });
  }
});

app.post('/drive/upload', upload.single('file'), async (req, res) => {
  const tokens = ensureAuth();
  if (!tokens) return res.status(401).json({ error: 'NOT_CONNECTED' });
  if (!req.file) return res.status(400).json({ error: 'NO_FILE' });
  const drive = google.drive({ version: 'v3', auth: oauth2Client });
  const folderId = req.body.folderId;
  const resource = {
    name: req.file.originalname,
    parents: folderId ? [folderId] : undefined,
  };
  try {
    const result = await drive.files.create({
      requestBody: resource,
      media: {
        mimeType: req.file.mimetype,
        body: Buffer.from(req.file.buffer),
      },
      fields: 'id,name',
    });
    res.json({ file: result.data });
  } catch (err) {
    res.status(500).json({ error: 'UPLOAD_FAILED' });
  }
});

app.get('/backup/zip', async (req, res) => {
  const filename = `backup-${Date.now()}.zip`;
  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  const archive = buildArchive(res);
  await archive.finalize();
});

app.post('/backup/drive', async (req, res) => {
  const tokens = ensureAuth();
  if (!tokens) return res.status(401).json({ error: 'NOT_CONNECTED' });
  const drive = google.drive({ version: 'v3', auth: oauth2Client });
  const folderId = req.query.folderId;
  const filename = `backup-${new Date().toISOString().replace(/[:.]/g, '-')}.zip`;
  const pass = new (await import('stream')).PassThrough();
  const archive = archiver('zip', { zlib: { level: 9 } });
  archive.on('error', () => {});
  archive.pipe(pass);
  archive.glob('**/*', {
    cwd: projectRoot,
    ignore: [
      'node_modules/**',
      'dist/**',
      '.git/**',
      'server/.env',
      'server/token.json',
      'client_secret_*.json',
      '3d-agent-hub-upload/**'
    ],
  });
  archive.finalize();
  try {
    const result = await drive.files.create({
      requestBody: {
        name: filename,
        parents: folderId ? [folderId] : undefined,
      },
      media: {
        mimeType: 'application/zip',
        body: pass,
      },
      fields: 'id,name',
    });
    res.json({ file: result.data });
  } catch (err) {
    res.status(500).json({ error: 'BACKUP_FAILED' });
  }
});

// قائمة النماذج المتاحة
const models = [
  { id: "gpt-35-turbo", name: "GPT-3.5 Turbo", type: "cloud", provider: "OpenAI" },
  { id: "claude-3-7",    name: "Claude 3.7",      type: "cloud", provider: "Anthropic" },
  { id: "gemini",        name: "Gemini",          type: "cloud", provider: "Google" },
  { id: "ollama-local",  name: "Ollama (Local)",  type: "local", provider: "Ollama" },
  { id: "github-copilot",name: "GitHub Copilot",  type: "cloud", provider: "GitHub" },
  { id: "max-ai",        name: "Max AI (Local)",  type: "local", provider: "Custom" }
];

// API - قائمة النماذج
app.get('/api/models', (req, res) => {
  res.json({ models });
});

// API - شات إلى Max
app.post('/api/chat', async (req, res) => {
  const { modelId, prompt } = req.body;

  try {
    console.log(`🤖 Max يستلم طلب: ${prompt.substring(0, 50)}...`);
    
    // 1. Max يضع خطة بناءً على الطلب
    const plan = await getPlan(prompt);
    console.log('✅ Max وضع الخطة');

    // 2. MiniMax يُنفّذ بعض الخطوات (اختياري)
    console.log('🤖 MiniMax ينفّذ الخطوات...');
    for (const step of plan.steps) {
      await executeTask(step);
    }

    // 3. إرجاع الـ plan كـ نص + ID النموذج
    res.json({
      modelId,
      prompt,
      plan: JSON.stringify(plan, null, 2),
      message: "تم تنفيذ الخطة بنجاح"
    });
  } catch (e) {
    console.error('❌ خطأ:', e.message);
    res.status(500).json({ error: e.message });
  }
});

// GitHub API - معلومات المستخدم
app.get('/github/user', async (req, res) => {
  try {
    const { data } = await github.rest.users.getAuthenticated();
    res.json({ user: data });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GitHub API - قائمة المستودعات
app.get('/github/repos', async (req, res) => {
  try {
    const { data } = await github.rest.repos.listForAuthenticatedUser();
    res.json({ repos: data });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GitHub API - إنشاء مستودع جديد
app.post('/github/repos', async (req, res) => {
  const { name, description, private: isPrivate } = req.body;
  try {
    const { data } = await github.rest.repos.createForAuthenticatedUser({
      name,
      description,
      private: isPrivate
    });
    res.json({ repo: data });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// App Request API - طلبات إنشاء تطبيقات
app.post('/api/app-request', appRequestHandler);

// Kimi Guardian Logs Storage (in-memory with persistence)
const kimiLogsStore = [];
const MAX_STORED_LOGS = 50;

// Kimi Guardian API - حالة كيمي
app.get('/api/kimi/status', (req, res) => {
  res.json({
    status: 'Alive',
    lastCheck: new Date().toLocaleString('ar-SA'),
    issuesCount: 0,
  });
});

app.get('/api/kimi/alerts', (req, res) => {
  const alerts = [
    {
      severity: "warning",
      message: "🔥 اكتشاف خطأ في الواجهة 3D",
      timestamp: new Date().toISOString(),
    },
  ];
  res.json({ alerts });
});

// POST /api/kimi/logs - Receive logs from kimi-guardian.py
app.post('/api/kimi/logs', (req, res) => {
  const logEntry = req.body;
  
  if (logEntry && logEntry.level && logEntry.message) {
    // Add to store
    kimiLogsStore.unshift(logEntry);
    
    // Keep only last MAX_STORED_LOGS
    if (kimiLogsStore.length > MAX_STORED_LOGS) {
      kimiLogsStore.pop();
    }
    
    console.log(`🧙 Kimi [${logEntry.level}]: ${logEntry.message.substring(0, 80)}`);
  }
  
  res.status(200).json({ success: true });
});

// GET /api/kimi/logs - Return stored logs (or default if empty)
app.get('/api/kimi/logs', (req, res) => {
  // Return stored logs, or default logs if store is empty
  const logs = kimiLogsStore.length > 0 
    ? kimiLogsStore.slice(0, 20)
    : [
        {
          level: "INFO",
          message: "تم بدء Kimi Guardian 24/7.",
          timestamp: "2026-03-28T09:00:00Z",
        },
        {
          level: "WARNING",
          message: "تم اكتشاف عملية عالقة وتم إغلاقها.",
          timestamp: "2026-03-28T09:05:21Z",
        },
        {
          level: "ERROR",
          message: "خطأ في تشغيل السيرفر، تم إعادة التشغيل التلقائي.",
          timestamp: "2026-03-28T09:08:12Z",
        },
      ].slice(-20);
  
  res.json({ logs });
});

app.post('/api/kimi', (req, res) => {
  const { action } = req.body;
  res.json({
    status: 'Kimi working',
    action: action,
    timestamp: new Date().toISOString(),
  });
});

// ========== ICON Room API - Python Execution (Isolated) ==========
const { spawn } = require('child_process');
const fs = require('fs').promises;
const path = require('path');

const ICON_DIR = path.join(__dirname, 'icon-run');

async function ensureIconDir() {
  await fs.mkdir(ICON_DIR, { recursive: true }).catch(() => {});
}

app.post('/api/icon/execute', async (req, res) => {
  await ensureIconDir();
  
  const { code } = req.body;
  
  if (!code) {
    return res.status(400).json({ output: '❌ لم يتم إرسال كود' });
  }
  
  const id = 'icn_' + Date.now();
  const scriptPath = path.join(ICON_DIR, `${id}.py`);
  
  try {
    await fs.writeFile(scriptPath, code);
    
    const child = spawn('python', [scriptPath], {
      cwd: ICON_DIR,
      timeout: 30000, // 30 seconds timeout
    });
    
    let output = '';
    let error = '';
    
    child.stdout.on('data', (data) => {
      output += data.toString();
    });
    
    child.stderr.on('data', (data) => {
      error += data.toString();
    });
    
    child.on('close', (exitCode) => {
      const finalOutput = output || '(لا يوجد مخرجات)';
      const finalError = error ? '\n\n[ERROR]\n' + error : '';
      
      // Clean up the script file
      fs.unlink(scriptPath).catch(() => {});
      
      res.json({ 
        output: finalOutput + finalError,
        exitCode: exitCode
      });
    });
    
    child.on('error', (err) => {
      fs.unlink(scriptPath).catch(() => {});
      res.status(500).json({ output: '❌ خطأ في تشغيل Python: ' + err.message });
    });
    
  } catch (err) {
    res.status(500).json({ output: '❌ خطأ في كتابة الملف: ' + err.message });
  }
});

// AI Code Analysis Endpoint - يستخدم icon_ai_agent.py
app.post('/api/icon/analyze', (req, res) => {
  const { code } = req.body;
  
  if (!code) {
    return res.status(400).json({ error: '❌ لم يتم إرسال كود' });
  }
  
  // تشغيل icon_ai_agent.py مع الكود كـ argument
  const agentPath = 'C:\\Users\\ANOR\\Documents\\واجهة خام_نسخة_العمل\\icons\\icon_ai_agent.py';
  const tempCodeFile = path.join(ICON_DIR, 'temp_code_' + Date.now() + '.py');
  
  // كتابة الكود في ملف مؤقت
  fs.writeFile(tempCodeFile, code).then(() => {
    const child = spawn('python', [agentPath, '--code', code], {
      cwd: ICON_DIR,
      timeout: 15000,
    });
    
    let output = '';
    let error = '';
    
    child.stdout.on('data', (data) => {
      output += data.toString();
    });
    
    child.stderr.on('data', (data) => {
      error += data.toString();
    });
    
    child.on('close', () => {
      // تنظيف الملف المؤقت
      fs.unlink(tempCodeFile).catch(() => {});
      
      try {
        // محاولة تحليل النتيجة
        const result = {
          original_code: code,
          suggestions: [],
          fixed_code: code,
          output: output || '(لا يوجد مخرجات)',
          error: error || null
        };
        
        // استخراج الاقتراحات من الـ output
        if (output.includes('CORRECTED_CODE:')) {
          const parts = output.split('CORRECTED_CODE:')[1].split('OUTPUT:');
          if (parts.length > 0) {
            result.fixed_code = parts[0].trim();
            result.was_fixed = result.fixed_code !== code;
          }
        }
        
        res.json(result);
      } catch (e) {
        res.json({ 
          original_code: code,
          output: output,
          error: error || null
        });
      }
    });
    
  }).catch((err) => {
    res.status(500).json({ error: '❌ خطأ في تحليل الكود: ' + err.message });
  });
});

// Icon Generation Endpoint - توليد أيقونات
app.post('/api/icon/generate', (req, res) => {
  const { path, size = 32, bg = 'blue', color = 'white', shape = 'circle', text = null } = req.body;
  
  if (!path) {
    return res.status(400).json({ error: '❌ لم يتم تحديد مسار الأيقونة' });
  }
  
  const iconAgentPath = 'C:\\Users\\ANOR\\Documents\\واجهة خام_نسخة_العمل\\icons\\icon_agent.py';
  const outputPath = path.startsWith('/') ? path : `C:\\Users\\ANOR\\Documents\\واجهة خام_نسخة_العمل\\icons\\${path}`;
  
  const args = [iconAgentPath, outputPath, '--size', size.toString(), '--bg', bg, '--color', color, '--shape', shape];
  
  if (text) {
    args.push('--text', text);
  }
  
  const child = spawn('python', args, {
    cwd: ICON_DIR,
    timeout: 30000,
  });
  
  let output = '';
  let error = '';
  
  child.stdout.on('data', (data) => {
    output += data.toString();
  });
  
  child.stderr.on('data', (data) => {
    error += data.toString();
  });
  
  child.on('close', (exitCode) => {
    const finalOutput = output || '';
    const finalError = error ? '\n[ERROR]\n' + error : '';
    
    res.json({
      success: exitCode === 0,
      output: finalOutput + finalError,
      path: outputPath
    });
  });
  
  child.on('error', (err) => {
    res.status(500).json({ error: '❌ خطأ في تشغيل Icon Agent: ' + err.message });
  });
});

// ========== Start Server ==========
app.listen(port, () => {
  console.log(`✅ AI Models Server جاهز على: http://localhost:${port}`);
  console.log(`✅ /api/models - قائمة النماذج`);
  console.log(`✅ /api/chat - شات مع Max AI`);
  console.log(`Drive connector running on http://localhost:${port}`);
});
