import { AllAppointmentSchedule, Applicant } from "$lib/database/mongo";
import { json } from "@sveltejs/kit";
import { RESEND_API_KEY, VITE_SMTP_USER } from "$env/static/private";
import { Resend } from "resend";

const resend = new Resend(RESEND_API_KEY);

export async function DELETE({ request }) {
  try {
    const { emailId, mobileNo } = await request.json();
    // Validate required fields
    if (!emailId || !mobileNo) {
      return json(
        { success: false, message: "Missing required fields" },
        { status: 400 }
      );
    }

    // Remove the appointment entry from `AllAppointmentSchedule`
    const scheduleUpdateResult = await AllAppointmentSchedule.updateMany(
      { "AppointmentData.mobileNo": mobileNo },
      { $pull: { AppointmentData: { mobileNo } } }
    );

    // Remove the appointment entry from `Applicant`
    const applicantUpdateResult = await Applicant.updateOne(
      { mobileNumber: mobileNo },
      { $set: { AppointmentData: [] } } // Clear all appointments
    );

    const response = await resend.emails.send({
      from: `Digital DSA <${VITE_SMTP_USER}>`,
      to: `Digital DSA <${emailId}>`,
      subject: `Appointment Cancelled`,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #333;">
          <h2>Appointment Cancelled</h2>
          <p>Your appointment has been successfully cancelled.</p>
        </div>
      `,
    });

    if (response.error) {
      throw new Error(response.error.message);
    }

    return json({
      success: true,
      message: "Appointment successfully cancelled!",
    });
  } catch (error) {
    console.error("Error in cancelling appointment:", error);
    return json(
      {
        success: false,
        message: "Failed to cancel appointment!",
        error: error.message,
      },
      { status: 500 }
    );
  }
}
