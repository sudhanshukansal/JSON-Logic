// import puppeteer from 'puppeteer';

// export async function generatedPDF() {
//   try {
//     const browser = await puppeteer.launch({
//       headless: 'new',
//       args: ['--no-sandbox', '--disable-setuid-sandbox']
//     });
//     const page = await browser.newPage();

//     page.on('error', (err) => console.error('Page error:', err));
//     page.on('pageerror', (err) => console.error('Page JavaScript error:', err));
//     page.on('requestfailed', (request) => console.error('Request failed:', request.url(), request.failure().errorText));

//     await page.goto('http://localhost:5173/home-loan-pdf?user=John&type=full', {
//       waitUntil: 'load',
//       timeout: 6000
//     });

//     await page.waitForSelector('#print-section', { timeout: 3000 });
//     await page.evaluate(() => {
//       return Promise.all(
//         Array.from(document.querySelectorAll('img')).map((img) => {
//           if (img.complete) return Promise.resolve();
//           return new Promise((resolve) => {
//             img.onload = resolve;
//             img.onerror = resolve;
//           });
//         })
//       );
//     });

//     const pdfBuffer = await page.pdf({
//       format: 'A4',
//       printBackground: true
//     });

//     console.log('Generated PDF buffer size:', pdfBuffer.byteLength);
//     await browser.close();
//     return pdfBuffer;
//   } catch (error) {
//     console.error('PDF generation error:', error);
//     throw error;
//   }
// }


// 

// src/lib/generate-pdf.js
import puppeteer from 'puppeteer';

export async function generatedPDF(pageDataName) {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  // Dynamically encode the pageData to be safe in URL
  const encodedPageData = encodeURIComponent(pageDataName);

  // Use the encoded pageData in the URL
  const url = `http://localhost:5173/pdf-guide?pageData=${encodedPageData}`;


  await page.goto(url, {
    waitUntil: 'networkidle0'
  });

  const pdfBuffer = await page.pdf({
    format: 'A4',
    printBackground: true
  });

  await browser.close();

  return pdfBuffer;
}
