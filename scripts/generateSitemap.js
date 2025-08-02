import puppeteer from 'puppeteer';
import { writeFileSync } from 'fs';
import { join } from 'path';

// Configuration
const BASE_URL = 'https://digitaldsa.com'; // Change to your deployed URL
const CONCURRENT_INSTANCES = 3; // Number of parallel browser instances
const OUTPUT_FILE = join(process.cwd(), 'sitemap.xml');
const MAX_DEPTH = 5; // Limit crawl depth to prevent infinite loops

// Function to check if a URL should be excluded
function shouldExcludeUrl(url) {
  return (
    url.includes('#') || // Exclude fragments
    url.includes('?') || // Exclude query parameters
    url.includes('$') || // Exclude URLs with $
    !url.startsWith(BASE_URL) // Exclude external links
  );
}

// Function to determine crawl depth from base URL
function getUrlDepth(url) {
  const path = url.replace(BASE_URL, '').replace(/\/$/, '');
  return path === '' ? 0 : path.split('/').length;
}

// Function to assign priority based on URL depth
function assignPriority(url) {
  const depth = getUrlDepth(url);
  if (depth === 0) return '1.0'; // Homepage
  if (depth === 1) return '0.9'; // Main sections
  if (depth === 2) return '0.8'; // Subsections
  return '0.7'; // Deeper pages
}

// Function to assign change frequency based on URL pattern
function assignChangeFreq(url) {
  if (url === BASE_URL) return 'weekly'; // Homepage updates frequently
  if (url.includes('/calculators/') || url.includes('/planners/')) return 'monthly'; // Tools
  if (url.includes('/about-us') || url.includes('/terms-conditions') || url.includes('/privacy-policy')) return 'yearly'; // Static pages
  return 'monthly'; // Default for other content
}

// Function to crawl a single URL
async function crawlPage(browser, url, allLinks, visited, depth = 0) {
  if (visited.has(url) || shouldExcludeUrl(url) || depth > MAX_DEPTH) return;

  const page = await browser.newPage();
  visited.add(url);

  try {
    //console.log(`Crawling (depth ${depth}): ${url}`);
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });

    const links = await page.evaluate(() => {
      const anchors = Array.from(document.querySelectorAll('a'));
      return anchors.map(anchor => anchor.href).filter(href => href);
    });

    links.forEach(link => {
      if (!shouldExcludeUrl(link)) {
        allLinks.add(link);
      }
    });
  } catch (error) {
    console.error(`Error crawling ${url}: ${error.message}`);
  } finally {
    await page.close();
  }
}

// Main crawling function with multiple instances
async function crawlWebsite(baseUrl) {
  const allLinks = new Set();
  const visited = new Set();
  const queue = [{ url: baseUrl, depth: 0 }]; // Queue with depth tracking
  let browserIndex = 0;

  // Launch multiple browser instances
  const browsers = await Promise.all(
    Array(CONCURRENT_INSTANCES).fill().map(() =>
      puppeteer.launch({ headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] })
    )
  );

  // Process the queue with multiple workers
  async function processQueue() {
    while (queue.length > 0) {
      const tasks = [];
      const batchSize = Math.min(queue.length, CONCURRENT_INSTANCES);

      for (let i = 0; i < batchSize; i++) {
        const { url, depth } = queue.shift();
        if (!visited.has(url) && !shouldExcludeUrl(url)) {
          tasks.push(crawlPage(browsers[i % CONCURRENT_INSTANCES], url, allLinks, visited, depth));
        }
      }

      await Promise.all(tasks);

      // Add newly discovered links to the queue with incremented depth
      for (const link of allLinks) {
        if (!visited.has(link) && !queue.some(item => item.url === link)) {
          const depth = getUrlDepth(link);
          queue.push({ url: link, depth });
        }
      }
    }
  }

  await processQueue();

  // Close all browsers
  await Promise.all(browsers.map(browser => browser.close()));
  return Array.from(allLinks);
}

// Function to generate XML sitemap with enhancements
function generateSitemap(uniqueLinks) {
  const xmlHeader = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
  const xmlFooter = '</urlset>';
  const currentDate = new Date().toISOString().split('T')[0];

  const urlEntries = uniqueLinks
    .map(link => {
      const priority = assignPriority(link);
      const changefreq = assignChangeFreq(link);
      return (
        `  <url>\n` +
        `    <loc>${link}</loc>\n` +
        `    <lastmod>${currentDate}</lastmod>\n` +
        `    <changefreq>${changefreq}</changefreq>\n` +
        `    <priority>${priority}</priority>\n` +
        `  </url>\n`
      );
    })
    .join('');

  return xmlHeader + urlEntries + xmlFooter;
}

// Main execution
async function main() {
  //console.log(`Starting crawl of ${BASE_URL} with ${CONCURRENT_INSTANCES} instances...`);

  const startTime = Date.now();
  const uniqueLinks = await crawlWebsite(BASE_URL);
  const endTime = Date.now();

  //console.log(`Found ${uniqueLinks.length} unique links in ${(endTime - startTime) / 1000} seconds`);

  const sitemap = generateSitemap(uniqueLinks);
  writeFileSync(OUTPUT_FILE, sitemap);
  //console.log(`Sitemap generated and saved as ${OUTPUT_FILE}`);
}

main().catch(err => {
  console.error('Main error:', err);
  process.exit(1);
});
