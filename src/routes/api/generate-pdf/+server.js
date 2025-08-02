import { generatePDF } from '$lib/generate-pdf.js';

export async function POST({ request, cookies }) {
  try {
    const { storeData } = await request.json();
    
    // Validate inputs
    if (!storeData) {
      return new Response('Missing required data', { status: 400 });
    }
    
    const sessionCookie = cookies.get('session');
    if (!sessionCookie) {
      return new Response('Session cookie missing', { status: 401 });
    }

    // Generate PDF
    const pdfBuffer = await generatePDF(storeData, sessionCookie);

    // Dynamic filename
    const filename = `${storeData.bankName?.replace(/\s/g, '_') || 'report'}_${Date.now()}.pdf`;

    // Convert Node.js Buffer to Uint8Array for Response body
    const uint8Array = new Uint8Array(pdfBuffer);

    return new Response(uint8Array, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${filename}"`
      }
    });
  } catch (err) {
    console.error('PDF generation failed:', { error: err.message, stack: err.stack });
    return new Response('Failed to generate PDF', { status: 500 });
  }
}