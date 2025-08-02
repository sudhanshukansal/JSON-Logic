import { VITE_RECAPTCHA_SECRET_KEY, RESEND_API_KEY, VITE_SMTP_USER } from '$env/static/private';
import { ContactInfo } from '$lib/database/mongo.js';
import { getAdminContactTemplate } from '$lib/templates/AdminContactTemplate';
import { json } from '@sveltejs/kit';
import { Resend } from "resend";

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

  return result.success;
}

export async function POST({ request }) {
  try {
    const data = await request.json();
    const {
      userSubject,
      userName,
      userMobile,
      feedbackMsg,
      'g-recaptcha-response': recaptchaToken
    } = data;

    if (!recaptchaToken) {
      return json({ error: 'reCAPTCHA token is missing' }, { status: 400 });
    }

    const isRecaptchaValid = await verifyRecaptcha(recaptchaToken);
    if (!isRecaptchaValid) {
      return json({ error: 'reCAPTCHA verification failed' }, { status: 400 });
    }

    const result = await ContactInfo.insertOne({
      userSubject: userSubject,
      name: userName,
      mobile: Number(userMobile),
      message: feedbackMsg,
      createdAt: new Date()
    });

    if (!result.acknowledged) {
      return json({ error: 'Failed to submit feedback. Please try again.' }, { status: 500 });
    }

    if (userMobile) {
      await sendAdminFeedbackNotification({
        userSubject,
        userName,
        userMobile,
        feedbackMsg,
      });

    }

    return json({
      success: true,
      message: 'Feedback submitted successfully',
      feedbackData: {
        userSubject,
        userName,
        userMobile,
        feedbackMsg,
      }
    }, { status: 200 });
  } catch (error) {
    console.error('Error:', error);
    return json({ error: 'Internal server error' }, { status: 500 });
  }
}

async function sendAdminFeedbackNotification({ userSubject, userName, userMobile, feedbackMsg }) {
  const subject = `New contact form received!`;
  const html = await getAdminContactTemplate({ userSubject, userName, userMobile, feedbackMsg });

  try {
    const message = await resend.emails.send({
      from: `Digital DSA <${VITE_SMTP_USER}>`,
      to: `Digital DSA <${VITE_SMTP_USER}>`,
      subject,
      html
    });

    if (message.error) {
      throw new Error(message.error.message);
    }

    return { success: true, message: 'Admin notification sent successfully' };
  } catch (error) {
    console.error('Failed to send admin notification:', error.message || error);
    return { success: false, message: 'Failed to send admin notification' };
  }
}