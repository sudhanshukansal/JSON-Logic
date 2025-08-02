// src/routes/api/generate-qr/+server.js
// import QRCode from "qrcode";
// import { json } from "@sveltejs/kit";

// /** @type {import('./$types').RequestHandler} */
// export async function POST({ request }) {
//   try {
//     // Parse the JSON body from the request
//     const data = await request.json();

//     // Validate user details
//     if (!data || Object.keys(data).length === 0) {
//       return json({ error: "User details are required" }, { status: 400 });
//     }

//     // Convert user details to a string
//     // const qrData = JSON.stringify(data);
//     // const loginUrl = new URL("/login", request.url).href; // Constructs absolute URL (e.g., https://yourdomain.com/login)
//     // const qrData = JSON.stringify({
//     //   user: data,
//     //   redirect: loginUrl,
//     // });
//     const qrData = JSON.stringify({
//       user: data,
//       redirect: "/login", // Make it absolute
//     });

//     // Generate QR code as a data URL
//     const qrCodeUrl = await QRCode.toDataURL(qrData, {
//       errorCorrectionLevel: "H", // High error correction
//       width: 300, // QR code size
//     });

//     // Return the QR code data URL
//     return json({ qrCodeUrl, redirectUrl: "www.digitaldsa.com/login" });
//   } catch (error) {
//     console.error("Error generating QR code:", error);
//     return json({ error: "Failed to generate QR code" }, { status: 500 });
//   }
// }

import QRCode from "qrcode";
import { json } from "@sveltejs/kit";

/** @type {import('./$types').RequestHandler} */
export async function POST({ request, url }) {
  try {
    // Parse the JSON body from the request
    const data = await request.json();

    // Validate mobile number
    if (!data || !data.mobile) {
      return json({ error: "Mobile number is required" }, { status: 400 });
    }

    // Construct absolute redirect URL with mobile number as query parameter
    const redirectUrl = `${data.url}/my-overview?mobile=${encodeURIComponent(data.mobile)}?loanID=${encodeURIComponent(data.loanID)}?bankName=${encodeURIComponent(data.bankName)}`;

    // Prepare the QR payload with the redirect URL
    const qrData = redirectUrl;

    // Generate QR code as a data URL
    const qrCodeUrl = await QRCode.toDataURL(qrData, {
      errorCorrectionLevel: "H", // High error correction
      width: 300, // QR code size
    });

    // Return the QR code data URL and redirect URL
    return json({ qrCodeUrl, redirectUrl });
  } catch (error) {
    console.error("Error generating QR code:", error);
    return json({ error: "Failed to generate QR code" }, { status: 500 });
  }
}

// import QRCode from "qrcode";
// import { json } from "@sveltejs/kit";

// /** @type {import('./$types').RequestHandler} */
export async function GET({ request }) {
  // try {
  //   // Parse the JSON body from the request
  //   const { arg1, arg2 } = await request.json();

  //   // Validate the two arguments
  //   if (!arg1 || !arg2) {
  //     return json({ error: "Both arguments are required" }, { status: 400 });
  //   }

  //   // Combine the two arguments into a string (or customize as needed)
  //   const qrData = JSON.stringify({ arg1, arg2 });

  //   // Generate QR code as a data URL
  //   const qrCodeUrl = await QRCode.toDataURL(qrData, {
  //     errorCorrectionLevel: "H", // High error correction
  //     width: 300, // QR code size
  //   });

  //   // Return the QR code data URL
    return json({ request });
  // } catch (error) {
  //   console.error("Error generating QR code:", error);
  //   return json({ error: "Failed to generate QR code" }, { status: 500 });
  // }
}
