/**
 * SEO Metadata Generator for Doorstep Repair Service
 * 
 * Formula Matrix:
 * Based on: DOMAIN URL (doorsteprepairservices.com) + TARGET CITIES (Vijayawada, Guntur, Nellore) + TARGET SERVICES + SUB-AREAS + SUBCATEGORIES
 * 
 * 1. Keywords: STRICTLY SMALL LETTERS (lowercase), strictly LESS THAN 10 words (< 10 words total)
 * 2. Title: EXACTLY up to ~90 characters (target 65-90 chars)
 * 3. Description: EXACTLY up to ~250 characters (target 160-245 chars)
 * 4. Open Graph Type (og:type): "website"
 * 5. Canonical URL: Clean, absolute HTTPS URL without query params or trailing slashes
 */

import { areaToSlug } from './slugUtils.js';
import { SERVICE_CATEGORIES, CITIES } from '../constants/data.js';

export const OG_TYPE_BUSINESS = "website";

// Helper to enforce keywords in SMALL LETTERS and strictly < 10 words total
export function formatSEOKeywords(inputKeywords, maxWords = 9) {
  const items = Array.isArray(inputKeywords) ? inputKeywords : String(inputKeywords || '').split(',');
  const selectedPhrases = [];
  let totalWordCount = 0;

  for (const item of items) {
    const trimmed = item.trim().toLowerCase();
    if (!trimmed) continue;
    const words = trimmed.split(/\s+/).filter(Boolean);
    if (totalWordCount + words.length <= maxWords) {
      selectedPhrases.push(trimmed);
      totalWordCount += words.length;
    }
  }

  if (selectedPhrases.length === 0 && items.length > 0) {
    const firstWords = items[0].trim().toLowerCase().split(/\s+/).filter(Boolean).slice(0, maxWords);
    return firstWords.join(' ');
  }

  return selectedPhrases.join(', ').toLowerCase();
}

// Helper to enforce description up to 250 characters
export function formatSEODescription(desc, maxChars = 245) {
  if (!desc) return '';
  let clean = desc.trim().replace(/\s+/g, ' ');
  if (clean.length <= maxChars) return clean;

  let truncated = clean.slice(0, maxChars);
  const lastSpace = truncated.lastIndexOf(' ');
  if (lastSpace > maxChars - 20) {
    truncated = truncated.slice(0, lastSpace);
  }
  truncated = truncated.replace(/[,;:\s]+$/, '');
  if (!/[.!?]$/.test(truncated)) {
    truncated += '.';
  }
  return truncated.length <= maxChars ? truncated : truncated.slice(0, maxChars - 1) + '.';
}

// Helper to enforce title up to 90 characters
export function formatSEOTitle(title, maxChars = 90) {
  if (!title) return '';
  let clean = title.trim().replace(/\s+/g, ' ');
  if (clean.length <= maxChars) return clean;

  let truncated = clean.slice(0, maxChars);
  const lastSpace = truncated.lastIndexOf(' ');
  if (lastSpace > maxChars - 15) {
    truncated = truncated.slice(0, lastSpace);
  }
  return truncated.trim().replace(/[\s|–-]+$/, '');
}

// Clean text helper (removes extra symbols/parentheses from area names)
export const cleanAreaName = (area) => {
  if (!area) return '';
  return area.replace(/\(.*?\)/g, '').split('&')[0].split('/')[0].trim();
};

/**
 * Generate SEO Metadata based on route parameters
 */
