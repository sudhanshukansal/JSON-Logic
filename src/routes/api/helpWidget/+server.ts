import { json } from '@sveltejs/kit';
import { RESEND_API_KEY, VITE_RECAPTCHA_SECRET_KEY } from '$env/static/private';
import { Resend } from 'resend';

const resend = new Resend(RESEND_API_KEY);

function objectToHtmlTable(title: string, obj: Record<string, any>): string {
    const rows = Object.entries(obj)
        .map(([key, value]) => {
            const safeValue =
                typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value);
            return `<tr>
				<td style="padding: 4px 8px; border: 1px solid #ccc;"><strong>${key}</strong></td>
				<td style="padding: 4px 8px; border: 1px solid #ccc;">${safeValue}</td>
			</tr>`;
        })
        .join('');

    return `
		<h3>${title}</h3>
		<table style="border-collapse: collapse; width: 100%; margin-bottom: 16px;">
			<tbody>
				${rows}
			</tbody>
		</table>
	`;
}

export async function POST({ request }) {
    try {
        const { user, application } = await request.json();

        const userData = user?.data?.user || {};
        const appData = application || {};
        const currentUrl = user?.url || 'N/A';

        const userTable = objectToHtmlTable('User Information', userData);
        const applicationTable = objectToHtmlTable('Application Data', appData);

        const html = `
			<div>
				<p><strong>New support request submitted from:</strong> <a href="${currentUrl}" target="_blank" rel="noopener noreferrer">${currentUrl}</a></p>
				${userTable}
				${applicationTable}
			</div>
		`;

        let response = await resend.emails.send({
            from: `Digital DSA <${VITE_SMTP_USER}>`,
            to: `Digital DSA <${VITE_SMTP_USER}`,
            subject: `New Support Request from ${userData.name || 'Unknown User'}`,
            html,
        });

        if (response.error) {
            throw new Error(response.error.message);
        }

        // ✅ Response remains same as before
        return json({
            success: true,
            message: `A support representative will contact you shortly. On ${userData.mobileNumber}`,
        });
    } catch (error) {
        console.error('Error sending email:', error.message);
        return json(
            {
                success: false,
                message: error.message || 'Failed to send email',
            },
            { status: 400 }
        );
    }
}
