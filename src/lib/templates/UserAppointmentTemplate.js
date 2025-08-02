export function getUserAppointmentTemplate({
  name,
  date,
  time,
  typeOfAppointment,
  link
}) {
  return `
    <div style="max-width: 600px; margin: auto; padding: 30px; background-color: #ffffff; border-radius: 10px; border: 1px solid #e6e6e6; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #333;">
      
      <!-- Logo -->
      <div style="text-align: center; margin-bottom: 25px;">
        <img src="https://digitaldsa.com/logo/newLogo.png" alt="DigitalDSA Logo" style="height: 60px;" />
      </div>

      <!-- Greeting -->
      <h2 style="text-align: center; color: #2c3e50; font-size: 22px; margin-bottom: 10px;">
        Hi ${name}, your appointment is confirmed! 🎉
      </h2>

      <p style="text-align: center; font-size: 16px; color: #555;">
        We're excited to help you with your <strong>${typeOfAppointment}</strong> appointment.
      </p>

      <!-- Appointment Details -->
      <div style="margin-top: 30px;">
        <h3 style="color: #2c3e50; font-size: 18px; margin-bottom: 10px;">📅 Appointment Details</h3>
        <table style="width: 100%; font-size: 15px; border-collapse: collapse;">
          <tr>
            <td style="padding: 10px; font-weight: bold; width: 30%;">Date:</td>
            <td style="padding: 10px; background-color: #f9f9f9; border-radius: 5px;">${date}</td>
          </tr>
          <tr>
            <td style="padding: 10px; font-weight: bold;">Time:</td>
            <td style="padding: 10px; background-color: #f9f9f9; border-radius: 5px;">${time}</td>
          </tr>
          <tr>
            <td style="padding: 10px; font-weight: bold;">Type:</td>
            <td style="padding: 10px; background-color: #f9f9f9; border-radius: 5px;">${typeOfAppointment}</td>
          </tr>
        </table>
      </div>

      <!-- Manage Appointment CTA -->
      <p style="margin-top: 30px; font-size: 15px;">
        If you need to reschedule or cancel, you can manage your appointment below:
      </p>

      <div style="text-align: center; margin: 20px 0;">
        <a href="${link}" style="background-color: #0077cc; color: #fff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-size: 16px;">
          Manage Appointment
        </a>
      </div>

      <hr style="border: none; border-top: 1px solid #eee; margin: 40px 0;" />

      <!-- Footer -->
      <footer style="font-size: 13px; text-align: center; color: #888;">
        You’re receiving this email because you booked an appointment on <strong>DigitalDSA</strong>.<br/>
        <a href="https://digitaldsa.com" style="color: #0077cc; text-decoration: none;">www.digitaldsa.com</a>
      </footer>
    </div>
  `;
}
