import { getFirestore, collection, doc, setDoc, getDoc, getDocs, deleteDoc, query, orderBy, onSnapshot, serverTimestamp } from 'firebase/firestore';
import app from '../config/firebase';

const db = getFirestore(app);

/**
 * Firestore Service Layer
 * Provides CRUD operations for all collections
 */

// ==================== JOURNALS ====================

export const addJournalToFirestore = async (userId, journalData) => {
    try {
        const journalRef = doc(collection(db, `users/${userId}/journals`));
        await setDoc(journalRef, {
            ...journalData,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });
        return { id: journalRef.id, ...journalData };
    } catch (error) {
        console.error('Error adding journal:', error);
        throw error;
    }
};

export const getJournalsFromFirestore = async (userId) => {
    try {
        const journalsRef = collection(db, `users/${userId}/journals`);
        const q = query(journalsRef, orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error getting journals:', error);
        return [];
    }
};

export const deleteJournalFromFirestore = async (userId, journalId) => {
    try {
        await deleteDoc(doc(db, `users/${userId}/journals`, journalId));
    } catch (error) {
        console.error('Error deleting journal:', error);
        throw error;
    }
};

export const subscribeToJournals = (userId, callback) => {
    const journalsRef = collection(db, `users/${userId}/journals`);
    const q = query(journalsRef, orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
        const journals = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(journals);
    });
};

// ==================== MOODS ====================

export const addMoodToFirestore = async (userId, moodData) => {
    try {
        const moodRef = doc(collection(db, `users/${userId}/moods`));
        await setDoc(moodRef, {
            ...moodData,
            createdAt: serverTimestamp(),
        });
        return { id: moodRef.id, ...moodData };
    } catch (error) {
        console.error('Error adding mood:', error);
        throw error;
    }
};

