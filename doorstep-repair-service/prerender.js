import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { CITIES, SERVICE_CATEGORIES } from './src/constants/data.js';
import { areaToSlug } from './src/utils/slugUtils.js';
import { getSEOMetadata } from './src/utils/seoData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DIST_DIR = path.resolve(__dirname, 'dist');
const BASE_INDEX = path.join(DIST_DIR, 'index.html');

if (!fs.existsSync(BASE_INDEX)) {
  console.error('Error: dist/index.html not found! Run npm run build first.');
  process.exit(1);
}

const template = fs.readFileSync(BASE_INDEX, 'utf-8');
const domain = 'https://doorsteprepairservices.com';

// 1. Build Comprehensive Routes Matrix
const routesToPrerender = [];

// Core routes
const corePages = ['services', 'service-center', 'book', 'about', 'faq', 'contact', 'terms', 'policy'];
corePages.forEach(p => {
  const meta = getSEOMetadata({ page: p });
  routesToPrerender.push({
    path: `/${p}`,
    title: meta.title,
    description: meta.description,
    h1: meta.title.split('|')[0].trim(),
    canonicalUrl: meta.canonicalUrl,
    summary: meta.description
  });
});

// Category landing pages (/services/:category)
SERVICE_CATEGORIES.forEach(cat => {
  const meta = getSEOMetadata({ page: 'services', category: cat.id });
  routesToPrerender.push({
    path: `/services/${cat.id}`,
    title: meta.title,
    description: meta.description,
    h1: `${cat.name} at Your Doorstep`,
    canonicalUrl: meta.canonicalUrl,
    summary: meta.description
  });

  // Category + Subcategory landing pages (/services/:category/:subcategory)
  if (cat.subcategories) {
    cat.subcategories.forEach(sub => {
      const subMeta = getSEOMetadata({ page: 'services', category: cat.id, subcategory: sub.id });
      routesToPrerender.push({
        path: `/services/${cat.id}/${sub.id}`,
        title: subMeta.title,
        description: subMeta.description,
        h1: `${sub.name} at Your Doorstep`,
        canonicalUrl: subMeta.canonicalUrl,
        summary: subMeta.description
      });
    });
  }
});

// City Hubs, Area pages, and Service + Area pages
CITIES.forEach(city => {
  // City Hub (/service-center/:city)
  const cityMeta = getSEOMetadata({ page: 'location', city: city.id });
  routesToPrerender.push({
    path: `/service-center/${city.id}`,
    title: cityMeta.title,
    description: cityMeta.description,
    h1: `Doorstep Appliance Repair Service Center in ${city.name}`,
    canonicalUrl: cityMeta.canonicalUrl,
    summary: cityMeta.description
  });

  // Colony / Sub-area pages (/service-center/:city/:colony)
  city.keyColonies.forEach(colony => {
    const slug = areaToSlug(colony);
    const areaMeta = getSEOMetadata({ page: 'location', city: city.id, area: colony });
    routesToPrerender.push({
      path: `/service-center/${city.id}/${slug}`,
      title: areaMeta.title,
      description: areaMeta.description,
      h1: `Appliance Repair in ${colony}, ${city.name}`,
      canonicalUrl: areaMeta.canonicalUrl,
      summary: areaMeta.description
    });

    // High-intent Area + Service routes (/service-center/:city/:area/:category)
    SERVICE_CATEGORIES.forEach(cat => {
      const areaCatMeta = getSEOMetadata({ page: 'services', city: city.id, area: colony, category: cat.id });
      routesToPrerender.push({
        path: `/service-center/${city.id}/${slug}/${cat.id}`,
        title: areaCatMeta.title,
        description: areaCatMeta.description,
        h1: `${cat.name} in ${colony}, ${city.name}`,
        canonicalUrl: areaCatMeta.canonicalUrl,
        summary: areaCatMeta.description
      });
    });
  });
});

console.log(`Prerendering ${routesToPrerender.length} distinct indexable routes for search engine crawlers...`);

let generatedCount = 0;

