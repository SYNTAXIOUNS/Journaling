/**
 * Admin IP Whitelist Configuration
 * Only allow admin access from specific IP addresses
 */

// Environment-based configuration
const ENV = import.meta.env.MODE || 'development';

// IP Whitelist
const IP_WHITELIST = {
    development: [
        '127.0.0.1',
        'localhost',
        '::1',
        // Add your development IPs here
    ],
    production: [
        // Add production admin IPs here
        // Example: '203.0.113.1', '198.51.100.1'
    ],
};

/**
 * Check if IP is whitelisted
 * @param {string} ip - IP address to check
 * @returns {boolean} - True if IP is whitelisted
 */
export const isIPWhitelisted = (ip) => {
    const whitelist = IP_WHITELIST[ENV] || [];

    // Always allow localhost in development
    if (ENV === 'development' && (ip === 'localhost' || ip === '127.0.0.1' || ip === '::1')) {
        return true;
    }

    return whitelist.includes(ip);
};

/**
 * Get client IP address (client-side approximation)
 * Note: This is not reliable for security. Use server-side IP detection.
 * @returns {string} - Client IP (or 'unknown')
 */
export const getClientIP = async () => {
    try {
        // Use a public IP API
        const response = await fetch('https://api.ipify.org?format=json');
        const data = await response.json();
        return data.ip;
    } catch (error) {
        console.error('Failed to get client IP:', error);
        return 'unknown';
    }
};

/**
 * Check if current client is allowed
 * @returns {Promise<boolean>} - True if client is allowed
 */
export const checkIPAccess = async () => {
    // In development, always allow
    if (ENV === 'development') {
        return true;
    }

    try {
        const ip = await getClientIP();
        return isIPWhitelisted(ip);
    } catch (error) {
        console.error('IP check failed:', error);
        return false;
    }
};

export default {
    isIPWhitelisted,
    getClientIP,
    checkIPAccess,
    IP_WHITELIST,
};
