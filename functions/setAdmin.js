/**
 * Script to set admin custom claims for a user
 * Run this with: node setAdmin.js YOUR_USER_ID
 */

const admin = require('firebase-admin');

// Initialize Firebase Admin
const serviceAccount = require('./serviceAccountKey.json'); // You'll need to download this from Firebase Console

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

const userId = process.argv[2];

if (!userId) {
    console.error('Usage: node setAdmin.js <userId>');
    process.exit(1);
}

admin.auth().setCustomUserClaims(userId, { admin: true })
    .then(() => {
        console.log(`✅ Admin claims set for user: ${userId}`);
        console.log('User needs to sign out and sign in again for changes to take effect.');
        process.exit(0);
    })
    .catch((error) => {
        console.error('❌ Error setting admin claims:', error);
        process.exit(1);
    });