export function getSEOMetadata({
  page = 'home',
  city = null,
  area = null,
  category = null,
  subcategory = null,
  origin = typeof window !== 'undefined' ? window.location.origin : 'https://doorsteprepairservices.com'
}) {
  const normCity = (city && city !== 'all') ? city.toLowerCase().trim() : null;
  const isCityValid = normCity && ['vijayawada', 'guntur', 'nellore'].includes(normCity);
  const cityName = isCityValid 
    ? normCity.charAt(0).toUpperCase() + normCity.slice(1) 
    : 'Vijayawada';
  
  const cleanArea = cleanAreaName(area);
  const areaSlug = cleanArea ? areaToSlug(cleanArea) : null;

  // Resolve category and subcategory objects
  const catObj = category ? SERVICE_CATEGORIES.find(c => c.id.toLowerCase() === category.toLowerCase()) : null;
  const catName = catObj ? catObj.name : (category ? category.toUpperCase() : null);

  let subObj = null;
  if (catObj && subcategory) {
    subObj = catObj.subcategories?.find(s => 
      s.id.toLowerCase() === subcategory.toLowerCase() ||
      areaToSlug(s.name) === subcategory.toLowerCase()
    );
  }
  const subName = subObj ? subObj.name : (subcategory ? subcategory.replace(/-/g, ' ') : null);

  // =========================================================================
  // CASE 1: FULL SPECIFIC ROUTE: Service + Subcategory + Sub-area + City
  // =========================================================================
  if (catObj && subObj && cleanArea && isCityValid) {
    const rawTitle = `${subName} in ${cleanArea}, ${cityName} | Doorstep Service`;
    const rawDesc = `Need ${subName.toLowerCase()} in ${cleanArea}, ${cityName}? Certified technicians arrive in 90 mins with genuine spare parts and 90-day warranty. Book now on 9515661677.`;
    const rawKeywords = [`${subName.toLowerCase().split(' ')[0]} repair`, cleanArea.toLowerCase(), normCity, 'doorstep technician'];
    const canonicalUrl = `${origin}/service-center/${normCity}/${areaSlug}/${catObj.id}/${subObj.id}`;

    return {
      title: formatSEOTitle(rawTitle, 90),
      description: formatSEODescription(rawDesc, 245),
      keywords: formatSEOKeywords(rawKeywords, 9),
      canonicalUrl,
      ogType: OG_TYPE_BUSINESS,
      ogImage: catObj.image || '/hero-technician.jpg',
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'Service',
        'name': `${subName} - ${cleanArea}, ${cityName}`,
        'serviceType': subName,
        'areaServed': `${cleanArea}, ${cityName}`,
        'provider': {
          '@type': 'LocalBusiness',
          'name': 'Doorstep Repair Service',
          'telephone': '+919515661677'
        }
      }
    };
  }

  // =========================================================================
  // CASE 2: Service Category + Sub-area + City (e.g. /service-center/:city/:area/:cat)
  // =========================================================================
  if (catObj && cleanArea && isCityValid) {
    const rawTitle = `${catName} in ${cleanArea}, ${cityName} | Doorstep Service Hub`;
    const rawDesc = `Expert ${catName.toLowerCase()} in ${cleanArea}, ${cityName}. Verified doorstep technicians resolve cooling, heating, motor & electrical issues in 90 mins with 90-day warranty. Call 9515661677.`;
    const rawKeywords = [`${catObj.id} repair`, cleanArea.toLowerCase(), normCity, 'doorstep technician'];
    const canonicalUrl = `${origin}/service-center/${normCity}/${areaSlug}/${catObj.id}`;

    return {
      title: formatSEOTitle(rawTitle, 90),
      description: formatSEODescription(rawDesc, 245),
      keywords: formatSEOKeywords(rawKeywords, 9),
      canonicalUrl,
      ogType: OG_TYPE_BUSINESS,
      ogImage: catObj.image || '/hero-technician.jpg',
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'Service',
        'name': `${catName} in ${cleanArea}, ${cityName}`,
        'serviceType': catName,
        'areaServed': `${cleanArea}, ${cityName}`,
        'provider': {
          '@type': 'LocalBusiness',
          'name': 'Doorstep Repair Service',
          'telephone': '+919515661677'
        }
      }
    };
  }

  // =========================================================================
  // CASE 3: Service Category + Subcategory (City-wide or general)
  // =========================================================================
  if (catObj && subObj) {
    const rawTitle = isCityValid 
      ? `${subName} in ${cityName} | Fast Doorstep Repair Hub`
      : `${subName} in Vijayawada, Guntur & Nellore | Doorstep Repair`;
    const rawDesc = isCityValid
      ? `Specialized ${subName.toLowerCase()} in ${cityName}. Certified doorstep engineers fix all issues with genuine spares, 90-day warranty and 90-min arrival. Call 9515661677.`
      : `Same-day doorstep ${subName.toLowerCase()} in Vijayawada, Guntur & Nellore. Verified local technicians, OEM replacement parts and 90-day warranty. Call 9515661677.`;
    const rawKeywords = [`${subObj.id.replace(/-/g, ' ')}`, isCityValid ? normCity : 'vijayawada', 'doorstep technician'];
    const canonicalUrl = `${origin}/services/${catObj.id}/${subObj.id}`;

    return {
      title: formatSEOTitle(rawTitle, 90),
      description: formatSEODescription(rawDesc, 245),
      keywords: formatSEOKeywords(rawKeywords, 9),
      canonicalUrl,
      ogType: OG_TYPE_BUSINESS,
      ogImage: catObj.image || '/hero-technician.jpg',
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'Service',
        'name': subName,
        'serviceType': subName,
        'provider': {
          '@type': 'LocalBusiness',
          'name': 'Doorstep Repair Service',
          'telephone': '+919515661677'
        }
      }
    };
  }

  // =========================================================================
  // CASE 4: Sub-area Landing Page without service filter (e.g. /service-center/:city/:area)
  // =========================================================================
  if (cleanArea && isCityValid) {
    const rawKeywords = ['appliance repair', cleanArea.toLowerCase(), normCity, 'doorstep technician'];
    const rawTitle = `Appliance Repair in ${cleanArea}, ${cityName} | Same-Day Doorstep Hub`;
    const rawDesc = `Need quick appliance repair in ${cleanArea}, ${cityName}? Certified technicians fix AC, fridge, washing machine, oven, geyser & TV in 90 mins with 90-day warranty and genuine spares. Call 9515661677.`;
    const canonicalUrl = `${origin}/service-center/${normCity}/${areaSlug}`;

    return {
      title: formatSEOTitle(rawTitle, 90),
      description: formatSEODescription(rawDesc, 245),
      keywords: formatSEOKeywords(rawKeywords, 9),
      canonicalUrl,
      ogType: OG_TYPE_BUSINESS,
      ogImage: '/hero-technician.jpg',
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'LocalBusiness',
        'name': `Doorstep Repair Service - ${cleanArea}, ${cityName}`,
        'description': `Same-day doorstep appliance repair in ${cleanArea}, ${cityName}.`,
        'telephone': '+919515661677',
        'areaServed': `${cleanArea}, ${cityName}`,
        'address': {
          '@type': 'PostalAddress',
          'addressLocality': cleanArea,
          'addressRegion': cityName,
          'addressCountry': 'IN'
        }
      }
    };
  }

  // =========================================================================
  // CASE 5: Service Category Page (e.g. /services/ac, /services/refrigerator, etc.)
  // =========================================================================
  if (catObj) {
    const rawTitle = isCityValid
      ? `${catName} in ${cityName} | Fast Doorstep Repair Hub`
      : `${catName} in Vijayawada, Guntur & Nellore | Doorstep Repair`;
    const rawDesc = isCityValid
      ? `Trusted ${catName.toLowerCase()} in ${cityName}. Fast 90-minute doorstep service, multi-brand diagnostics, genuine replacement parts & 90-day warranty. Call 9515661677.`
      : `Professional doorstep ${catName.toLowerCase()} across Vijayawada, Guntur & Nellore. Verified local technicians, upfront pricing, 90-day warranty & genuine spare parts. Call 9515661677.`;
    const rawKeywords = [`${catObj.id} repair`, isCityValid ? normCity : 'vijayawada', 'doorstep technician service'];
    const canonicalUrl = `${origin}/services/${catObj.id}`;

    return {
      title: formatSEOTitle(rawTitle, 90),
      description: formatSEODescription(rawDesc, 245),
      keywords: formatSEOKeywords(rawKeywords, 9),
      canonicalUrl,
      ogType: OG_TYPE_BUSINESS,
      ogImage: catObj.image || '/hero-technician.jpg',
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'Service',
        'name': catName,
        'serviceType': catName,
        'provider': {
          '@type': 'LocalBusiness',
          'name': 'Doorstep Repair Service',
          'telephone': '+919515661677'
        }
      }
    };
  }

  // =========================================================================
  // CASE 6: City Landing Page (e.g. /service-center/vijayawada, /service-center/guntur, /service-center/nellore)
  // =========================================================================
  if (page === 'location' && isCityValid) {
    const rawKeywords = ['doorstep appliance repair', normCity, 'certified technician service'];
    const rawTitle = `Doorstep Appliance Repair in ${cityName} | Fast 90-Min Home Service Hub`;
    const rawDesc = `Trusted home appliance repair in ${cityName}. Certified technicians fix AC, washing machine, refrigerator, microwave oven, geyser and TV at your home within 90 minutes with 90-day warranty & genuine parts. Call 9515661677.`;
    const canonicalUrl = `${origin}/service-center/${normCity}`;

    return {
      title: formatSEOTitle(rawTitle, 90),
      description: formatSEODescription(rawDesc, 245),
      keywords: formatSEOKeywords(rawKeywords, 9),
      canonicalUrl,
      ogType: OG_TYPE_BUSINESS,
      ogImage: '/hero-technician.jpg',
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'LocalBusiness',
        'name': `Doorstep Repair Service - ${cityName}`,
        'description': `Fast, verified home appliance repair service across ${cityName} within 10 km radius.`,
        'telephone': '+919515661677',
        'areaServed': cityName,
        'address': {
          '@type': 'PostalAddress',
          'addressLocality': cityName,
          'addressRegion': 'Andhra Pradesh',
          'addressCountry': 'IN'
        }
      }
    };
  }

  // =========================================================================
  // CASE 7: Core Pages (/services, /service-center, /book, /about, /faq, /contact, /terms, /policy)
  // =========================================================================
  if (page === 'services') {
    const rawTitle = 'Appliance Repair Services in Vijayawada, Guntur & Nellore | Doorstep Hub';
    const rawDesc = 'Explore certified doorstep appliance repairs for AC, Refrigerator, Washing Machine, Microwave Oven, Geyser and Smart TV in Vijayawada, Guntur & Nellore. Quick 90-minute arrival with 90-day warranty. Call 9515661677.';
    const rawKeywords = ['appliance repair services', 'vijayawada', 'guntur', 'nellore', 'doorstep technician'];

    return {
      title: formatSEOTitle(rawTitle, 90),
      description: formatSEODescription(rawDesc, 245),
      keywords: formatSEOKeywords(rawKeywords, 9),
      canonicalUrl: `${origin}/services`,
      ogType: OG_TYPE_BUSINESS,
      ogImage: '/hero-technician.jpg'
    };
  }

  if (page === 'location') {
    const rawTitle = 'Doorstep Appliance Repair in Vijayawada, Guntur & Nellore | Certified Hubs';
    const rawDesc = 'Certified doorstep appliance repair hubs across Vijayawada, Guntur, and Nellore within 10 km radius. Quick 90-minute arrival for AC, fridge, washer, oven, geyser & TV with 90-day warranty. Call 9515661677.';
    const rawKeywords = ['appliance repair service center', 'vijayawada', 'guntur', 'nellore'];

    return {
      title: formatSEOTitle(rawTitle, 90),
      description: formatSEODescription(rawDesc, 245),
      keywords: formatSEOKeywords(rawKeywords, 9),
      canonicalUrl: `${origin}/service-center`,
      ogType: OG_TYPE_BUSINESS,
      ogImage: '/hero-technician.jpg'
    };
  }

  if (page === 'book') {
    const rawTitle = 'Book Doorstep Appliance Repair Online | Instant Confirmation in AP';
    const rawDesc = 'Book certified technicians online in 2 steps for AC, fridge, washing machine, oven, geyser, or TV. Fast 90-minute arrival in Vijayawada, Guntur, and Nellore with 90-day warranty & OEM spares. Call 9515661677.';
    const rawKeywords = ['book appliance repair', 'vijayawada', 'guntur', 'nellore', 'doorstep booking'];

    return {
      title: formatSEOTitle(rawTitle, 90),
      description: formatSEODescription(rawDesc, 245),
      keywords: formatSEOKeywords(rawKeywords, 9),
      canonicalUrl: `${origin}/book`,
      ogType: OG_TYPE_BUSINESS,
      ogImage: '/hero-technician.jpg'
    };
  }

  if (page === 'about') {
    const rawTitle = 'About Doorstep Repair Service | Certified Technicians in Vijayawada & AP';
    const rawDesc = 'Learn about Doorstep Repair Service. Serving Vijayawada, Guntur, and Nellore with certified technicians, genuine OEM spare parts, 90-minute doorstep response, and 90-day service warranty on all repairs.';
    const rawKeywords = ['about doorstep repair', 'certified appliance technicians', 'andhra pradesh'];

    return {
      title: formatSEOTitle(rawTitle, 90),
      description: formatSEODescription(rawDesc, 245),
      keywords: formatSEOKeywords(rawKeywords, 9),
      canonicalUrl: `${origin}/about`,
      ogType: OG_TYPE_BUSINESS,
      ogImage: '/hero-technician.jpg'
    };
  }

  if (page === 'faq') {
    const rawTitle = 'Appliance Repair FAQ | Service Charges & Warranty in Vijayawada & AP';
    const rawDesc = 'Find answers to common questions about appliance repair pricing, 90-minute arrival, 90-day warranty, genuine spare parts, and doorstep service coverage in Vijayawada, Guntur, and Nellore. Call 9515661677.';
    const rawKeywords = ['appliance repair faq', 'doorstep service questions', 'repair warranty'];

    return {
      title: formatSEOTitle(rawTitle, 90),
      description: formatSEODescription(rawDesc, 245),
      keywords: formatSEOKeywords(rawKeywords, 9),
      canonicalUrl: `${origin}/faq`,
      ogType: OG_TYPE_BUSINESS,
      ogImage: '/hero-technician.jpg'
    };
  }

  if (page === 'contact') {
    const rawTitle = 'Contact Doorstep Repair Service | Helpline 9515661677 in Vijayawada & AP';
    const rawDesc = 'Get in touch with Doorstep Repair Service. Direct helpline +91 9515661677, WhatsApp chat support, and fast technician dispatch hubs across Vijayawada, Guntur, and Nellore. Same-day appliance fix.';
    const rawKeywords = ['contact doorstep repair', 'appliance repair phone', 'technician helpline'];

    return {
      title: formatSEOTitle(rawTitle, 90),
      description: formatSEODescription(rawDesc, 245),
      keywords: formatSEOKeywords(rawKeywords, 9),
      canonicalUrl: `${origin}/contact`,
      ogType: OG_TYPE_BUSINESS,
      ogImage: '/hero-technician.jpg'
    };
  }

  if (page === 'terms') {
    const rawTitle = 'Terms of Service & Warranty Policy | Doorstep Repair in Vijayawada & AP';
    const rawDesc = 'Read our transparent terms of service, fair diagnostic pricing policy, and 90-day warranty conditions for Doorstep Repair Service in Vijayawada, Guntur, and Nellore. Certified customer care.';
    const rawKeywords = ['terms of service', 'appliance repair terms', 'doorstep service warranty'];

    return {
      title: formatSEOTitle(rawTitle, 90),
      description: formatSEODescription(rawDesc, 245),
      keywords: formatSEOKeywords(rawKeywords, 9),
      canonicalUrl: `${origin}/terms`,
      ogType: OG_TYPE_BUSINESS,
      ogImage: '/hero-technician.jpg'
    };
  }

  if (page === 'policy') {
    const rawTitle = 'Privacy Policy & Data Protection | Doorstep Repair in Vijayawada & AP';
    const rawDesc = 'Our privacy policy explains how we collect and protect your booking details when you request doorstep appliance repair services in Vijayawada, Guntur, and Nellore. 100% secure customer confidentiality.';
    const rawKeywords = ['privacy policy', 'customer data protection', 'doorstep repair privacy'];

    return {
      title: formatSEOTitle(rawTitle, 90),
      description: formatSEODescription(rawDesc, 245),
      keywords: formatSEOKeywords(rawKeywords, 9),
      canonicalUrl: `${origin}/policy`,
      ogType: OG_TYPE_BUSINESS,
      ogImage: '/hero-technician.jpg'
    };
  }

  // =========================================================================
  // DEFAULT / HOMEPAGE
  // =========================================================================
  const defaultTitle = 'Doorstep Repair Service | Same-Day Appliance Repair in Vijayawada, Guntur & Nellore AP';
  const defaultDesc = 'Fast doorstep repair for AC, Refrigerator, Washing Machine, Microwave Oven, Geyser & Smart TV in Vijayawada, Guntur & Nellore. Verified local technicians at your home in 90 mins with 90-day warranty. Call 9515661677.';
  const defaultKeywords = ['doorstep repair', 'appliance service', 'vijayawada', 'guntur', 'nellore'];

  return {
    title: formatSEOTitle(defaultTitle, 90),
    description: formatSEODescription(defaultDesc, 245),
    keywords: formatSEOKeywords(defaultKeywords, 9),
    canonicalUrl: `${origin}/`,
    ogType: OG_TYPE_BUSINESS,
    ogImage: '/hero-technician.jpg'
  };
}
