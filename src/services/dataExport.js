import {
    getJournalsFromFirestore,
    getMoodsFromFirestore,
    getSkillsFromFirestore,
    getAreasFromFirestore,
    getCareerTasksFromFirestore,
    addJournalToFirestore,
    addMoodToFirestore,
    addSkillToFirestore,
    updateAreaInFirestore,
    addCareerTaskToFirestore
} from './firestore';

/**
 * Data Export/Import Service
 * Allows users to backup and restore their data
 */

export const exportUserData = async (userId) => {
    try {
        const data = {
            version: '1.0',
            exportDate: new Date().toISOString(),
            userId: userId,
            data: {
                journals: await getJournalsFromFirestore(userId),
                moods: await getMoodsFromFirestore(userId),
                skills: await getSkillsFromFirestore(userId),
                areas: await getAreasFromFirestore(userId),
                careerTasks: await getCareerTasksFromFirestore(userId)
            }
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `glowly-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);

        return { success: true, message: 'Data berhasil di-export!' };
    } catch (error) {
        console.error('Export error:', error);
        return { success: false, message: 'Gagal export data.' };
    }
};

export const importUserData = async (userId, file) => {
    try {
        const text = await file.text();
        const backup = JSON.parse(text);

        // Validate backup structure
        if (!backup.version || !backup.data) {
            throw new Error('Invalid backup file format');
        }

        // Validate data structure
        const { journals, moods, skills, areas, careerTasks } = backup.data;

        let imported = {
            journals: 0,
            moods: 0,
            skills: 0,
            areas: 0,
            careerTasks: 0
        };

        // Import journals
        if (journals && Array.isArray(journals)) {
            for (const journal of journals) {
                await addJournalToFirestore(userId, journal);
                imported.journals++;
            }
        }

        // Import moods
        if (moods && Array.isArray(moods)) {
            for (const mood of moods) {
                await addMoodToFirestore(userId, mood);
                imported.moods++;
            }
        }

        // Import skills
        if (skills && Array.isArray(skills)) {
            for (const skill of skills) {
                await addSkillToFirestore(userId, skill);
                imported.skills++;
            }
        }

        // Import areas
        if (areas && Array.isArray(areas)) {
            for (const area of areas) {
                await updateAreaInFirestore(userId, area.id, area);
                imported.areas++;
            }
        }

        // Import career tasks
        if (careerTasks && Array.isArray(careerTasks)) {
            for (const task of careerTasks) {
                await addCareerTaskToFirestore(userId, task);
                imported.careerTasks++;
            }
        }

        return {
            success: true,
            message: `Import berhasil! ${imported.journals} journals, ${imported.moods} moods, ${imported.skills} skills, ${imported.areas} areas, ${imported.careerTasks} tasks.`,
            imported
        };
    } catch (error) {
        console.error('Import error:', error);
        return { success: false, message: `Gagal import: ${error.message}` };
    }
};

/**
 * Export to localStorage (fallback for non-logged-in users)
 */
export const exportLocalData = () => {
    try {
        const data = {
            version: '1.0',
            exportDate: new Date().toISOString(),
            source: 'localStorage',
            data: {
                journals: JSON.parse(localStorage.getItem('glowly_journals') || '[]'),
                moods: JSON.parse(localStorage.getItem('glowly_moods') || '[]'),
                skills: JSON.parse(localStorage.getItem('glowly_skills') || '[]'),
                areas: JSON.parse(localStorage.getItem('glowly_arah') || '[]'),
                careerTasks: JSON.parse(localStorage.getItem('glowly_career') || '[]')
            }
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `glowly-local-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);

        return { success: true, message: 'Data lokal berhasil di-export!' };
    } catch (error) {
        console.error('Local export error:', error);
        return { success: false, message: 'Gagal export data lokal.' };
    }
};
