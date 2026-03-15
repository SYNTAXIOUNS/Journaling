import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import app from '../config/firebase';

const db = getFirestore(app);

/**
 * Audit Logging Service
 * Logs important security events and user actions
 */

export const AuditEventType = {
    LOGIN: 'login',
    LOGOUT: 'logout',
    JOURNAL_CREATE: 'journal_create',
    JOURNAL_DELETE: 'journal_delete',
    MOOD_CREATE: 'mood_create',
    SKILL_CREATE: 'skill_create',
    CAREER_TASK_CREATE: 'career_task_create',
    RATE_LIMIT_EXCEEDED: 'rate_limit_exceeded',
    VALIDATION_ERROR: 'validation_error',
    FIRESTORE_ERROR: 'firestore_error',
};

/**
 * Log an audit event
 * @param {string} userId - User ID
 * @param {string} eventType - Type of event (from AuditEventType)
 * @param {object} metadata - Additional metadata
 */
export const logAuditEvent = async (userId, eventType, metadata = {}) => {
    try {
        // Only log in production or if explicitly enabled
        if (import.meta.env.DEV && !import.meta.env.VITE_ENABLE_AUDIT_LOG) {
            console.log('[Audit Log - Dev]', { userId, eventType, metadata });
            return;
        }

        await addDoc(collection(db, `users/${userId}/audit_logs`), {
            eventType,
            metadata,
            timestamp: serverTimestamp(),
            userAgent: navigator.userAgent,
            url: window.location.href,
        });
    } catch (error) {
        // Don't throw - audit logging should not break the app
        console.error('Failed to log audit event:', error);
    }
};

/**
 * Log security event (rate limit, validation error, etc.)
 * @param {string} userId - User ID
 * @param {string} eventType - Event type
 * @param {string} message - Error/event message
 * @param {object} details - Additional details
 */
export const logSecurityEvent = async (userId, eventType, message, details = {}) => {
    await logAuditEvent(userId, eventType, {
        message,
        severity: 'warning',
        ...details,
    });
};
