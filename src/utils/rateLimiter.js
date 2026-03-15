/**
 * Client-side Rate Limiting
 * Prevents spam and abuse by limiting action frequency
 */

class RateLimiter {
    constructor() {
        this.actions = new Map();
    }

    /**
     * Check if action is allowed
     * @param {string} actionKey - Unique key for the action (e.g., 'addJournal')
     * @param {number} maxAttempts - Maximum attempts allowed
     * @param {number} windowMs - Time window in milliseconds
     * @returns {boolean} - True if action is allowed
     */
    isAllowed(actionKey, maxAttempts = 5, windowMs = 60000) {
        const now = Date.now();
        const actionData = this.actions.get(actionKey) || { attempts: [], blocked: false, blockedUntil: 0 };

        // Check if still blocked
        if (actionData.blocked && now < actionData.blockedUntil) {
            const remainingSeconds = Math.ceil((actionData.blockedUntil - now) / 1000);
            console.warn(`Action "${actionKey}" is blocked for ${remainingSeconds} more seconds`);
            return false;
        }

        // Clear old attempts outside the window
        actionData.attempts = actionData.attempts.filter(timestamp => now - timestamp < windowMs);

        // Check if limit exceeded
        if (actionData.attempts.length >= maxAttempts) {
            // Block for 5 minutes
            actionData.blocked = true;
            actionData.blockedUntil = now + 300000; // 5 minutes
            this.actions.set(actionKey, actionData);
            console.warn(`Rate limit exceeded for "${actionKey}". Blocked for 5 minutes.`);
            return false;
        }

        // Record this attempt
        actionData.attempts.push(now);
        actionData.blocked = false;
        this.actions.set(actionKey, actionData);

        return true;
    }

    /**
     * Reset rate limit for an action
     * @param {string} actionKey - Action key to reset
     */
    reset(actionKey) {
        this.actions.delete(actionKey);
    }

    /**
     * Clear all rate limits
     */
    clearAll() {
        this.actions.clear();
    }
}

// Singleton instance
const rateLimiter = new RateLimiter();

export default rateLimiter;

/**
 * Rate limit configurations for different actions
 */
export const RATE_LIMITS = {
    addJournal: { maxAttempts: 10, windowMs: 60000 }, // 10 journals per minute
    addMood: { maxAttempts: 20, windowMs: 60000 }, // 20 moods per minute
    addSkill: { maxAttempts: 5, windowMs: 60000 }, // 5 skills per minute
    addCareerTask: { maxAttempts: 10, windowMs: 60000 }, // 10 tasks per minute
    updateArea: { maxAttempts: 30, windowMs: 60000 }, // 30 updates per minute (for slider)
    ADMIN_LOGIN: { maxAttempts: 3, windowMs: 900000 }, // 3 attempts per 15 minutes
    ADMIN_ACTION: { maxAttempts: 50, windowMs: 60000 }, // 50 actions per minute
};
