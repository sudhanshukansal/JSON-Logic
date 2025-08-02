import puppeteer from 'puppeteer';

const PDF_PAGE_URL = 'http://localhost:5173/pdf-chunk';

let browserInstance = null;

/**
 * Get or launch the Puppeteer browser instance.
 * @returns {Promise<import('puppeteer').Browser>}
 */
async function getBrowser() {
  if (browserInstance) {
    try {
      // Check if browser is connected
      if (browserInstance.isConnected()) {
        return browserInstance;
      } else {
        // Close existing instance if disconnected
        await browserInstance.close();
        browserInstance = null;
      }
    } catch (err) {
      // If error closing, reset instance
      browserInstance = null;
    }
  }
  browserInstance = await puppeteer.launch({
    headless: false,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });
  return browserInstance;
}

/**
 * Generate a PDF buffer from the given storeData and sessionData.
 * @param {object} storeData - The data to be stored in localStorage for the PDF page.
 * @param {string} sessionData - The session cookie value.
 * @returns {Promise<Buffer>} The generated PDF buffer.
 */
export async function generatePDF(storeData, sessionData) {

  if (typeof sessionData !== 'string' || sessionData.length > 4096) {
    throw new Error('Invalid session data');
  }
  if (!storeData || typeof storeData !== 'object') {
    throw new Error('Invalid store data');
  }

  const browser = await getBrowser();
  let page = null;

  try {
    page = await browser.newPage();

    if (sessionData) {
      await page.setCookie({
        name: 'session',
        value: sessionData,
        path: '/',
        url: PDF_PAGE_URL,
      });
    }
    await page.goto(PDF_PAGE_URL);

    if (storeData) {
      await page.evaluate((data) => {
        localStorage.setItem('applicationData', JSON.stringify(data));
        window.dispatchEvent(new CustomEvent('updateApplicationData', { detail: data }));
      }, storeData);
    }

    const pdfBuffer = await page.pdf({
      format: storeData?.pdfFormat || 'A4',
      landscape: storeData?.landscape || false,
      printBackground: true,
      margin: storeData?.pdfMargins || { top: '1cm', right: '1cm', bottom: '1cm', left: '1cm' },
    });

    return pdfBuffer;
  } catch (err) {
    let message = 'Failed to generate PDF';
    if (err instanceof Error) {
      message = err.message.includes('Timeout') ? 'PDF generation timed out' : `Failed to generate PDF: ${err.message}`;
      console.error('PDF generation error:', { message, stack: err.stack });
    }
    throw new Error(message);
  } finally {
    if (page) await page.close();
  }
}

process.on('SIGTERM', async () => {
  if (browserInstance) {
    await browserInstance.close();
    browserInstance = null;
  }
});
