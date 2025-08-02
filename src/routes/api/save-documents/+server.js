import { Applicant } from "$lib/database/mongo";
import { json } from "@sveltejs/kit";

class APIError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

export async function POST({ request }) {
  try {
    const { label, userNumber, docs } = await request.json();

    // console.log(userNumber, "User number");

    // Basic validation
    if (!userNumber) {
      throw new APIError("Missing user number", 400);
    }

    if (!label || !docs) {
      throw new APIError("Missing label or docs", 400);
    }

    // Check if document exists
    const existingDoc = await Applicant.findOne({
      userNumber,
      [`documents.${label}`]: { $exists: true },
    });

    let result;

    if (existingDoc) {
      // Update existing document
      result = await Applicant.updateOne(
        { mobileNumber: userNumber },
        {
          $set: {
            [`documents.${label}`]: {
              ...docs,
              status: "pending",
            //   uploadDate: new Date().toISOString(),
            },
            // lastUpdated: new Date(),
          },
        }
      );
    } else {
      // Create new document entry
      result = await Applicant.updateOne(
        { mobileNumber: userNumber },
        {
          $set: {
            [`documents.${label}`]: {
              ...docs,
              status: "pending",
            //   uploadDate: new Date().toISOString(),
            },
            // lastUpdated: new Date(),
          },
        },
        { upsert: true }
      );
    }

    // console.log(result, "Document save result");

    if (!result.acknowledged) {
      throw new APIError("Save failed", 500);
    }

    const message = existingDoc
      ? "Document updated successfully"
      : "New document created successfully";

    return json({
      success: true,
      message,
      label,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Document save error:", error);
    return json(
      {
        success: false,
        message: error instanceof APIError ? error.message : "Server error",
      },
      { status: error.status || 500 }
    );
  }
}

export async function DELETE({ request }) {
  try {
    const { label, userNumber } = await request.json();

    // Basic validation
    if (!userNumber) {
      throw new APIError("Missing user number", 400);
    }

    if (!label) {
      throw new APIError("Missing document label", 400);
    }

    // Delete the specific document using unset
    const result = await Applicant.updateOne(
      { mobileNumber: userNumber },
      {
        $unset: {
          [`documents.${label}`]: ""
        }
      }
    );

    if (!result.acknowledged) {
      throw new APIError("Delete failed", 500);
    }

    if (result.modifiedCount === 0) {
      throw new APIError("Document not found", 404);
    }

    return json({
      success: true,
      message: "Document deleted successfully",
      label,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error("Document delete error:", error);
    return json(
      {
        success: false,
        message: error instanceof APIError ? error.message : "Server error"
      },
      { status: error.status || 500 }
    );
  }
}
