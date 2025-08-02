// src/routes/api/generate-pdf/+server.js
import { generatedPDF } from '$lib/generated-pdf.js';

export async function GET({ url }) {
  try {
    // Get pageData from URL query
   
    const pageData = url.searchParams.get('pageData') || 'Default Page';

    const pdfBuffer = await generatedPDF(pageData);
    
    
    return new Response(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="report.pdf"'
      }
    });
  } catch (err) {
    console.error('PDF generation failed:', err);
    return new Response('Failed to generate PDF', { status: 500 });
  }
}
