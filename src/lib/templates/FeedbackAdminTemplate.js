export function getAdminFeedbackTemplate({
  userName,
  userEmail,
  feedbackMsg,
  mediaImageUrl,
  ddsaOptions,
  ddsaAgainstReview,
  ddsaOtherReview,
  ddsaRatingDetails,
  ddsaRatingDetailsId,
}) {
  const formatReviewData = (
    title,
    options,
    againstReview,
    otherReview,
    ratingDetails
  ) => {
    const formatRatingDetails = (details) => {
      if (typeof details === "object" && details !== null) {
        const entries = Object.entries(details);
        const firstStars = entries[0]
          ? "★".repeat(entries[0][1]) + "☆".repeat(5 - entries[0][1])
          : "N/A";
        const secondValue = entries[1] ? entries[1][1] : "N/A";
        return `${firstStars} (${secondValue})`;
      }
      return details || "N/A";
    };

    return `
      <tr><th colspan="2" style="background-color: #f4f4f4; padding: 10px;">📋 ${title}</th></tr>
      <tr><td style="padding: 8px; border: 1px solid #ddd;">Selected Options</td><td style="padding: 8px; border: 1px solid #ddd;">${options?.join(", ") || "N/A"}</td></tr>
      <tr><td style="padding: 8px; border: 1px solid #ddd;">Against Review</td><td style="padding: 8px; border: 1px solid #ddd;">${againstReview || "N/A"}</td></tr>
      <tr><td style="padding: 8px; border: 1px solid #ddd;">Other Review</td><td style="padding: 8px; border: 1px solid #ddd;">${otherReview || "N/A"}</td></tr>
      <tr><td style="padding: 8px; border: 1px solid #ddd;">Rating</td><td style="padding: 8px; border: 1px solid #ddd;">${formatRatingDetails(ratingDetails)}</td></tr>
    `;
  };

  const reviewsTable = `
    <table style="width: 100%; border-collapse: collapse; font-family: Arial, sans-serif; margin-top: 16px;">
      <thead>
        <tr style="background-color: #ddd;">
          <th style="border: 1px solid #ddd; padding: 8px;">Feature</th>
          <th style="border: 1px solid #ddd; padding: 8px;">Details</th>
        </tr>
      </thead>
      <tbody>
        ${formatReviewData("DDSA Review Summary", ddsaOptions, ddsaAgainstReview, ddsaOtherReview, ddsaRatingDetails)}
      </tbody>
    </table>`;

  return `
    <div style="max-width: 600px; margin: auto; background-color: #ffffff; padding: 24px; border-radius: 10px; font-family: Arial, sans-serif; color: #333333; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);">
      
      <!-- Header with Logo -->
      <div style="text-align: center; margin-bottom: 24px;">
        <img src="https://digitaldsa.com/logo/newLogo.png" alt="Digital DSA Logo" style="max-height: 60px;" />
      </div>

      <!-- Title -->
      <h2 style="font-size: 20px; color: #d32f2f;">📢 New User Feedback Received</h2>
      <p style="font-size: 16px;">You’ve received new feedback from a Digital DSA user. Below are the submission details:</p>

      <!-- User Info -->
      <table style="width: 100%; font-size: 15px; margin: 16px 0;">
        <tr><td><strong>Name:</strong></td><td>${userName}</td></tr>
        <tr><td><strong>Email:</strong></td><td>${userEmail}</td></tr>
        <tr><td><strong>Feedback:</strong></td><td>${feedbackMsg}</td></tr>
      </table>

      <!-- Feedback Quote -->
      ${
        ddsaRatingDetailsId > 3
          ? `<blockquote style="border-left: 4px solid #1a73e8; margin: 16px 0; padding: 12px 10px; background-color: #ffcc00; font-style: italic; color: black; font-family: Arial, sans-serif;">
        <span style="color: #000000;">"This feedback may be suitable for testimonials, given the rating falls between 4 and 5, and the user has provided a profile image."</span>
      </blockquote>`
          : ""
      }


      ${mediaImageUrl ? `<div style="margin: 20px 0; background-color: white; padding: 12px; border-radius: 8px;"><img src="${mediaImageUrl}" alt="User Media" style="height: 50%; object-fit: cover;  border-radius: 8px;" /></div>` : ""}

      <!-- Review Table -->
      ${reviewsTable}

      <!-- Closing -->
      <p style="margin-top: 24px;">Please review this feedback and follow up if necessary.</p>

      <!-- Footer -->
      <hr style="margin: 32px 0; border: none; border-top: 1px solid #e0e0e0;" />
      <div style="text-align: center; font-size: 13px; color: #777777;">
        <p>Digital DSA Admin Notification</p>
        <p>📧 <a href="mailto:support@digitaldsa.com" style="color: #1a73e8;">support@digitaldsa.com</a></p>
        <p>© ${new Date().getFullYear()} Digital DSA</p>
      </div>
    </div>
  `;
}
