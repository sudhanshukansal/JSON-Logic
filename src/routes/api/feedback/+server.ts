import { VITE_RECAPTCHA_SECRET_KEY, RESEND_API_KEY, VITE_SMTP_USER } from '$env/static/private';
import { Resend } from 'resend';
import { Feedback } from '$lib/database/mongo.js';
import { imagekit } from '$lib/imagekit/imagekit.js';
import { getAdminFeedbackTemplate } from '$lib/templates/FeedbackAdminTemplate.js';
import { getThankYouEmailTemplate } from '$lib/templates/FeedbackUserTemplate.js';
import { json } from '@sveltejs/kit';

let mediaImageUrl;
const resend = new Resend(RESEND_API_KEY);

async function verifyRecaptcha(token) {
  const secretKey = VITE_RECAPTCHA_SECRET_KEY;
  const verificationUrl = 'https://www.google.com/recaptcha/api/siteverify';

  const response = await fetch(verificationUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      secret: secretKey,
      response: token
    })
  });

  const result = await response.json();
  // //console.log('reCAPTCHA verification result:', result);
  return result.success;
}

const uploadImage = async (base64Image) => {
  if (!base64Image) return "";
  try {
    const response = await imagekit.upload({
      file: base64Image,
      fileName: `user_${Date.now()}`,
    });
    return String(response.url);
  } catch (error) {
    console.error('Image upload error:', error);
    return "";
  }
};

export async function POST({ request }) {
  try {
    const data = await request.json();
    const {
      userName,
      userEmail,
      uploadedImage,
      feedbackMsg,
      ddsaOptions,
      ddsaAgainstReview,
      ddsaOtherReview,
      ddsaRatingDetails,
      ddsaRatingDetailsId,
      'g-recaptcha-response': recaptchaToken
    } = data;

    if (!recaptchaToken) {
      return json({ error: 'reCAPTCHA token is missing' }, { status: 400 });
    }

    const isRecaptchaValid = await verifyRecaptcha(recaptchaToken);
    if (!isRecaptchaValid) {
      return json({ error: 'reCAPTCHA verification failed' }, { status: 400 });
    }

    if (uploadedImage) {
      mediaImageUrl = await uploadImage(uploadedImage);
      // //console.log(mediaImageUrl, "mediaUrl")
    } else {
      // mediaImageUrl = "https://ik.imagekit.io/u5yckwxnk/user_1733495523145_R_lluNW3v";
      mediaImageUrl = null;
    }

    if (!mediaImageUrl) {
      return json({ error: 'Image upload failed. Please try again.' }, { status: 500 });
    }

    const result = await Feedback.insertOne({
      name: userName,
      email: userEmail,
      message: feedbackMsg,
      mediaImageUrl,
      ddsaOptions,
      // concentFormation,
      ddsaAgainstReview,
      ddsaOtherReview,
      ddsaRatingDetails,
      createdAt: new Date()
    });

    if (!result.acknowledged) {
      return json({ error: 'Failed to submit feedback. Please try again.' }, { status: 500 });
    }

    if (userEmail) {
      await sendAdminFeedbackNotification({
        userName,
        userEmail,
        feedbackMsg,
        mediaImageUrl,
        ddsaOptions,
        ddsaAgainstReview,
        ddsaOtherReview,
        ddsaRatingDetails,
        ddsaRatingDetailsId
      });
      await sendThankYouEmail({
        userName,
        userEmail,
        feedbackMsg,
        ddsaOptions,
        ddsaAgainstReview,
        ddsaOtherReview,
        ddsaRatingDetails
      });
    }

    return json({
      success: true,
      message: 'Feedback submitted successfully',
      feedbackData: {
        userName,
        userEmail,
        feedbackMsg,
        mediaImageUrl,
        ddsaOptions,
        ddsaAgainstReview,
        ddsaOtherReview,
        ddsaRatingDetails
      }
    }, { status: 200 });
  } catch (error) {
    console.error('Error:', error);
    return json({ error: 'Internal server error' }, { status: 500 });
  }
}

async function sendThankYouEmail({
  userName,
  userEmail,
  feedbackMsg,
  ddsaOptions,
  ddsaAgainstReview,
  ddsaOtherReview,
  ddsaRatingDetails
}) {
  const subject = `Thank You for Your Feedback, ${userName}!`;

  const html = getThankYouEmailTemplate({
    userName,
    feedbackMsg,
    ddsaOptions,
    ddsaAgainstReview,
    ddsaOtherReview,
    ddsaRatingDetails
  });

  try {
    const response = await resend.emails.send({
      from: `Digital DSA <${VITE_SMTP_USER}>`,
      to: [userEmail],
      subject,
      html
    });

    if (response.error) {
      throw new Error(response.error.message);
    }

    return {
      success: true,
      message: 'Thank You email sent successfully',
      id: response.id
    };
  } catch (error) {
    console.error('Failed to send Thank You email:', error.message || error);
    return {
      success: false,
      message: 'Failed to send Thank You email',
      error: error.message || error
    };
  }
}

async function sendAdminFeedbackNotification({
  userName,
  userEmail,
  feedbackMsg,
  mediaImageUrl,
  ddsaOptions,
  ddsaAgainstReview,
  ddsaOtherReview,
  ddsaRatingDetails,
  ddsaRatingDetailsId
}) {
  const subject = `User Feedback Received: ${userName}!`;

  const html = getAdminFeedbackTemplate({
    userName,
    userEmail,
    feedbackMsg,
    mediaImageUrl,
    ddsaOptions,
    ddsaAgainstReview,
    ddsaOtherReview,
    ddsaRatingDetails,
    ddsaRatingDetailsId
  });

  try {
    const data = await resend.emails.send({
      from: `Digital DSA <${VITE_SMTP_USER}>`,
      to: `Digital DSA <${VITE_SMTP_USER}>`,
      subject,
      html
    });

    if (!data || data.error) {
      console.error('Resend API Error:', data?.error?.message || 'No response data');
      return { success: false, message: 'Failed to send admin notification' };
    }

    return {
      success: true,
      message: 'Admin notification sent successfully',
      data
    };

  } catch (error) {
    console.error('Email send failed:', error.message || error);
    return {
      success: false,
      message: 'Unexpected error while sending email'
    };
  }
}