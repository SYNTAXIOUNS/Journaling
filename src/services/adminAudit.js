import { collection, addDoc, serverTimestamp, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';

/**
 * Admin Audit Event Types
 */
export const AdminAuditEventType = {
    // Authentication
    LOGIN_SUCCESS: 'LOGIN_SUCCESS',
    LOGIN_FAILED: 'LOGIN_FAILED',
    LOGOUT: 'LOGOUT',
    SESSION_TIMEOUT: 'SESSION_TIMEOUT',

    // User Management
    VIEW_ALL_USERS: 'VIEW_ALL_USERS',
    VIEW_USER_DETAILS: 'VIEW_USER_DETAILS',
    VIEW_USER_STATS: 'VIEW_USER_STATS',
    DISABLE_USER: 'DISABLE_USER',
    ENABLE_USER: 'ENABLE_USER',

    // System
    VIEW_APP_STATS: 'VIEW_APP_STATS',
    RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
    UNAUTHORIZED_ACCESS: 'UNAUTHORIZED_ACCESS',
};

/**
 * Log admin audit event to Firestore
 * @param {Object} eventData - Event data
 * @param {string} eventData.adminId - Admin user ID
 * @param {string} eventData.adminEmail - Admin email
 * @param {string} eventData.action - Action type from AdminAuditEventType
 * @param {string} eventData.targetUserId - Target user ID (if applicable)
 * @param {Object} eventData.metadata - Additional metadata
 */
export const logAdminAuditEvent = async (eventData) => {
    try {
        const auditLog = {
            timestamp: serverTimestamp(),
            adminId: eventData.adminId || 'anonymous',
            adminEmail: eventData.adminEmail || 'unknown',
            action: eventData.action,
            targetUserId: eventData.targetUserId || null,
            metadata: {
                userAgent: navigator.userAgent,
                timestamp: new Date().toISOString(),
                ...eventData.metadata,
            },
        };

        await addDoc(collection(db, 'adminAuditLogs'), auditLog);
        console.log('[AUDIT]', eventData.action, auditLog);
    } catch (error) {
        console.error('Failed to log audit event:', error);
        // Don't throw - audit logging should not break app functionality
    }
};

/**
 * Get recent audit logs
 * @param {number} limitCount - Number of logs to retrieve
 * @returns {Promise<Array>} Array of audit logs
 */
export const getRecentAuditLogs = async (limitCount = 50) => {
    try {
        const q = query(
            collection(db, 'adminAuditLogs'),
            orderBy('timestamp', 'desc'),
            limit(limitCount)
        );

        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
        }));
    } catch (error) {
        console.error('Failed to get audit logs:', error);
        return [];
    }
};

/**
 * Log admin login attempt
 */
export const logAdminLogin = (adminId, adminEmail, success, reason = null) => {
    return logAdminAuditEvent({
        adminId,
        adminEmail,
        action: success ? AdminAuditEventType.LOGIN_SUCCESS : AdminAuditEventType.LOGIN_FAILED,
        metadata: {
            success,
            reason,
        },
    });
};

/**
 * Log admin logout
 */
export const logAdminLogout = (adminId, adminEmail) => {
    return logAdminAuditEvent({
        adminId,
        adminEmail,
        action: AdminAuditEventType.LOGOUT,
    });
};

/**
 * Log user management action
 */
export const logUserManagementAction = (adminId, adminEmail, action, targetUserId, metadata = {}) => {
    return logAdminAuditEvent({
        adminId,
        adminEmail,
        action,
        targetUserId,
        metadata,
    });
};
