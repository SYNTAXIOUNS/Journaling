const { onCall, HttpsError } = require('firebase-functions/v2/https');
const admin = require('firebase-admin');

admin.initializeApp();

/**
 * Get all users with their statistics
 * Only accessible by admin users
 */
exports.getAllUsers = onCall(async (request) => {
    // Check if user is authenticated
    if (!request.auth) {
        throw new HttpsError('unauthenticated', 'User must be authenticated');
    }

    // Check if user is admin
    if (!request.auth.token.admin) {
        throw new HttpsError('permission-denied', 'User must be an admin');
    }

    try {
        const users = [];
        const listUsersResult = await admin.auth().listUsers(1000);

        for (const userRecord of listUsersResult.users) {
            // Get user's journal count
            const journalsSnapshot = await admin.firestore()
                .collection('users')
                .doc(userRecord.uid)
                .collection('journals')
                .get();

            // Get user's mood count
            const moodsSnapshot = await admin.firestore()
                .collection('users')
                .doc(userRecord.uid)
                .collection('moods')
                .get();

            // Get last audit log
            const lastActivitySnapshot = await admin.firestore()
                .collection('users')
                .doc(userRecord.uid)
                .collection('audit_logs')
                .orderBy('timestamp', 'desc')
                .limit(1)
                .get();

            let lastActivity = null;
            if (!lastActivitySnapshot.empty) {
                lastActivity = lastActivitySnapshot.docs[0].data().timestamp.toDate();
            }

            users.push({
                uid: userRecord.uid,
                email: userRecord.email,
                displayName: userRecord.displayName || 'No Name',
                photoURL: userRecord.photoURL || null,
                disabled: userRecord.disabled || false,
                createdAt: userRecord.metadata.creationTime,
                lastSignIn: userRecord.metadata.lastSignInTime,
                lastActivity: lastActivity,
                journalCount: journalsSnapshot.size,
                moodCount: moodsSnapshot.size
            });
        }

        return { users };
    } catch (error) {
        console.error('Error getting users:', error);
        throw new HttpsError('internal', 'Failed to get users');
    }
});

/**
 * Get detailed statistics for a specific user
 */
exports.getUserStats = onCall(async (request) => {
    if (!request.auth) {
        throw new HttpsError('unauthenticated', 'User must be authenticated');
    }

    if (!request.auth.token.admin) {
        throw new HttpsError('permission-denied', 'User must be an admin');
    }

    const { userId } = request.data;

    if (!userId) {
        throw new HttpsError('invalid-argument', 'userId is required');
    }

    try {
        const userRef = admin.firestore().collection('users').doc(userId);

        const [journals, moods, skills, areas, careerTasks, auditLogs] = await Promise.all([
            userRef.collection('journals').get(),
            userRef.collection('moods').get(),
            userRef.collection('skills').get(),
            userRef.collection('areas').get(),
            userRef.collection('career_tasks').get(),
            userRef.collection('audit_logs').orderBy('timestamp', 'desc').limit(10).get()
        ]);

        return {
            journalCount: journals.size,
            moodCount: moods.size,
            skillCount: skills.size,
            areaCount: areas.size,
            careerTaskCount: careerTasks.size,
            recentLogs: auditLogs.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                timestamp: doc.data().timestamp.toDate()
            }))
        };
    } catch (error) {
        console.error('Error getting user stats:', error);
        throw new HttpsError('internal', 'Failed to get user stats');
    }
});

/**
 * Disable a user account
 */
exports.disableUser = onCall(async (request) => {
    if (!request.auth) {
        throw new HttpsError('unauthenticated', 'User must be authenticated');
    }

    if (!request.auth.token.admin) {
        throw new HttpsError('permission-denied', 'User must be an admin');
    }

    const { userId } = request.data;

    if (!userId) {
        throw new HttpsError('invalid-argument', 'userId is required');
    }

    try {
        await admin.auth().updateUser(userId, { disabled: true });

        // Log the action
        await admin.firestore()
            .collection('admin_logs')
            .add({
                action: 'DISABLE_USER',
                targetUserId: userId,
                adminUserId: request.auth.uid,
                timestamp: admin.firestore.FieldValue.serverTimestamp()
            });

        return { success: true, message: 'User disabled successfully' };
    } catch (error) {
        console.error('Error disabling user:', error);
        throw new HttpsError('internal', 'Failed to disable user');
    }
});

/**
 * Enable a user account
 */
exports.enableUser = onCall(async (request) => {
    if (!request.auth) {
        throw new HttpsError('unauthenticated', 'User must be authenticated');
    }

    if (!request.auth.token.admin) {
        throw new HttpsError('permission-denied', 'User must be an admin');
    }

    const { userId } = request.data;

    if (!userId) {
        throw new HttpsError('invalid-argument', 'userId is required');
    }

    try {
        await admin.auth().updateUser(userId, { disabled: false });

        // Log the action
        await admin.firestore()
            .collection('admin_logs')
            .add({
                action: 'ENABLE_USER',
                targetUserId: userId,
                adminUserId: request.auth.uid,
                timestamp: admin.firestore.FieldValue.serverTimestamp()
            });

        return { success: true, message: 'User enabled successfully' };
    } catch (error) {
        console.error('Error enabling user:', error);
        throw new HttpsError('internal', 'Failed to enable user');
    }
});

/**
 * Get app-wide statistics
 */
exports.getAppStats = onCall(async (request) => {
    if (!request.auth) {
        throw new HttpsError('unauthenticated', 'User must be authenticated');
    }

    if (!request.auth.token.admin) {
        throw new HttpsError('permission-denied', 'User must be an admin');
    }

    try {
        const listUsersResult = await admin.auth().listUsers(1000);
        const totalUsers = listUsersResult.users.length;

        // Get active users (last 7 days)
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        const activeUsers = listUsersResult.users.filter(user => {
            const lastSignIn = new Date(user.metadata.lastSignInTime);
            return lastSignIn > sevenDaysAgo;
        }).length;

        // Get total journals and moods (sample from first 100 users)
        let totalJournals = 0;
        let totalMoods = 0;

        for (const user of listUsersResult.users.slice(0, 100)) {
            const journalsSnapshot = await admin.firestore()
                .collection('users')
                .doc(user.uid)
                .collection('journals')
                .get();

            const moodsSnapshot = await admin.firestore()
                .collection('users')
                .doc(user.uid)
                .collection('moods')
                .get();

            totalJournals += journalsSnapshot.size;
            totalMoods += moodsSnapshot.size;
        }

        return {
            totalUsers,
            activeUsers,
            totalJournals,
            totalMoods
        };
    } catch (error) {
        console.error('Error getting app stats:', error);
        throw new HttpsError('internal', 'Failed to get app stats');
    }
});
