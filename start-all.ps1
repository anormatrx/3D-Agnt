#!/usr/bin/env powershell
# Baumiko 3D AI Studio - Start All Script
# 2026 - Indonesia Theme

Write-Host "🚀 Baumiko 3D AI Studio - Start All" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green

# 1. تشغيل السيرفر
Write-Host "1️⃣  تشغيل السيرفر (Port 5001)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'C:\Users\ANOR\Documents\واجهة خام_نسخة_العمل\server' ; node index.js" -WindowStyle Normal

Start-Sleep -Seconds 2

# 2. تشغيل الواجهة 3D
Write-Host "2️⃣  تشغيل الواجهة 3D (Port 5184)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'C:\Users\ANOR\Documents\واجهة خام_نسخة_العمل\ai-client' ; npm run dev" -WindowStyle Normal

Start-Sleep -Seconds 2

# 3. تشغيل كيمي (اختياري)
$answer = Read-Host "هل تريد تشغيل كيمي (Guardian Agent)؟ (Y/N)"

if ($answer -eq "Y" -or $answer -eq "y") {
    Write-Host "3️⃣  تشغيل كيمي 24/7..." -ForegroundColor Magenta
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "python 'C:\KimiGuard\kimi-guardian.py'" -WindowStyle Normal
}

Write-Host ""
Write-Host "✅ التشغيل التلقائي جاهز!" -ForegroundColor Green
Write-Host "🌐 افتح المتصفح على: http://localhost:5184" -ForegroundColor Cyan
Write-Host ""
Write-Host "النافذات المفتوحة:" -ForegroundColor Gray
Write-Host "  • السيرفر: http://localhost:5001" -ForegroundColor Gray
Write-Host "  • الواجهة: http://localhost:5184" -ForegroundColor Gray
if ($answer -eq "Y" -or $answer -eq "y") {
    Write-Host "  • كيمي: يراقب النظام 24/7" -ForegroundColor Gray
}
Write-Host ""
Write-Host "🇮🇩 BAUMIKO - Indonesia Style 2026" -ForegroundColor Yellow
