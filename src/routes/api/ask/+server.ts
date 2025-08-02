import { json } from '@sveltejs/kit';
import { GROQ_API_KEY } from '$env/static/private';
import { generateContext } from '$lib/utils/generateContext';

export async function POST({ request }) {
	const { inputText } = await request.json();

	const contextText = generateContext(); 

	try {
		const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${GROQ_API_KEY}`
			},
			body: JSON.stringify({
				model: 'llama3-8b-8192',
				temperature: 0.7,
				messages: [
					{ role: 'system', content: contextText },
					{ role: 'user', content: inputText }
				]
			})
		});

		const data = await response.json();

		if (!response.ok) {
			console.error('Groq API error:', data);
			return json({ error: 'Groq API error.' }, { status: 500 });
		}

		const reply = data.choices?.[0]?.message?.content || 'No response received.';
		return json({ response: reply });
	} catch (err) {
		console.error('❌ Error connecting to Groq:', err);
		return json({ error: 'Something went wrong!' }, { status: 500 });
	}
}


