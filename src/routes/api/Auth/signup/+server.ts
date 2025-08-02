import { json } from '@sveltejs/kit';
import { Applicant } from '$lib/database/mongo.js';
import { RESEND_API_KEY, VITE_SMTP_USER } from "$env/static/private";
import { Resend } from "resend";

const resend = new Resend(RESEND_API_KEY);

async function sendAdminSignupNotification({ emailId, userName, mobileNumber, occupation, }) {
    try {

        const adminMail = await resend.emails.send({
            from: `Digital DSA <${VITE_SMTP_USER}>`,
            to: ["prashant.bajpai@live.com", "nishant.bajpai@gmail.com"],
            subject: `New User Signup: ${userName}`,
            text: `A new user has signed up on Digital DSA! Here are the details:\n\nName: ${userName}\nEmail: ${emailId}\nMobile: ${mobileNumber}\nOccupation: ${occupation}`,
            html: `
                <div style="max-width: 600px; margin: auto; font-family: Arial, sans-serif; line-height: 1.6;">
                    <h2 style="color: #333;">📢 New User Signup Notification</h2>
                    <p style="color: #555;">A new user has joined Digital DSA. Here are the details:</p>
                    <ul style="color: #555; list-style-type: none; padding: 0;">
                        <li><strong>Name:</strong> ${userName}</li>
                        <li><strong>Email:</strong> ${emailId}</li>
                        <li><strong>Mobile:</strong> ${mobileNumber}</li>
                        <li><strong>Occupation:</strong> ${occupation}</li>
                    </ul>
                    <p style="color: #555;">Please follow up if any action is needed.</p>
                </div>
            `,
        });
        if (adminMail.error) {
            throw new Error(adminMail.error.message);
        }


        return { success: true, message: 'Admin notified about new signup' };
    } catch (error) {
        console.error('Error notifying admin about signup:', error);
        return { success: false, message: 'Failed to notify admin' };
    }
}

async function sendUserSignupNotification({ emailId, userName, mobileNumber, occupation, }) {
    try {


        const userMail = await resend.emails.send({
            from: `Digital DSA <${VITE_SMTP_USER}>`,
            to: `Digital DSA <${emailId}>`,
            subject: `🎉 Welcome to Digital DSA – Let’s Begin Your Journey!`,
            text: `Hello ${userName},\n\nThank you for signing up at Digital DSA! We're excited to have you on board. Here are your details:\n\nName: ${userName}\nEmail: ${emailId}\nMobile: ${mobileNumber}\nOccupation: ${occupation}`,
            html: `<table style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
    <tr>
      <td>
        <h3 style="text-align: center; color: #2c3e50;">🎉 Welcome to Digital DSA! 🎉</h3>
        <p>Dear <strong>${userName}</strong>,</p>
        
        <p>
          I’m thrilled to have you join us on this exciting journey 🚀. As the Founder of Digital DSA, 
          I want to personally thank you for choosing us as your trusted partner for financial growth and innovation.
        </p>
        <p>
          At <strong>Digital DSA</strong>, our mission is simple: to empower you with cutting-edge tools 🛠️, 
          seamless processes ⚡, and opportunities to achieve your goals 📈. Whether you're here to streamline your workflow, 
          unlock new opportunities, or expand your reach, we’re here to ensure your success every step of the way.
        </p>
        <h3>Here’s what you can look forward to:</h3>
        <ul>
          <li>✅ <strong>Seamless Support:</strong> A dedicated team to guide you whenever you need help.</li>
          <li>💡 <strong>Tech-Driven Solutions:</strong> Simplified processes and faster results for your success.</li>
          <li>📊 <strong>Growth-Focused Approach:</strong> Strategies and tools designed to help you scale.</li>
        </ul>
        <p>
          If you have any questions or need assistance, don’t hesitate to reach out! Your feedback is invaluable to us 💬.
        </p>
        <p>
          Once again, welcome aboard! Let’s create something amazing together 💪.
        </p>
        <p>Warm regards,</p>
        <p><strong>Nishant Bajpai</strong><br>
          Founder <br>
          Digital DSA<br>
       📧 <a href="mailto:support@digitaldsa.com" style="color: #2c3e50; text-decoration: none;">support@digitaldsa.com</a>
        </p>
      </td>
    </tr>
  </table>`

        });

        if (userMail.error) {
            throw new Error(userMail.error.message);
        }


        return { success: true, message: 'Welcome email sent to the user' };
    } catch (error) {
        console.error('Error notifying user about signup:', error);
        return { success: false, message: 'Failed to send welcome email' };
    }
}


export async function POST({ request, cookies }) {
    try {
        // Extract user data from the incoming request body 
        const { userName, userGender, userEmail, userMobile, userOccupation } = await request.json();

        const result = await Applicant.insertOne({
            name: userName,
            email: userEmail,
            gender: userGender,
            mobileNumber: Number(userMobile),
            occupation: userOccupation,
            createdAt: new Date()
        });


        // If insertion was successful, set a session cookie and return a success response
        if (result.acknowledged) {
            await sendAdminSignupNotification({
                emailId: userEmail,
                userName: userName,
                mobileNumber: userMobile,
                occupation: userOccupation,
            });
            await sendUserSignupNotification({
                emailId: userEmail,
                userName: userName,
                mobileNumber: userMobile,
                occupation: userOccupation,
            });
            cookies.set(
                'session',
                JSON.stringify({
                    id: result.insertedId,
                    name: userName,
                    mobileNumber: userMobile,
                    email: userEmail,
                    gender: userGender,
                    occupation: userOccupation,
                }),
                {
                    httpOnly: true,
                    path: '/',
                    maxAge: 60 * 60 * 24, // 1 day
                    secure: process.env.NODE_ENV === 'development' // Enable 'secure' flag in production
                }
            );

            return json({
                success: true,
                message: 'Registration successful!',
                user: {
                    id: result.insertedId,
                    name: userName,
                    mobileNumber: userMobile,
                    email: userEmail,
                    gender: userGender,
                    occupation: userOccupation,
                },
            });
        }

        // If insertion failed, return a generic error response
        return json({ error: 'Failed to register user. Please try again.' }, { status: 500 });

    } catch (error) {
        console.error('Error during registration:', error);
        return json({ error: 'Something went wrong.' }, { status: 500 });
    }
}