export const getMoodsFromFirestore = async (userId) => {
    try {
        const moodsRef = collection(db, `users/${userId}/moods`);
        const q = query(moodsRef, orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error getting moods:', error);
        return [];
    }
};

export const subscribeToMoods = (userId, callback) => {
    const moodsRef = collection(db, `users/${userId}/moods`);
    const q = query(moodsRef, orderBy('createdAt', 'desc'));
    return onSnapshot(q, (snapshot) => {
        const moods = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(moods);
    });
};

// ==================== SKILLS ====================

export const addSkillToFirestore = async (userId, skillData) => {
    try {
        const skillRef = doc(collection(db, `users/${userId}/skills`));
        await setDoc(skillRef, {
            ...skillData,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });
        return { id: skillRef.id, ...skillData };
    } catch (error) {
        console.error('Error adding skill:', error);
        throw error;
    }
};

export const updateSkillInFirestore = async (userId, skillId, skillData) => {
    try {
        await setDoc(doc(db, `users/${userId}/skills`, skillId), {
            ...skillData,
            updatedAt: serverTimestamp(),
        }, { merge: true });
    } catch (error) {
        console.error('Error updating skill:', error);
        throw error;
    }
};

export const getSkillsFromFirestore = async (userId) => {
    try {
        const skillsRef = collection(db, `users/${userId}/skills`);
        const snapshot = await getDocs(skillsRef);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error getting skills:', error);
        return [];
    }
};

export const deleteSkillFromFirestore = async (userId, skillId) => {
    try {
        await deleteDoc(doc(db, `users/${userId}/skills`, skillId));
    } catch (error) {
        console.error('Error deleting skill:', error);
        throw error;
    }
};

export const subscribeToSkills = (userId, callback) => {
    const skillsRef = collection(db, `users/${userId}/skills`);
    return onSnapshot(skillsRef, (snapshot) => {
        const skills = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(skills);
    });
};

// ==================== AREAS (Arah Hidup) ====================

export const updateAreaInFirestore = async (userId, areaId, areaData) => {
    try {
        await setDoc(doc(db, `users/${userId}/areas`, areaId), {
            ...areaData,
            updatedAt: serverTimestamp(),
        }, { merge: true });
    } catch (error) {
        console.error('Error updating area:', error);
        throw error;
    }
};

export const getAreasFromFirestore = async (userId) => {
    try {
        const areasRef = collection(db, `users/${userId}/areas`);
        const snapshot = await getDocs(areasRef);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error getting areas:', error);
        return [];
    }
};

export const deleteAreaFromFirestore = async (userId, areaId) => {
    try {
        await deleteDoc(doc(db, `users/${userId}/areas`, areaId));
    } catch (error) {
        console.error('Error deleting area:', error);
        throw error;
    }
};

export const subscribeToAreas = (userId, callback) => {
    const areasRef = collection(db, `users/${userId}/areas`);
    return onSnapshot(areasRef, (snapshot) => {
        const areas = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(areas);
    });
};

// ==================== CAREER TASKS ====================

export const addCareerTaskToFirestore = async (userId, taskData) => {
    try {
        const taskRef = doc(collection(db, `users/${userId}/career`));
        await setDoc(taskRef, {
            ...taskData,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });
        return { id: taskRef.id, ...taskData };
    } catch (error) {
        console.error('Error adding career task:', error);
        throw error;
    }
};

export const updateCareerTaskInFirestore = async (userId, taskId, taskData) => {
    try {
        await setDoc(doc(db, `users/${userId}/career`, taskId), {
            ...taskData,
            updatedAt: serverTimestamp(),
        }, { merge: true });
    } catch (error) {
        console.error('Error updating career task:', error);
        throw error;
    }
};

export const deleteCareerTaskFromFirestore = async (userId, taskId) => {
    try {
        await deleteDoc(doc(db, `users/${userId}/career`, taskId));
    } catch (error) {
        console.error('Error deleting career task:', error);
        throw error;
    }
};

export const getCareerTasksFromFirestore = async (userId) => {
    try {
        const tasksRef = collection(db, `users/${userId}/career`);
        const snapshot = await getDocs(tasksRef);
        return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error('Error getting career tasks:', error);
        return [];
    }
};

export const subscribeToCareerTasks = (userId, callback) => {
    const tasksRef = collection(db, `users/${userId}/career`);
    return onSnapshot(tasksRef, (snapshot) => {
        const tasks = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        callback(tasks);
    });
};

// ==================== HELPER: Initialize Default Data ====================

export const initializeDefaultData = async (userId) => {
    try {
        // Check if user already has data
        const areasSnapshot = await getDocs(collection(db, `users/${userId}/areas`));

        if (areasSnapshot.empty) {
            // Initialize default areas
            const defaultAreas = [
                { id: 'karir', label: 'Karir / Sekolah', value: 50, color: 'accent-indigo-500' },
                { id: 'relasi', label: 'Hubungan', value: 50, color: 'accent-pink-500' },
                { id: 'keuangan', label: 'Keuangan', value: 50, color: 'accent-emerald-500' },
                { id: 'makna', label: 'Makna / Ibadah', value: 50, color: 'accent-amber-500' }
            ];

            for (const area of defaultAreas) {
                await setDoc(doc(db, `users/${userId}/areas`, area.id), area);
            }
        }

        const skillsSnapshot = await getDocs(collection(db, `users/${userId}/skills`));

        if (skillsSnapshot.empty) {
            // Initialize default skills
            const defaultSkills = [
                { name: 'Komunikasi', level: 1, xp: 0, maxXp: 100, color: 'bg-indigo-500' },
                { name: 'Technical', level: 1, xp: 0, maxXp: 100, color: 'bg-emerald-500' }
            ];

            for (const skill of defaultSkills) {
                const skillRef = doc(collection(db, `users/${userId}/skills`));
                await setDoc(skillRef, skill);
            }
        }
    } catch (error) {
        console.error('Error initializing default data:', error);
    }
};
