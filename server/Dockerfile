FROM node:20-alpine

WORKDIR /app

# أولاً: نسخ package.json
COPY package.json package-lock.json* ./

# تثبيت التبعيات
RUN npm ci --only=production

# نسخ باقي ملفات server
COPY . ./

# تشغيل main.ai.cjs
CMD ["node", "main.ai.cjs"]
