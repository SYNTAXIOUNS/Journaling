import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '../config/firebase';

/**
 * Upload image to Firebase Storage
 * @param {File} file - Image file to upload
 * @param {string} userId - User ID
 * @param {string} journalId - Journal ID
 * @returns {Promise<string>} Download URL
 */
export const uploadJournalImage = async (file, userId, journalId) => {
    try {
        const timestamp = Date.now();
        const filename = `${timestamp}_${file.name}`;
        const storageRef = ref(storage, `journals/${userId}/${journalId}/${filename}`);

        // Upload file
        await uploadBytes(storageRef, file);

        // Get download URL
        const downloadURL = await getDownloadURL(storageRef);
        return downloadURL;
    } catch (error) {
        console.error('Error uploading image:', error);
        throw error;
    }
};

/**
 * Delete image from Firebase Storage
 * @param {string} imageUrl - Full download URL of the image
 * @returns {Promise<void>}
 */
export const deleteJournalImage = async (imageUrl) => {
    try {
        // Extract path from URL
        const baseUrl = 'https://firebasestorage.googleapis.com/v0/b/';
        if (!imageUrl.startsWith(baseUrl)) {
            throw new Error('Invalid Firebase Storage URL');
        }

        const pathStart = imageUrl.indexOf('/o/') + 3;
        const pathEnd = imageUrl.indexOf('?');
        const encodedPath = imageUrl.substring(pathStart, pathEnd);
        const path = decodeURIComponent(encodedPath);

        const storageRef = ref(storage, path);
        await deleteObject(storageRef);
    } catch (error) {
        console.error('Error deleting image:', error);
        throw error;
    }
};

/**
 * Delete all images for a journal
 * @param {string[]} imageUrls - Array of image URLs
 * @returns {Promise<void>}
 */
export const deleteJournalImages = async (imageUrls) => {
    if (!imageUrls || imageUrls.length === 0) return;

    try {
        await Promise.all(imageUrls.map(url => deleteJournalImage(url)));
    } catch (error) {
        console.error('Error deleting journal images:', error);
        // Don't throw - allow journal deletion to proceed even if image deletion fails
    }
};
