import { AllAppointmentSchedule } from "$lib/database/mongo";
import { json } from "@sveltejs/kit";

export async function GET({ url }) {
  const email = url.searchParams.get("email");
  const phone = url.searchParams.get("phone");

  if (!email || !phone) {
    return json({ success: false, message: "Missing required parameters" }, { status: 400 });
  }

  const existingAppointment = await AllAppointmentSchedule.findOne({
    "AppointmentData.emailId": email,
    "AppointmentData.mobileNo": phone,
  });

  if (existingAppointment) {
    const appointmentDetails = existingAppointment.AppointmentData.find(
      (data) => data.emailId === email && data.mobileNo === phone
    );

    return json({
      success: true,
      hasAppointment: true,
      appointmentDetails,
    });
  }

  return json({ success: true, hasAppointment: false });
}
