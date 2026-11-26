const fs = require('fs');
const path = require('path');

const baseDir = path.resolve(__dirname, 'dist');
const sampleRoutes = [
  'index.html',
  'services/index.html',
  'services/ac/index.html',
  'services/refrigerator/index.html',
  'service-center/index.html',
  'service-center/vijayawada/index.html',
  'service-center/vijayawada/benz-circle/index.html',
  'service-center/vijayawada/benz-circle/ac/index.html',
  'book/index.html',
  'contact/index.html',
  'faq/index.html'
];

let allPass = true;
sampleRoutes.forEach(file => {
  const fullPath = path.join(baseDir, file);
  if (!fs.existsSync(fullPath)) {
    console.error('FAIL: Missing file ' + file);
    allPass = false;
    return;
  }
  const content = fs.readFileSync(fullPath, 'utf8');
  const titleMatch = content.match(/<title>(.*?)<\/title>/);
  const descMatch = content.match(/<meta name="description" content="(.*?)"/);
  const canonicalMatch = content.match(/<link rel="canonical" href="(.*?)"/);
  const h1Match = content.match(/<h1[^>]*>([\s\S]*?)<\/h1>/);

  const title = titleMatch ? titleMatch[1] : null;
  const canonical = canonicalMatch ? canonicalMatch[1] : null;
  const h1 = h1Match ? h1Match[1].trim() : null;
  const desc = descMatch ? descMatch[1] : null;

  if (!title || !canonical || !h1 || !desc) {
    allPass = false;
    console.error('FAIL on ' + file, { title, canonical, h1, desc: !!desc });
  } else {
    console.log('[OK] ' + file);
    console.log('   Title: ' + title);
    console.log('   Canonical: ' + canonical);
    console.log('   H1: ' + h1);
    console.log('   Desc len: ' + desc.length);
  }
});

if (allPass) {
  console.log('\nALL CHECKED ROUTES PASSED VERIFICATION!');
} else {
  console.log('\nSOME ROUTES FAILED!');
}

