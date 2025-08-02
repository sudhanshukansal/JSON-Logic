// import { userDocuments } from "$lib/database/mongo.js";
// import { json } from "@sveltejs/kit";

// // Mock database - replace with your actual database
// let documents = {
//   aadhaar: "",
//   passport: "",
//   "driving-license": "",
//   "pan-card": "",
//   "voter-id": "",
// };

// export async function GET() {
//   return json(documents);
// }

// export async function POST({ request }) {
//   try {
//     const { type, url, existingUrl } = await request.json();

//     if (!type || !(type in documents)) {
//       return new Response("Invalid document type", { status: 400 });
//     }

//     // If there's an existing URL, you might want to delete the old file
//     // from your storage (ImageKit in this case)
//     if (existingUrl) {
//       try {
//         // Add your ImageKit delete logic here if needed
//         // await imagekit.deleteFile(fileId);
//       } catch (deleteError) {
//         console.error("Error deleting old file:", deleteError);
//       }
//     }

//     // Update the document with new URL
//     documents[type] = url;

//     return json({
//       success: true,
//       documents,
//     });
//   } catch (error) {
//     console.error("Error:", error);
//     return new Response("Server error", { status: 500 });
//   }
// }

import { userDocuments, Applicant } from "$lib/database/mongo.js";
import { json } from "@sveltejs/kit";

export async function GET({ locals }) {
  try {
    const userNumber = locals.user?.mobileNumber;
    if (!userNumber) {
      return new Response("Unauthorized", { status: 401 });
    }

    const userDoc = await userDocuments.findOne({ userNumber });
    if (!userDoc) {
      return json({
        aadhaar: "",
        passport: "",
        "driving-license": "",
        "pan-card": "",
        "voter-id": "",
      });
    }

    return json(userDoc.documents || {});
  } catch (error) {
    console.error("Error fetching documents:", error);
    return new Response("Server error", { status: 500 });
  }
}

export async function POST({ request, locals }) {
  try {
    const userNumber = locals.user?.mobileNumber;
    if (!userNumber) {
      return new Response("Unauthorized", { status: 401 });
    }

    const { type, url, existingUrl } = await request.json();
    const validTypes = [
      "aadhaar",
      "passport",
      "driving-license",
      "pan-card",
      "voter-id",
    ];

    if (!type || !validTypes.includes(type)) {
      return new Response("Invalid document type", { status: 400 });
    }

    // Update userDocuments collection
    await userDocuments.updateOne(
      { userNumber },
      {
        $set: {
          [`documents.${type}`]: url,
        },
      },
      { upsert: true }
    );

    // Update Applicant collection
    await Applicant.updateOne(
      { mobileNumber: userNumber },
      {
        $set: {
          [`documents.${type}`]: url,
        },
      }
    );

    // Fetch updated documents
    const updatedDoc = await userDocuments.findOne({ userNumber });

    return json({
      success: true,
      documents: updatedDoc.documents || {},
    });
  } catch (error) {
    console.error("Error:", error);
    return new Response("Server error", { status: 500 });
  }
}

// import { userDocuments, Applicant } from "$lib/database/mongo.js";
// import { json } from "@sveltejs/kit";

// export async function GET({ locals }) {
//   try {
//     const userNumber = locals.user?.mobileNumber; // Assuming you store user info in locals
//     if (!userNumber) {
//       return new Response("Unauthorized", { status: 401 });
//     }

//     const userDoc = await userDocuments.findOne({ userNumber });
//     if (!userDoc) {
//       return json({
//         aadhaar: "",
//         passport: "",
//         "driving-license": "",
//         "pan-card": "",
//         "voter-id": "",
//       });
//     }

//     return json(userDoc.documents || {});
//   } catch (error) {
//     console.error("Error fetching documents:", error);
//     return new Response("Server error", { status: 500 });
//   }
// }

// export async function POST({ request, locals }) {
//   try {
//     const userNumber = locals.user?.mobileNumber; // Assuming you store user info in locals
//     if (!userNumber) {
//       return new Response("Unauthorized", { status: 401 });
//     }

//     const { type, url, existingUrl } = await request.json();
//     const validTypes = [
//       "aadhaar",
//       "passport",
//       "driving-license",
//       "pan-card",
//       "voter-id",
//     ];

//     if (!type || !validTypes.includes(type)) {
//       return new Response("Invalid document type", { status: 400 });
//     }

//     // Update or create document
//     const result = await userDocuments.updateOne(
//       { userNumber },
//       {
//         $set: {
//           [`documents.${type}`]: url,
//         },
//       },
//       { upsert: true }
//     );

//     // Fetch updated documents
//     const updatedDoc = await userDocuments.findOne({ userNumber });

//     return json({
//       success: true,
//       documents: updatedDoc.documents || {},
//     });
//   } catch (error) {
//     console.error("Error:", error);
//     return new Response("Server error", { status: 500 });
//   }
// }
