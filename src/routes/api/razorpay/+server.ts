import { json } from '@sveltejs/kit';
import Razorpay from 'razorpay';
import { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } from '$env/static/private';
import type { RequestHandler } from './$types';

// Initialize Razorpay instance
const razorpay = new Razorpay({
	key_id: RAZORPAY_KEY_ID,
	key_secret: RAZORPAY_KEY_SECRET
});

export const POST: RequestHandler = async ({ request }) => {
	try {
		const { amount, currency = 'INR', receipt, notes, planName } = await request.json();

		// Validate required fields
		if (!amount) {
			return json({ error: 'Amount is required' }, { status: 400 });
		}

		// Create order
		const options = {
			amount: amount * 100, // Razorpay expects amount in paise
			currency,
			receipt: receipt || `receipt_${Date.now()}`,
			notes: { ...notes, planName }
		};

		const order = await razorpay.orders.create(options);

		return json({
			order,
			key: RAZORPAY_KEY_ID
		});
	} catch (error) {
		console.error('Error creating Razorpay order:', error);
		return json(
			{ error: 'Failed to create order', details: error instanceof Error ? error.message : String(error) },
			{ status: 500 }
		);
	}
};

// Endpoint to verify payment
export const PUT: RequestHandler = async ({ request }) => {
	try {
		const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await request.json();

		// Validate required fields
		if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
			return json({ error: 'All fields are required' }, { status: 400 });
		}

		// Create the signature verification data
		const crypto = await import('crypto');
		const generatedSignature = crypto
			.createHmac('sha256', RAZORPAY_KEY_SECRET)
			.update(razorpay_order_id + "|" + razorpay_payment_id)
			.digest('hex');

		// Verify signature
		if (generatedSignature === razorpay_signature) {
			// Payment is successful
			return json({ success: true, message: 'Payment verified successfully' });
		} else {
			return json({ success: false, error: 'Invalid signature' }, { status: 400 });
		}
	} catch (error) {
		console.error('Error verifying payment:', error);
		return json(
			{ error: 'Failed to verify payment', details: error instanceof Error ? error.message : String(error) },
			{ status: 500 }
		);
	}
};