import { json } from '@sveltejs/kit';
import { VITE_SMTP_USER, RESEND_API_KEY } from '$env/static/private';
import { Resend } from "resend";

const resend = new Resend(RESEND_API_KEY);

async function send404Notification(url) {
    try {

        const adminMail = await resend.emails.send({
            from: `Digital DSA <${VITE_SMTP_USER}>`,
            to: "rishabhrishie@gmail.com",
            subject: `🚨 404 Error Detected: ${url}`,
            text: `A 404 error was encountered on the following URL:${url} Please check and resolve the issue.`,
            html: `
                <div style="max-width: 600px; margin: auto; font-family: Arial, sans-serif; line-height: 1.6;">
                    <h2 style="color: #d9534f;">🚨 404 Error Detected</h2>
                    <p>A 404 error occurred on the following page:</p>
                    <p><strong>Page URL:</strong> <a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a></p>
                    <p style="color: #555;">Please review and update this link as needed.</p>
                </div>
            `,
        });

        if (adminMail.error) {
            throw new Error(adminMail.error.message);
        }


        return { success: true, message: "Admin notified about 404 error" };
    } catch (error) {
        console.error("Error sending 404 notification:", error);
        return { success: false, message: "Failed to notify admin" };
    }
}

export async function POST({ request }) {
    const { url } = await request.json();

    if (!url) {
        return json({ success: false, message: "URL is required" }, { status: 400 });
    }

    const response = await send404Notification(url);
    return json(response);
}