for (const route of routesToPrerender) {
  const outDir = path.join(DIST_DIR, route.path.replace(/^\//, ''));
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, 'index.html');

  // Replace Title
  let html = template.replace(/<title>.*?<\/title>/, `<title>${escapeHtml(route.title)}</title>`);

  // Replace Meta Description
  html = html.replace(/<meta name="description" content=".*?" \/>/, `<meta name="description" content="${escapeHtml(route.description)}" />`);

  // Replace Canonical Link
  html = html.replace(/<link rel="canonical" href=".*?" \/>/, `<link rel="canonical" href="${route.canonicalUrl}" />`);

  // Replace OG Tags
  html = html.replace(/<meta property="og:title" content=".*?" \/>/, `<meta property="og:title" content="${escapeHtml(route.title)}" />`);
  html = html.replace(/<meta property="og:description" content=".*?" \/>/, `<meta property="og:description" content="${escapeHtml(route.description)}" />`);
  html = html.replace(/<meta property="og:url" content=".*?" \/>/, `<meta property="og:url" content="${route.canonicalUrl}" />`);

  // Replace Twitter Tags
  html = html.replace(/<meta name="twitter:title" content=".*?" \/>/, `<meta name="twitter:title" content="${escapeHtml(route.title)}" />`);
  html = html.replace(/<meta name="twitter:description" content=".*?" \/>/, `<meta name="twitter:description" content="${escapeHtml(route.description)}" />`);

  // Inject tailored crawler content inside <div id="root">
  const pageContentHtml = `
    <header style="padding: 16px 24px; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; max-width: 1200px; margin: 0 auto;">
      <div>
        <a href="/" style="font-weight: 800; font-size: 20px; color: #0284c7; text-decoration: none;">Doorstep Repair Service</a>
        <p style="margin: 0; font-size: 13px; color: #64748b;">Fast Home Appliance Repair in Vijayawada, Guntur &amp; Nellore</p>
      </div>
      <nav>
        <a href="/services" style="margin-right: 16px; color: #334155; text-decoration: none; font-weight: 600;">Services</a>
        <a href="/service-center" style="margin-right: 16px; color: #334155; text-decoration: none; font-weight: 600;">Service Centers</a>
        <a href="/book" style="margin-right: 16px; color: #334155; text-decoration: none; font-weight: 600;">Book Service</a>
        <a href="/contact" style="color: #334155; text-decoration: none; font-weight: 600;">Contact</a>
      </nav>
    </header>

    <main style="max-width: 1200px; margin: 40px auto; padding: 0 20px; font-family: system-ui, -apple-system, sans-serif;">
      <h1 style="font-size: 32px; font-weight: 800; color: #0f172a; margin-bottom: 16px;">
        ${escapeHtml(route.h1)}
      </h1>
      <p style="font-size: 18px; line-height: 1.6; color: #475569; max-width: 800px; margin-bottom: 24px;">
        ${escapeHtml(route.summary)}
      </p>
      <div style="padding: 20px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 10px; margin-bottom: 30px; display: inline-block;">
        <span style="font-weight: 700; color: #166534;">Verified Doorstep Service:</span>
        <span style="color: #15803d; margin-left: 8px;">Technician arrives at your address within 90 minutes. 90-day service warranty on all spare parts.</span>
        <div style="margin-top: 10px;">
          <a href="tel:+919515661677" style="color: #15803d; font-weight: 700; text-decoration: none; margin-right: 16px;">&#9742; Call +91 9515661677</a>
          <a href="/book" style="background: #16a34a; color: white; padding: 6px 14px; border-radius: 6px; text-decoration: none; font-weight: 600;">Book Online Now &rarr;</a>
        </div>
      </div>
      
      <section style="margin-top: 30px;">
        <h2 style="font-size: 22px; font-weight: 700; color: #1e293b; margin-bottom: 12px;">Quick Links &amp; Navigation</h2>
        <div style="display: flex; gap: 12px; flex-wrap: wrap;">
          <a href="/" style="color: #0284c7; text-decoration: none; font-weight: 600;">&larr; Return Home</a>
          <span style="color: #cbd5e1;">|</span>
          <a href="/services" style="color: #0284c7; text-decoration: none; font-weight: 600;">All Services</a>
          <span style="color: #cbd5e1;">|</span>
          <a href="/service-center" style="color: #0284c7; text-decoration: none; font-weight: 600;">All Hub Locations</a>
          <span style="color: #cbd5e1;">|</span>
          <a href="/faq" style="color: #0284c7; text-decoration: none; font-weight: 600;">Service FAQ</a>
        </div>
      </section>
    </main>

    <footer style="max-width: 1200px; margin: 40px auto; padding: 24px 20px; border-top: 1px solid #e2e8f0; font-size: 14px; color: #64748b; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 16px;">
      <p style="margin: 0;">&copy; Doorstep Repair Service. All rights reserved.</p>
      <div>
        <a href="/terms" style="margin-right: 12px; color: #64748b; text-decoration: none;">Terms of Service</a>
        <a href="/policy" style="margin-right: 12px; color: #64748b; text-decoration: none;">Privacy Policy</a>
        <a href="/faq" style="color: #64748b; text-decoration: none;">FAQ</a>
      </div>
    </footer>
  `;

  // Inject content inside <div id="root">
  html = html.replace(/<div id="root">[\s\S]*?<\/div>/, `<div id="root">${pageContentHtml}</div>`);

  fs.writeFileSync(outFile, html, 'utf-8');
  generatedCount++;
}

console.log(`Successfully prerendered ${generatedCount} static HTML pages in dist/!`);

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
