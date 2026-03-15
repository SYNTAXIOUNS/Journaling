const { onRequest } = require('firebase-functions/v2/https');
const axios = require('axios');

/**
 * Verify reCAPTCHA token
 * Cloud Function to verify reCAPTCHA v3 token from Google
 */
exports.verifyRecaptcha = onRequest(async (req, res) => {
    // CORS headers
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Access-Control-Allow-Methods', 'POST');
    res.set('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.status(204).send('');
        return;
    }

    try {
        const { token } = req.body;

        if (!token) {
            res.status(400).json({ success: false, error: 'Token is required' });
            return;
        }

        const secretKey = process.env.RECAPTCHA_SECRET_KEY;
        if (!secretKey) {
            console.error('RECAPTCHA_SECRET_KEY not configured');
            res.status(500).json({ success: false, error: 'reCAPTCHA not configured' });
            return;
        }

        // Verify token with Google
        const response = await axios.post(
            `https://www.google.com/recaptcha/api/siteverify`,
            null,
            {
                params: {
                    secret: secretKey,
                    response: token,
                },
            }
        );

        const { success, score, action } = response.data;

        // reCAPTCHA v3 returns a score (0.0 - 1.0)
        // 1.0 is very likely a good interaction, 0.0 is very likely a bot
        const threshold = 0.5;

        if (success && score >= threshold) {
            res.json({
                success: true,
                score,
                action,
                message: 'reCAPTCHA verification passed',
            });
        } else {
            res.json({
                success: false,
                score,
                action,
                message: 'reCAPTCHA verification failed - low score',
            });
        }
    } catch (error) {
        console.error('Error verifying reCAPTCHA:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to verify reCAPTCHA',
        });
    }
});
