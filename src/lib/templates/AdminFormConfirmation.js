export function getAdminNewApplicationTemplate({
  userName,
  mobileNumber,
  userEmail,
  applicationName,
  bankName,
  submissionDate = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
}) {
  return `
    <div style="max-width: 600px; margin: auto; background-color: #ffffff; padding: 24px; border-radius: 8px; font-family: Arial, sans-serif; color: #333333; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);">
      <!-- Header -->
      <div style="text-align: center; margin-bottom: 24px;">
        <img src="https://digitaldsa.com/logo/newLogo.png" alt="Digital DSA Logo" style="max-height: 60px;" />
      </div>

      <!-- Title -->
      <h2 style="font-size: 22px; margin-bottom: 16px; color: #d32f2f;">
        📝 New Application Submitted
      </h2>

      <!-- Submission Info -->
      <p style="font-size: 16px; line-height: 1.6; margin-bottom: 12px;">
        A new application has been submitted through the Digital DSA platform.
      </p>

      <table style="width: 100%; font-size: 15px; border-collapse: collapse; margin: 20px 0;">
        <tbody>
          <tr>
            <td style="padding: 8px; font-weight: bold;">👤 Name:</td>
            <td style="padding: 8px;">${userName}</td>
          </tr>
          <tr>
            <td style="padding: 8px; font-weight: bold;">📞 Mobile:</td>
            <td style="padding: 8px;"><a href="tel:${mobileNumber}" style="color: #1a73e8; text-decoration: none;">${mobileNumber}</a></td>
          </tr>
          <tr>
            <td style="padding: 8px; font-weight: bold;">✉️ Email:</td>
            <td style="padding: 8px;"><a href="mailto:${userEmail}" style="color: #1a73e8; text-decoration: none;">${userEmail}</a></td>
          </tr>
          <tr>
            <td style="padding: 8px; font-weight: bold;">📄 Application Type:</td>
            <td style="padding: 8px;">${applicationName}</td>
          </tr>
          <tr>
            <td style="padding: 8px; font-weight: bold;">🏦 Bank Selected:</td>
            <td style="padding: 8px;">${bankName}</td>
          </tr>
          <tr>
            <td style="padding: 8px; font-weight: bold;">🕒 Submitted On:</td>
            <td style="padding: 8px;">${submissionDate}</td>
          </tr>
        </tbody>
      </table>

      <!-- Footer -->
      <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 32px 0;" />
      <div style="text-align: center; font-size: 14px; color: #777777;">
        <p>Digital DSA Admin Notification</p>
        <p><a href="https://www.digitaldsa.com" target="_blank" style="color: #1a73e8;">www.digitaldsa.com</a></p>
      </div>
    </div>
  `;
}
