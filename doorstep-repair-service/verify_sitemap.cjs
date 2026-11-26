const fs = require('fs');
const path = require('path');

const sitemapPath = path.resolve(__dirname, 'dist/sitemap.xml');
const robotsPath = path.resolve(__dirname, 'dist/robots.txt');

// 1. Robots.txt check
if (!fs.existsSync(robotsPath)) {
  console.error('FAIL: dist/robots.txt does not exist');
} else {
  const robots = fs.readFileSync(robotsPath, 'utf8');
  console.log('--- dist/robots.txt ---');
  console.log(robots.trim());
  if (robots.includes('Sitemap: https://doorsteprepairservices.com/sitemap.xml')) {
    console.log('[OK] robots.txt references correct canonical sitemap URL');
  } else {
    console.error('FAIL: robots.txt missing correct sitemap reference');
  }
}

// 2. Sitemap XML check
if (!fs.existsSync(sitemapPath)) {
  console.error('FAIL: dist/sitemap.xml does not exist');
} else {
  const xml = fs.readFileSync(sitemapPath, 'utf8');
  const locMatches = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
  console.log('\n--- dist/sitemap.xml ---');
  console.log('Total URLs found in sitemap:', locMatches.length);

  let invalidUrls = [];
  locMatches.forEach(url => {
    if (!url.startsWith('https://doorsteprepairservices.com')) {
      invalidUrls.push(url);
    }
    if (url.includes('?') || url.includes('#') || url.includes('localhost')) {
      invalidUrls.push(url);
    }
  });

  if (invalidUrls.length === 0) {
    console.log('[OK] All ' + locMatches.length + ' URLs start with canonical https://doorsteprepairservices.com with no fragments or parameters.');
  } else {
    console.error('FAIL: Found invalid URLs:', invalidUrls);
  }
}

