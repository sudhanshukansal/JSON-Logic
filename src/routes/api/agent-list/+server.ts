import { AgentList } from "$lib/database/mongo";
import { VITE_RECAPTCHA_SECRET_KEY, RESEND_API_KEY, VITE_SMTP_USER } from '$env/static/private';
import { Resend } from 'resend';
import { json } from '@sveltejs/kit';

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
            agentName,
            agentGender,
            agentBusinessName,
            agentBusinessType,
            agentEmail,
            agentMobile,
            agentBankList,
            agentTasks,
            'g-recaptcha-response': recaptchaToken
        } = data;

        if (!recaptchaToken) {
            return json({ error: 'reCAPTCHA token is missing' }, { status: 400 });
        }

        const isRecaptchaValid = await verifyRecaptcha(recaptchaToken);
        if (!isRecaptchaValid) {
            return json({ error: 'reCAPTCHA verification failed' }, { status: 400 });
        }

        const result = await AgentList.insertOne({
            agentName,
            agentGender,
            agentBusinessName,
            agentBusinessType,
            agentEmail,
            agentMobile,
            agentBankList,
            agentTasks,
            createdAt: new Date()
        });

        if (!result.acknowledged) {
            return json({ error: 'Failed to submit agent form. Please try again.' }, { status: 500 });
        }

        if (result.acknowledged) {
            await sendAgentOnboardingNotification({
                agentName,
                agentGender,
                agentBusinessName,
                agentBusinessType,
                agentEmail,
                agentMobile,
                agentBankList,
                agentTasks,
            })
            await sendUserMail({
                agentName,
                agentBusinessName,
                agentBusinessType,
                agentEmail,
                agentBankList,
                agentTasks
            })
        }

        return json({
            success: true,
            message: 'Data submitted successfully',
            agentData: {
                agentName,
                agentGender,
                agentBusinessName,
                agentBusinessType,
                agentEmail,
                agentMobile,
                agentBankList,
                agentTasks,
            }
        }, { status: 200 });
    } catch (error) {
        console.error('Error:', error);
        return json({ error: 'Internal server error' }, { status: 500 });
    }
}


async function sendAgentOnboardingNotification({
    agentName,
    agentGender,
    agentBusinessName,
    agentBusinessType,
    agentEmail,
    agentMobile,
    agentBankList,
    agentTasks,
}) {
    try {
        const adminMail = await resend.emails.send({
            from: `Digital DSA <${VITE_SMTP_USER}>`,
            to: `Digital DSA <${agentEmail}>`,
            subject: `New Agent Onboarding: ${agentName}`,
            text: `A new agent has onboarded. Here are the details:\n\n
                Name: ${agentName}
                Gender: ${agentGender}
                Business Name: ${agentBusinessName}
                Business Type: ${agentBusinessType}
                Email: ${agentEmail}
                Mobile: ${agentMobile}
                Associated Banks: ${agentBankList.join(', ')}
                Assigned Tasks: ${agentTasks.join(', ')}
            `,
            html: `
                <div style="max-width: 600px; margin: auto; font-family: Arial, sans-serif; line-height: 1.6;">
                    <h2 style="color: #333;">🚀 New Agent Onboarded!</h2>
                    <p style="color: #555;">A new agent has joined DigitalDSA. Here are the details:</p>
                    <ul style="color: #555; list-style-type: none; padding: 0;">
                        <li><strong>Name:</strong> ${agentName}</li>
                        <li><strong>Gender:</strong> ${agentGender}</li>
                        <li><strong>Business Name:</strong> ${agentBusinessName}</li>
                        <li><strong>Business Type:</strong> ${agentBusinessType}</li>
                        <li><strong>Email:</strong> ${agentEmail}</li>
                        <li><strong>Mobile:</strong> ${agentMobile}</li>
                        <li><strong>Associated Banks:</strong> ${agentBankList.join(', ')}</li>
                        <li><strong>Assigned Tasks:</strong> ${agentTasks.join(', ')}</li>
                    </ul>
                    <p style="color: #555;">Please follow up if any action is required.</p>
                </div>
            `,
        });

        if (!adminMail || adminMail.error) {
            console.error('Resend API Error:', adminMail?.error?.message || 'No response data');
            return { success: false, message: 'Failed to send admin notification' };
        }

        return { success: true, message: 'Admin notified about new agent onboarding' };
    } catch (error) {
        console.error('Error notifying admin about agent onboarding:', error);
        return { success: false, message: 'Failed to notify admin' };
    }
}


async function sendUserMail({
    agentName,
    agentBusinessName,
    agentBusinessType,
    agentEmail,
    agentBankList,
    agentTasks
}) {
    try {
        const userMail = await resend.emails.send({
            from: `Digital DSA <${VITE_SMTP_USER}>`,
            to: agentEmail,
            subject: `Welcome to DigitalDSA, ${agentName}!`,
            text: `Dear ${agentName},\n\n
                We are excited to welcome you to the DigitalDSA network. As a valued partner, your contributions will help drive positive change by connecting individuals with the right financial solutions.\n\n
                Below are the details we have for you:\n
                - Name: ${agentName}\n
                - Business Name: ${agentBusinessName}\n
                - Business Type: ${agentBusinessType}\n
                - Email: ${agentEmail}\n
                - Associated Banks: ${agentBankList.join(', ')}\n
                - Assigned Tasks: ${agentTasks.join(', ')}\n\n
                At DigitalDSA, we are committed to empowering you with the necessary tools and support to succeed. We look forward to achieving new milestones together.\n\n
                Should you have any questions, our support team is always ready to assist you.\n\n
                Best regards,\n
                The DigitalDSA Team
            `,
            html: `
                <div style="max-width: 600px; margin: auto; font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                    <h2 style="color: #1a1a1a;">Welcome to DigitalDSA, ${agentName}!</h2>
                    <p>We are thrilled to have you as part of our growing network of professionals dedicated to providing valuable financial solutions.</p>
                    <p>Here are the details we have for you:</p>
                    <ul style="color: #555; list-style-type: none; padding: 0;">
                        <li><strong>Name:</strong> ${agentName}</li>
                        <li><strong>Business Name:</strong> ${agentBusinessName}</li>
                        <li><strong>Business Type:</strong> ${agentBusinessType}</li>
                        <li><strong>Email:</strong> ${agentEmail}</li>
                        <li><strong>Associated Banks:</strong> ${agentBankList.join(', ')}</li>
                        <li><strong>Assigned Tasks:</strong> ${agentTasks.join(', ')}</li>
                    </ul>
                    <p>We are committed to providing you with the tools, resources, and support necessary to thrive. We look forward to achieving remarkable milestones together.</p>
                    <p>If you have any questions or need assistance, our dedicated support team is always here to help.</p>
                    <p><strong>Wishing you success and growth with DigitalDSA.</strong></p>
                    <p>Best regards,</p>
                    <p style="font-weight: bold;">The DigitalDSA Team</p>
                    <p style="font-weight: bold; class="text-linkColor">120-4994466</p>
                </div>
                </div>
            `,
        });
        if (userMail.error) {
            throw new Error(userMail.error.message);
        }

        return { success: true, message: 'Welcome email sent to new agent' };
    } catch (error) {
        console.error('Error sending welcome email to agent:', error);
        return { success: false, message: 'Failed to send welcome email' };
    }
}
