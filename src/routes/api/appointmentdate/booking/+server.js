import { AllAppointmentSchedule, Applicant } from "$lib/database/mongo";
import { Resend } from "resend";
import { json } from "@sveltejs/kit";
import { VITE_SMTP_USER, RESEND_API_KEY } from "$env/static/private";
import { getUserAppointmentTemplate } from "$lib/templates/UserAppointmentTemplate.js";

const resend = new Resend(RESEND_API_KEY);

export async function POST({ request, url }) {
  try {
    const {
      name,
      emailId,
      dateSelected,
      time,
      mobileNo,
      typeOfAppointment,
      loginEmail,
      loginMobileNo,
      purposeOfAppointment,
    } = await request.json();

    if (
      !name ||
      !emailId ||
      !dateSelected ||
      !time ||
      !mobileNo ||
      !typeOfAppointment ||
      !loginEmail ||
      !loginMobileNo ||
      !purposeOfAppointment
    ) {
      return json(
        { success: false, message: "Missing required fields" },
        { status: 400 }
      );
    }

    delete purposeOfAppointment.selectedDate;
    delete purposeOfAppointment.selectedTime;
    delete purposeOfAppointment.typeOfAppointment;
    delete purposeOfAppointment.userEmail;
    delete purposeOfAppointment.userName;
    delete purposeOfAppointment.userPhone;

    // Check if the timeslot is already booked
    const existingAppointment = await AllAppointmentSchedule.findOne({
      dateSelected: dateSelected,
      "AppointmentData.time": time,
      "AppointmentData.mobileNo": mobileNo,
    });

    if (existingAppointment) {
      return json(
        { success: false, message: "This time slot is already booked!" },
        { status: 400 }
      );
    }

    // Construct the email link
    const link = `https://digitaldsa.com/appointment`;

    if (!existingAppointment) {
      await sendUserAppointmentNotification({
        name,
        emailId,
        link,
        dateSelected,
        time,
        typeOfAppointment,
      });
    }

    // ✅ Update or Insert into **Applicant Collection** (User's History)
    const applicantUpdate = await Applicant.updateOne(
      { mobileNumber: loginMobileNo },
      {
        // Create the document if it doesn't exist
        $push: {
          AppointmentData: {
            name,
            emailId,
            dateSelected,
            time,
            mobileNo,
            typeOfAppointment,
            loginEmail,
            loginMobileNo,
            purposeOfAppointment,
          },
        },
      }
    );

    // ✅ Update or Insert into **AllAppointmentSchedule Collection**
    const scheduleUpdate = await AllAppointmentSchedule.updateOne(
      { dateSelected },
      {
        $setOnInsert: { dateSelected }, // Create the document if it doesn't exist
        $push: {
          AppointmentData: {
            name,
            emailId,
            dateSelected,
            time,
            mobileNo,
            typeOfAppointment,
            loginEmail,
            loginMobileNo,
            purposeOfAppointment,
          },
        },
      },
      { upsert: true }
    );

    return json({
      success: true,
      message: "Appointment successfully booked and updated!",
      applicantUpdate,
      scheduleUpdate,
    });
  } catch (error) {
    console.error("Error in appointment scheduling:", error);
    return json(
      {
        success: false,
        message: "Failed to book appointment!",
        error: error.message,
      },
      { status: 500 }
    );
  }
}

async function sendUserAppointmentNotification({
  name,
  emailId,
  link,
  dateSelected,
  time,
  typeOfAppointment,
}) {
  const subject = `Hey ${name}, Appointment Schedule`;
  const html = getUserAppointmentTemplate({
    name,
    date: dateSelected,
    time,
    typeOfAppointment,
    link,
  });

  try {
    const message = await resend.emails.send({
      from: `"Digital DSA" <${VITE_SMTP_USER}>`,
      to: emailId,
      subject,
      html,
    });

    if (message.error) {
      throw new Error(message.error.message);
    }
    return {
      success: true,
      message: "Appointment notification sent successfully",
    };
  } catch (error) {
    console.error(
      "Failed to send appointment notification:",
      error.message || error
    );
    return {
      success: false,
      message: "Failed to send appointment notification",
    };
  }
}
