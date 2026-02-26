// Vercel serverless function to proxy D-ID API calls
export default async function handler(req, res) {
    // Enable CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    const { action, talkId } = req.query;
    const DID_API_KEY = 'eHA3Z2p3eDJoOEBwcml2YXRlcmVsYXkuYXBwbGVpZC5jb20:KgPHPXLZ2kgk8x6uUsntg';

    try {
        if (action === 'create' && req.method === 'POST') {
            // Create a new talk
            const response = await fetch('https://api.d-id.com/talks', {
                method: 'POST',
                headers: {
                    'Authorization': `Basic ${DID_API_KEY}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(req.body)
            });

            const data = await response.json();
            return res.status(response.status).json(data);

        } else if (action === 'status' && talkId) {
            // Get talk status
            const response = await fetch(`https://api.d-id.com/talks/${talkId}`, {
                headers: {
                    'Authorization': `Basic ${DID_API_KEY}`
                }
            });

            const data = await response.json();
            return res.status(response.status).json(data);

        } else {
            return res.status(400).json({ error: 'Invalid action' });
        }
    } catch (error) {
        console.error('D-ID proxy error:', error);
        return res.status(500).json({ error: error.message });
    }
}
