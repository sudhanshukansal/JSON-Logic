import { AllAppointmentSchedule, Applicant } from "$lib/database/mongo";
import { RESEND_API_KEY, VITE_SMTP_USER } from "$env/static/private";
import { Resend } from "resend";
import { json } from "@sveltejs/kit";

const resend = new Resend(RESEND_API_KEY);
export async function PATCH({ request }) {
  try {
    // ✅ Extract required fields from request
    const {
      mobileNo,
      dateSelected,
      time,
      newDate,
      newTime,
      newTypeAppointment,
    } = await request.json();

    // ✅ Validate required fields
    if (
      !mobileNo ||
      !dateSelected ||
      !time ||
      !newDate ||
      !newTime ||
      !newTypeAppointment
    ) {
      return json(
        { success: false, message: "Missing required fields" },
        { status: 400 }
      );
    }

    // ✅ Update appointment in `AllAppointmentSchedule`
    const updateSchedule = await AllAppointmentSchedule.updateOne(
      {
        dateSelected,
        "AppointmentData.time": time,
        "AppointmentData.mobileNo": mobileNo,
      },
      {
        $set: {
          "AppointmentData.$.dateSelected": newDate,
          "AppointmentData.$.time": newTime,
          "AppointmentData.$.typeofAppointment": newTypeAppointment,
        },
      }
    );

    // ✅ Update appointment in `Applicant`
    const updateApplicant = await Applicant.updateOne(
      {
        "AppointmentData.mobileNo": mobileNo,
        "AppointmentData.time": time,
        "AppointmentData.dateSelected": dateSelected,
      },
      {
        $set: {
          "AppointmentData.$.dateSelected": newDate,
          "AppointmentData.$.time": newTime,
          "AppointmentData.$.typeofAppointment": newTypeAppointment,
        },
      }
    );

    // ✅ Check if update was successful
    if (
      updateSchedule.modifiedCount === 0 ||
      updateApplicant.modifiedCount === 0
    ) {
      return json(
        {
          success: false,
          message: "No matching appointment found or update failed",
        },
        { status: 400 }
      );
    }

    // ✅ Fetch user email from the `Applicant` collection
    const applicantData = await Applicant.findOne({
      "AppointmentData.mobileNo": mobileNo,
    });
    const emailId = applicantData?.emailId || null;

    // ✅ Send confirmation email if email exists
    if (emailId) {
      const response = await resend.emails.send({
        from: `Digital DSA <${VITE_SMTP_USER}>`,
        to: `Digital DSA <${emailId}>`,
        subject: `Appointment Rescheduled`,
        html: `
                    <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #333;">
                        <h2>Appointment Rescheduled</h2>
                        <p>Your appointment has been successfully rescheduled.</p>
                        <p><strong>New Date:</strong> ${newDate}</p>
                        <p><strong>New Time:</strong> ${newTime}</p>
                    </div>
                `,
      });

      if (response.error) {
        throw new Error(response.error.message);
      }
    }

    return json({
      success: true,
      message: "Appointment successfully rescheduled!",
    });
  } catch (error) {
    console.error("❌ Error in rescheduling appointment:", error);
    return json(
      {
        success: false,
        message: "Failed to reschedule appointment!",
        error: error.message,
      },
      { status: 500 }
    );
  }
}
