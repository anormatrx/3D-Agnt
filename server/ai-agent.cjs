// server/ai-agent.cjs

const fs = require('fs');
const path = require('path');

function readDocs() {
  const docsPath = path.join(__dirname, '..', 'docs');
  const files = fs.readdirSync(docsPath);

  const content = {};

  files.forEach(file => {
    if (file.endsWith('.txt')) {
      const fullPath = path.join(docsPath, file);
      content[file] = fs.readFileSync(fullPath, 'utf8');
    }
  });

  return content;
}

function showDocs() {
  const docs = readDocs();

  console.log('============== DOCS ==============');
  Object.keys(docs).forEach(name => {
    const text = docs[name];
    console.log('\n');
    console.log(`${name} (${text.length} حرف):\n`);
    console.log('--------------------------------');
    console.log(text.substring(0, 200) + '...');
  });
}

showDocs();