import React, { createContext, useContext, useState, useEffect } from 'react';
import {
    signInWithPopup,
    signOut,
    onAuthStateChanged,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendEmailVerification,
    sendPasswordResetEmail,
    updateProfile
} from 'firebase/auth';
import { auth, googleProvider } from '../config/firebase';
import { sanitizeJournalEntry, sanitizeMoodEntry, sanitizeSkillName, sanitizeTaskText, sanitizeAreaLabel } from '../utils/sanitize';
import {
    addJournalToFirestore, subscribeToJournals, deleteJournalFromFirestore,
    addMoodToFirestore, subscribeToMoods,
    addSkillToFirestore, updateSkillInFirestore, deleteSkillFromFirestore, subscribeToSkills,
    updateAreaInFirestore, deleteAreaFromFirestore, subscribeToAreas,
    addCareerTaskToFirestore, updateCareerTaskInFirestore, deleteCareerTaskFromFirestore, subscribeToCareerTasks,
    initializeDefaultData
} from '../services/firestore';

const GlowlyContext = createContext();

export const useGlowly = () => useContext(GlowlyContext);

export const GlowlyProvider = ({ children }) => {
    // ── Auth ──────────────────────────────────────────────────────────────────
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // ── Data ──────────────────────────────────────────────────────────────────
    const [journals, setJournals] = useState([]);
    const [moods, setMoods] = useState([]);
    const [areas, setAreas] = useState([]);
    const [skills, setSkills] = useState([]);
    const [careerTasks, setCareerTasks] = useState([]);

    // ── UI ────────────────────────────────────────────────────────────────────
    const [toasts, setToasts] = useState([]);

    // ── Toast helpers ─────────────────────────────────────────────────────────
    const addToast = (message, type = 'success') => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => removeToast(id), 3500);
    };
    const removeToast = (id) => setToasts(prev => prev.filter(t => t.id !== id));

    // ── localStorage helpers ──────────────────────────────────────────────────
    const lsGet = (key, fallback = []) => {
        try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
    };
    const lsSet = (key, data) => { try { localStorage.setItem(key, JSON.stringify(data)); } catch { } };

    // ── Default data ──────────────────────────────────────────────────────────
    const DEFAULT_AREAS = [
        { id: 'karir', label: 'Karir / Sekolah', value: 50, color: 'accent-indigo-500' },
        { id: 'relasi', label: 'Hubungan', value: 50, color: 'accent-pink-500' },
        { id: 'keuangan', label: 'Keuangan', value: 50, color: 'accent-emerald-500' },
        { id: 'makna', label: 'Makna / Ibadah', value: 50, color: 'accent-amber-500' },
    ];
    const DEFAULT_SKILLS = [
        { id: 'skill_1', name: 'Komunikasi', level: 1, xp: 0, maxXp: 100, color: 'bg-indigo-500' },
        { id: 'skill_2', name: 'Technical', level: 1, xp: 0, maxXp: 100, color: 'bg-emerald-500' },
    ];

    // ── Auth listener + data subscriptions ───────────────────────────────────
    useEffect(() => {
        const unsubscribers = [];

        const authUnsub = onAuthStateChanged(auth, async (currentUser) => {
            setUser(currentUser);
            setLoading(false);

            if (currentUser) {
                // Initialize default data for new users
                try { await initializeDefaultData(currentUser.uid); } catch { }

                // Real-time Firestore subscriptions
                unsubscribers.push(
                    subscribeToJournals(currentUser.uid, (data) => {
                        setJournals(data);
                        lsSet('glowly_journals', data);
                    }),
                    subscribeToMoods(currentUser.uid, (data) => {
                        setMoods(data);
                        lsSet('glowly_moods', data);
                    }),
                    subscribeToSkills(currentUser.uid, (data) => {
                        if (data.length > 0) { setSkills(data); lsSet('glowly_skills', data); }
                        else { setSkills(lsGet('glowly_skills', DEFAULT_SKILLS)); }
                    }),
                    subscribeToAreas(currentUser.uid, (data) => {
                        if (data.length > 0) { setAreas(data); lsSet('glowly_arah', data); }
                        else { setAreas(lsGet('glowly_arah', DEFAULT_AREAS)); }
                    }),
                    subscribeToCareerTasks(currentUser.uid, (data) => {
                        setCareerTasks(data);
                        lsSet('glowly_career', data);
                    })
                );
            } else {
                // Logged out — load from localStorage
                setJournals(lsGet('glowly_journals', []));
                setMoods(lsGet('glowly_moods', []));
                setAreas(lsGet('glowly_arah', DEFAULT_AREAS));
                setSkills(lsGet('glowly_skills', DEFAULT_SKILLS));
                setCareerTasks(lsGet('glowly_career', []));
            }
        });

        return () => { authUnsub(); unsubscribers.forEach(u => u()); };
    }, []);

    // ── JOURNALS ──────────────────────────────────────────────────────────────
    const addJournal = async (entry) => {
        const sanitized = sanitizeJournalEntry(entry);
        if (user) {
            try {
                await addJournalToFirestore(user.uid, { ...sanitized, date: new Date().toISOString() });
                addToast('Curhat tersimpan di cloud 🍃', 'success');
            } catch {
                addToast('Gagal menyimpan. Coba lagi.', 'error');
            }
        } else {
            const newEntry = { id: Date.now().toString(), date: new Date().toISOString(), ...sanitized };
            const updated = [newEntry, ...journals];
            setJournals(updated); lsSet('glowly_journals', updated);
            addToast('Curhat tersimpan lokal 🍃', 'success');
        }
    };

    const deleteJournal = async (id) => {
        if (user) {
            try {
                await deleteJournalFromFirestore(user.uid, id);
                addToast('Catatan dihapus.', 'info');
            } catch {
                addToast('Gagal menghapus.', 'error');
            }
        } else {
            const updated = journals.filter(j => j.id !== id);
            setJournals(updated); lsSet('glowly_journals', updated);
            addToast('Catatan dihapus.', 'info');
        }
    };

    // ── MOODS ─────────────────────────────────────────────────────────────────
    // mood = string label (e.g. 'Seneng'), note = string
    const addMood = async (mood, note = '') => {
        const entry = {
            mood: mood || 'Biasa',
            note: (note || '').slice(0, 500),
            date: new Date().toISOString(),
        };
        // Optimistic update — immediately show in UI for both user and guest
        const optimisticId = `optimistic_${Date.now()}`;
        const optimisticEntry = { id: optimisticId, ...entry };
        const optimisticUpdate = [optimisticEntry, ...moods];
        setMoods(optimisticUpdate);
        lsSet('glowly_moods', optimisticUpdate);

        if (user) {
            try {
                await addMoodToFirestore(user.uid, entry);
                // Firestore subscription (subscribeToMoods) will overwrite with real data
                addToast('Perasaan kamu valid 🤍', 'success');
            } catch {
                // Rollback optimistic update on failure
                setMoods(moods);
                lsSet('glowly_moods', moods);
                addToast('Gagal menyimpan mood.', 'error');
            }
        } else {
            addToast('Perasaan kamu valid 🤍', 'success');
        }
    };

    // ── SKILLS ────────────────────────────────────────────────────────────────
    // addSkill receives a name string
    const addSkill = async (name) => {
        const sanitizedName = sanitizeSkillName(name);
        if (!sanitizedName) return;
        const colors = ['bg-indigo-500', 'bg-emerald-500', 'bg-amber-500', 'bg-pink-500', 'bg-cyan-500', 'bg-violet-500'];
        const newSkill = {
            name: sanitizedName,
            level: 1,
            xp: 0,
            maxXp: 100,
            color: colors[skills.length % colors.length],
        };
        if (user) {
            try {
                await addSkillToFirestore(user.uid, newSkill);
                addToast('Skill baru ditambahkan! ⚡', 'success');
            } catch {
                addToast('Gagal menambah skill.', 'error');
            }
        } else {
            const withId = { id: Date.now().toString(), ...newSkill };
            const updated = [...skills, withId];
            setSkills(updated); lsSet('glowly_skills', updated);
            addToast('Skill baru ditambahkan! ⚡', 'success');
        }
    };

    // addSkillXp receives (id, amount)
    const addSkillXp = (id, amount) => {
        const updated = skills.map(s => {
            if (s.id !== id) return s;
            let newXp = (s.xp || 0) + amount;
            let newLevel = s.level || 1;
            let newMaxXp = s.maxXp || 100;
            if (newXp >= newMaxXp) {
                newXp -= newMaxXp;
                newLevel += 1;
                newMaxXp = Math.floor(newMaxXp * 1.5);
                addToast(`Level Up! ${s.name} → Lv ${newLevel} 🎉`, 'success');
            } else {
                addToast(`+${amount} XP untuk ${s.name}`, 'info');
            }
            const updated = { ...s, xp: newXp, level: newLevel, maxXp: newMaxXp };
            // Sync to Firestore if logged in
            if (user) { updateSkillInFirestore(user.uid, id, updated).catch(() => { }); }
            return updated;
        });
        setSkills(updated); lsSet('glowly_skills', updated);
    };

    // deleteSkill receives id
    const deleteSkill = async (id) => {
        const updated = skills.filter(s => s.id !== id);
        setSkills(updated); lsSet('glowly_skills', updated);
        if (user) { deleteSkillFromFirestore(user.uid, id).catch(() => { }); }
        addToast('Skill dihapus.', 'info');
    };

    // ── AREAS (Arah Hidup) ────────────────────────────────────────────────────
    // updateArea receives (id, value) — called when slider moves
    const updateArea = (id, value) => {
        const updated = areas.map(a => a.id === id ? { ...a, value } : a);
        setAreas(updated); lsSet('glowly_arah', updated);
        // Sync to Firestore
        if (user) { updateAreaInFirestore(user.uid, id, { value }).catch(() => { }); }
    };

    // updateAreaConfig receives array of areas — called when saving edit mode
    const updateAreaConfig = (newAreas) => {
        setAreas(newAreas); lsSet('glowly_arah', newAreas);
        if (user) {
            newAreas.forEach(a => {
                updateAreaInFirestore(user.uid, a.id, { label: sanitizeAreaLabel(a.label), value: a.value, color: a.color }).catch(() => { });
            });
        }
        addToast('Kategori Arah Hidup disimpan.', 'success');
    };

    // deleteArea receives id — removes area from list
    const deleteArea = async (id) => {
        if (areas.length <= 1) return addToast('Minimal 1 area harus ada.', 'warning');
        const updated = areas.filter(a => a.id !== id);
        setAreas(updated); lsSet('glowly_arah', updated);
        if (user) { deleteAreaFromFirestore(user.uid, id).catch(() => { }); }
        addToast('Area dihapus.', 'info');
    };

    // ── CAREER TASKS ──────────────────────────────────────────────────────────
    // addCareerTask receives text + optional theme
    const addCareerTask = async (text, theme = 'general') => {
        const sanitized = sanitizeTaskText(text);
        if (!sanitized) return;
        const newTask = { text: sanitized, status: 'todo', theme, subtasks: [], date: new Date().toISOString() };
        if (user) {
            try {
                await addCareerTaskToFirestore(user.uid, newTask);
                addToast('Rencana ditambahkan 🚀', 'success');
            } catch {
                addToast('Gagal menambah rencana.', 'error');
            }
        } else {
            const withId = { id: Date.now().toString(), ...newTask };
            const updated = [...careerTasks, withId];
            setCareerTasks(updated); lsSet('glowly_career', updated);
            addToast('Rencana ditambahkan 🚀', 'success');
        }
    };

    // updateCareerTaskData — general updater for any fields
    const updateCareerTaskData = async (id, data) => {
        const updated = careerTasks.map(t => t.id === id ? { ...t, ...data } : t);
        setCareerTasks(updated); lsSet('glowly_career', updated);
        if (user) { updateCareerTaskInFirestore(user.uid, id, data).catch(() => { }); }
    };

    // updateCareerTask receives (id, newStatus) — shortcut for status change
    const updateCareerTask = async (id, newStatus) => {
        await updateCareerTaskData(id, { status: newStatus });
    };

    // deleteCareerTask receives id
    const deleteCareerTask = async (id) => {
        const updated = careerTasks.filter(t => t.id !== id);
        setCareerTasks(updated); lsSet('glowly_career', updated);
        if (user) { deleteCareerTaskFromFirestore(user.uid, id).catch(() => { }); }
        addToast('Rencana dihapus.', 'info');
    };

    // ── AUTH ──────────────────────────────────────────────────────────────────
    const loginWithGoogle = async () => {
        setLoading(true);
        try {
            await signInWithPopup(auth, googleProvider);
            return true;
        } catch (error) {
            if (error.code !== 'auth/popup-closed-by-user') {
                addToast(`Login gagal: ${error.message}`, 'error');
            }
            return false;
        } finally { setLoading(false); }
    };

    const registerWithEmail = async (email, password, name) => {
        setLoading(true);
        try {
            const cred = await createUserWithEmailAndPassword(auth, email, password);
            await updateProfile(cred.user, { displayName: name });
            await sendEmailVerification(cred.user);
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message, code: error.code };
        } finally { setLoading(false); }
    };

    const loginWithEmail = async (email, password) => {
        setLoading(true);
        try {
            await signInWithEmailAndPassword(auth, email, password);
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message, code: error.code };
        } finally { setLoading(false); }
    };

    const resetPassword = async (email) => {
        try {
            await sendPasswordResetEmail(auth, email);
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    };

    const resendVerificationEmail = async () => {
        if (!user) return { success: false };
        try {
            await sendEmailVerification(user);
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    };

    const logout = async () => {
        try {
            await signOut(auth);
            setUser(null);
            setJournals([]); setMoods([]); setSkills([]); setAreas([]); setCareerTasks([]);
            return true;
        } catch { return false; }
    };

    // ── Provider ──────────────────────────────────────────────────────────────
    return (
        <GlowlyContext.Provider value={{
            // State
            user, loading, journals, moods, skills, areas, careerTasks, toasts,
            // Auth
            loginWithGoogle, registerWithEmail, loginWithEmail, logout, resetPassword, resendVerificationEmail,
            // Journals
            addJournal, deleteJournal,
            // Moods
            addMood,
            // Skills
            addSkill, addSkillXp, deleteSkill,
            // Areas
            updateArea, updateAreaConfig, deleteArea,
            // Career
            addCareerTask, updateCareerTask, updateCareerTaskData, deleteCareerTask,
            // Toast
            addToast, removeToast,
        }}>
            {children}
        </GlowlyContext.Provider>
    );
};
