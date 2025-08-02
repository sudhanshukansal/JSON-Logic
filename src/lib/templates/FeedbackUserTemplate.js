export function getThankYouEmailTemplate({
  userName,
  feedbackMsg,
  ddsaOptions,
  ddsaAgainstReview,
  ddsaOtherReview,
  ddsaRatingDetails
}) {
  const formatReviewData = (title, options, againstReview, otherReview, ratingDetails) => {
    const formatRatingDetails = (details) => {
      if (typeof details === 'object' && details !== null) {
        const entries = Object.entries(details);
        const firstStars = entries[0] ? '★'.repeat(entries[0][1]) + '☆'.repeat(5 - entries[0][1]) : 'N/A';
        const secondValue = entries[1] ? entries[1][1] : 'N/A';
        return `${firstStars} (${secondValue})`;
      }
      return details || 'N/A';
    };

    return `
      <tr><th colspan="2" style="background-color: #f4f4f4; padding: 10px; text-align: left;">📝 ${title}</th></tr>
      <tr><td style="padding: 8px; border: 1px solid #ddd;">✅ Selected Options</td><td style="padding: 8px; border: 1px solid #ddd;">${options?.join(', ') || 'N/A'}</td></tr>
      <tr><td style="padding: 8px; border: 1px solid #ddd;">⚠️ Against Review</td><td style="padding: 8px; border: 1px solid #ddd;">${againstReview || 'N/A'}</td></tr>
      <tr><td style="padding: 8px; border: 1px solid #ddd;">🗨️ Other Comments</td><td style="padding: 8px; border: 1px solid #ddd;">${otherReview || 'N/A'}</td></tr>
      <tr><td style="padding: 8px; border: 1px solid #ddd;">🌟 Rating</td><td style="padding: 8px; border: 1px solid #ddd;">${formatRatingDetails(ratingDetails)}</td></tr>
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
        ${formatReviewData('DDSA Review Summary', ddsaOptions, ddsaAgainstReview, ddsaOtherReview, ddsaRatingDetails)}
      </tbody>
    </table>`;

  return `
    <div style="max-width: 600px; margin: auto; background-color: #ffffff; padding: 24px; border-radius: 10px; font-family: Arial, sans-serif; color: #333333; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);">
      
      <!-- Header with Logo -->
      <div style="text-align: center; margin-bottom: 24px;">
        <img src="https://digitaldsa.com/logo/newLogo.png" alt="Digital DSA Logo" style="max-height: 60px;" />
      </div>

      <!-- Greeting -->
      <h2 style="font-size: 24px; text-align: center; color: #1a73e8;">Hi ${userName}, thank you for your valuable feedback! 😊</h2>
      
      <!-- Feedback Message -->
      <p style="font-size: 16px; line-height: 1.6; margin-top: 20px;">
        We truly appreciate you taking the time to share your experience with <strong>Digital DSA</strong>. Your insights help us improve and serve you better. Here's a quick summary of what you shared:
      </p>

      <!-- Feedback Quote -->
      <blockquote style="border-left: 4px solid #1a73e8; margin: 16px 0; padding: 12px 16px; background-color: #f0f8ff; font-style: italic;">
        "${feedbackMsg}"
      </blockquote>

      <!-- Review Table -->
      ${reviewsTable}

      <!-- Closing -->
      <p style="font-size: 16px; margin-top: 24px;">
        Our team will take your feedback seriously. If you have any further suggestions or questions, don’t hesitate to reach out at 
        <a href="mailto:support@digitaldsa.com" style="color: #1a73e8; text-decoration: none;">support@digitaldsa.com</a>.
      </p>

      <p style="font-size: 16px; font-weight: 500; margin-top: 20px;">
        Thanks again for being a valued part of the Digital DSA family! 💙
      </p>

      <!-- Footer -->
      <hr style="margin: 32px 0; border: none; border-top: 1px solid #e0e0e0;" />
      <div style="text-align: center; font-size: 13px; color: #777777;">
        <p>Digital DSA • <a href="https://www.digitaldsa.com" target="_blank" style="color: #1a73e8;">www.digitaldsa.com</a></p>
        <p>📧 <a href="mailto:support@digitaldsa.com" style="color: #1a73e8;">support@digitaldsa.com</a></p>
        <p style="margin-top: 10px;">© ${new Date().getFullYear()} Digital DSA. All rights reserved.</p>
        <p style="margin-top: 6px; font-size: 12px;">This is an automated email. Please do not reply directly.</p>
      </div>
    </div>
  `;
}
