import { json } from "@sveltejs/kit";
import { Applicant, loanIDs } from "$lib/database/mongo.js";

const Loans = {
  "Home Loan": "HL",
  "Plot Loan": "PTL",
  "Loan Against Property": "LAP",
  "Business Loan": "BL",
  "Professional Loan": "PFL",
  "Personal Loan": "PL",
};

function generateLoanID(loanName, lastID) {
  // Check if loan type exists in our mapping
  if (!(loanName in Loans)) {
      throw new Error(`Unknown loan type: ${loanName}`);
  }
  
  const loanInitials = Loans[loanName];
  const year = new Date().getFullYear();
  const counter = lastID ? Number(lastID.split('-')[2]) + 1 : 1;
  return `${loanInitials}-${year}-${String(counter).padStart(7, '0')}`;
}

export async function POST({ request }) {
  try {
    const data = await request.json();
    const { applicationData, userNumber } = data;

    // Input validation
    if (!applicationData || !userNumber) {
      return json({
        status: 400,
        message: "Missing required data",
        details: "Both applicationData and userNumber are required",
      });
    }

    const ApplicationId = applicationData.ApplicationId;
    const loanName = applicationData.LoanName;

    if (!ApplicationId) {
      return json({ status: 400, message: "Application ID is missing." });
    }

    if (!loanName || !(loanName in Loans)) {
      return json({
        status: 400,
        message: "Invalid loan type.",
        validTypes: Object.keys(Loans),
      });
    }

    const userDoc = await Applicant.findOne({ mobileNumber: userNumber });
    if (!userDoc) {
      return json({ status: 404, message: "User not found." });
    }

    // Generate unique loan ID
    const loanColls = loanIDs.collection(loanName);
    const loanData = await loanColls.findOne({ LoanName: loanName });

    let uniqueID;
    try {
        uniqueID = loanData?.Ids?.length
            ? generateLoanID(loanName, loanData.Ids[loanData.Ids.length - 1])
            : generateLoanID(loanName);
    } catch (error) {
        return json({ 
            status: 400, 
            message: 'Failed to generate loan ID',
            error: error instanceof Error ? error.message : String(error)
        });
    }

    // Update loan IDs collection - use transactions if available
    if (!loanData) {
        await loanColls.insertOne({ LoanName: loanName, Ids: [uniqueID] });
    } else {
        await loanColls.updateOne({ LoanName: loanName }, { $push: { Ids: uniqueID } });
    }

    const applicationExists = userDoc.Applications?.some(
      (app) => app.ApplicationId === ApplicationId
    );

    if (applicationExists) {
      await Applicant.updateOne(
        {
          mobileNumber: userNumber,
          "Applications.ApplicationId": ApplicationId,
        },
        { $set: { "Applications.$": { ...applicationData, LoanID: uniqueID } } }
      );
    } else {
      await Applicant.updateOne(
        { mobileNumber: userNumber },
        { $push: { Applications: { ...applicationData, LoanID: uniqueID } } }
      );
    }

    return json({
      status: 201,
      message: "Application submitted successfully",
    });
  } catch (error) {
    console.error("Error in POST function:", error);
    return json({
      status: 500,
      message: "Internal server error.",
      error: error instanceof Error ? error.message : String(error),
    });
  }
}
