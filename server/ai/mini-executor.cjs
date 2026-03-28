// mini-executor.cjs

const config = require('./config.cjs');
const https = require('https');
const fs = require('fs');
const path = require('path');

function executeTask(task) {
  const { task: taskName } = task;

  switch (taskName) {
    case "قراءة ملفات docs":
      const docsPath = path.join(__dirname, '..', '..', 'docs');
      if (fs.existsSync(docsPath)) {
        console.log("الملفات في docs:", fs.readdirSync(docsPath));
      } else {
        console.log("docs لا يوجد أو خاطئ");
      }
      break;

    case "تنظيم src":
      const src = path.join(__dirname, '..', '..', 'src');

      const componentsPath = path.join(src, 'components');
      const hooksPath = path.join(src, 'hooks');
      const utilsPath = path.join(src, 'utils');

      [componentsPath, hooksPath, utilsPath].forEach(p => {
        if (!fs.existsSync(p)) {
          fs.mkdirSync(p, { recursive: true });
        }
      });

      console.log("src مُنظّم: components/hooks/utils جاهزة");
      break;

    case "إنشاء ملف ThreeBackground.jsx":
      const threePath = path.join(
        __dirname,
        '..',
        '..',
        'src',
        'components',
        'ThreeBackground.jsx'
      );

      const content = `// ThreeBackground.jsx
import React from 'react';

function ThreeBackground() {
  return (
    <div className="h-screen w-full fixed top-0 left-0 z-0">
      <div>خلفية Three.js هنا</div>
    </div>
  );
}

export default ThreeBackground;
`;
      fs.writeFileSync(threePath, content, 'utf8');
      console.log("ThreeBackground.jsx مُنشَأ في src\\components");
      break;

    case "تنفيذ أوامر shell":
      console.log("MiniMax يتنفيذ أمر shell عبر واجهة CLI");
      break;

    default:
      console.log("مهمة مجهولة في MiniMax");
  }
}

module.exports = { executeTask };