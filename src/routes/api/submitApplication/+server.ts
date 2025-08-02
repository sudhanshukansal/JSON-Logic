import { json } from '@sveltejs/kit';
import { Applicant, loanIDs } from '$lib/database/mongo.js';
import type { RequestHandler } from '@sveltejs/kit';
import { VITE_SMTP_USER, RESEND_API_KEY } from '$env/static/private';
import { getUserConfirmationTemplate } from '$lib/templates/UserConfirmationTemplate';
import { getAdminNewApplicationTemplate } from '$lib/templates/AdminFormConfirmation';
import { Resend } from "resend";

const resend = new Resend(RESEND_API_KEY);

// Define loan type mapping with proper typing
const Loans: Record<string, string> = {
    'Home Loan': 'HL',
    'Plot Loan': 'PTL',
    'Loan Against Property': 'LAP',
    'Business Loan': 'BL',
    'Professional Loan': 'PFL',
    'Personal Loan': 'PL',
};


async function sendUserConfirmation({ emailId, mobileNumber, applicationName, userName, bankName, loanAmount }) {
    try {
        const message = await resend.emails.send({
            from: `Digital DSA <${VITE_SMTP_USER}>`,
            to: `Digital DSA <${emailId}>`,
            subject: `Your ${applicationName} is being processed through Digital DSA at ${bankName}`,
            html: await getUserConfirmationTemplate({ userName, applicationName, bankName })
        });

        if (message.error) {
            throw new Error(message.error.message)
        }
    } catch (error) {
        console.error('Error sending user confirmation email:', error);
        return {
            success: false,
            message: 'Failed to send user confirmation email',
            error: error instanceof Error ? error.message : String(error)
        };
    }
}

async function sendAdminNotification({ userName, mobileNumber, emailId, applicationName, bankName }) {
    try {
        const message = await resend.emails.send({
            from: `Digital DSA <${VITE_SMTP_USER}>`,
            to: ["prashant.bajpai@live.com", "nishant.bajpai@gmail.com"],
            subject: `${userName} applied for ${applicationName}`,
            text: `Applicant name: ${userName}\nEmail: ${emailId}\nMobile: ${mobileNumber}\nBank: ${bankName}`,
            html: await getAdminNewApplicationTemplate({ userName, applicationName, bankName, mobileNumber, userEmail: emailId })
        });

        if (message.error) {
            throw new Error(message.error.message)
        }
    } catch (error) {
        console.error('Error sending admin notification email:', error);
        return {
            success: false,
            message: 'Failed to send admin notification email',
            error: error instanceof Error ? error.message : String(error)
        };
    }
}

// async function

/**
 * Generates a unique loan ID based on loan type and previous IDs
 * @param loanName The name of the loan
 * @param lastID The last ID in the sequence (optional)
 * @returns A unique loan ID
 */
function generateLoanID(loanName: string, lastID: string | null = null): string {
    // Check if loan type exists in our mapping
    if (!(loanName in Loans)) {
        throw new Error(`Unknown loan type: ${loanName}`);
    }

    const loanInitials = Loans[loanName as keyof typeof Loans];
    const year = new Date().getFullYear();
    const counter = lastID ? Number(lastID.split('-')[2]) + 1 : 1;
    return `${loanInitials}-${year}-${String(counter).padStart(7, '0')}`;
}

/**
 * Updates the counter data for applications and loan amounts
 * @param loanAmount The loan amount to add to the total
 */


export const POST: RequestHandler = async ({ request }) => {
    try {
        const data = await request.json();
        const { applicationData, userNumber, userEmail, bank } = data;


        // Input validation
        if (!applicationData || !userNumber) {
            return json({
                status: 400,
                message: 'Missing required data',
                details: 'Both applicationData and userNumber are required'
            });
        }

        const ApplicationId = applicationData.ApplicationId;
        const loanName = applicationData.LoanName;

        if (!ApplicationId) {
            return json({ status: 400, message: 'Application ID is missing.' });
        }

        if (!loanName || !(loanName in Loans)) {
            return json({
                status: 400,
                message: 'Invalid loan type.',
                validTypes: Object.keys(Loans)
            });
        }

        // Find user document
        const userDoc = await Applicant.findOne({ mobileNumber: userNumber });
        if (!userDoc) {
            return json({ status: 404, message: 'User not found.' });
        }

        // Generate unique loan ID
        const loanColls = loanIDs.collection(loanName);
        const loanData = await loanColls.findOne({ LoanName: loanName });

        let uniqueID: string;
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

        // Update applicant document
        const applicationExists = userDoc.Applications?.some((app) => app.ApplicationId === ApplicationId);

        if (applicationExists) {
            await Applicant.updateOne(
                { mobileNumber: userNumber, 'Applications.ApplicationId': ApplicationId },
                { $set: { 'Applications.$': { ...applicationData, LoanID: uniqueID } } }
            );
        } else {
            await Applicant.updateOne(
                { mobileNumber: userNumber },
                { $push: { Applications: { ...applicationData, LoanID: uniqueID } } }
            );
        }

        // Calculate loan amount for counter updates
        const loanAmount = applicationData.selectedBank?.SanctionAmount > 0
            ? applicationData.selectedBank?.SanctionAmount
            : applicationData.selectedBank?.LoanEligibility || 0;


        const emailResult = await sendUserConfirmation({
            emailId: userEmail,
            mobileNumber: applicationData.communicationDetails?.mobileNo || userNumber,
            applicationName: loanName || '',
            userName: `${applicationData.allApplicantDetails?.[0]?.title || ''} ${applicationData.allApplicantDetails?.[0]?.fullNameOfApplicant || ''}`,
            bankName: bank || '',
            loanAmount
        })

        const adminNotification = await sendAdminNotification({
            userName: `${applicationData.allApplicantDetails?.[0]?.title || ''} ${applicationData.allApplicantDetails?.[0]?.fullNameOfApplicant || ''}`,
            mobileNumber: applicationData.communicationDetails?.mobileNo || userNumber,
            emailId: userEmail,
            applicationName: loanName || '',
            bankName: bank || '',
        })


        // Return response
        return json({
            status: 201,
            message: 'Application submitted successfully',
            LoanID: uniqueID,
            emailStatus: emailResult.success ? 'sent' : 'failed',
            emailDetails: emailResult.success ? undefined : emailResult.error,
            adminNotificationStatus: adminNotification.success ? 'sent' : 'failed',
            adminNotificationDetails: adminNotification.success ? undefined : adminNotification.error
        });
    } catch (error) {
        console.error("Error in POST function:", error);
        return json({
            status: 500,
            message: 'Internal server error.',
            error: error instanceof Error ? error.message : String(error)
        });
    }
}
