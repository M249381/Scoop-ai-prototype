// Vercel serverless function to proxy HeyGen API calls
export default async function handler(req, res) {
    // Enable CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    const { endpoint } = req.query;
    const HEYGEN_API_KEY = process.env.HEYGEN_API_KEY || 'eab1ea54e75d4f03b44c7484d16b9573';

    if (!endpoint) {
        return res.status(400).json({ error: 'Missing endpoint parameter' });
    }

    try {
        const heygenUrl = `https://api.heygen.com/v1/${endpoint}`;

        const response = await fetch(heygenUrl, {
            method: req.method,
            headers: {
                'Content-Type': 'application/json',
                'X-Api-Key': HEYGEN_API_KEY
            },
            body: req.method === 'POST' ? JSON.stringify(req.body) : undefined
        });

        const data = await response.json();

        if (!response.ok) {
            return res.status(response.status).json(data);
        }

        return res.status(200).json(data);
    } catch (error) {
        console.error('HeyGen proxy error:', error);
        return res.status(500).json({ error: error.message });
    }
}
