import React, { createContext, useContext, useState, useEffect } from 'react';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useGlowly } from './GlowlyContext';

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

// Theme presets
export const THEMES = {
    light: {
        name: 'Light',
        emoji: '☀️',
        colors: {
            bg: '#ffffff',
            bgSecondary: '#f8fafc',
            text: '#0f172a',
            textSecondary: '#64748b',
            primary: '#4f46e5',
            accent: '#ec4899',
            border: '#e2e8f0',
            glass: 'rgba(255, 255, 255, 0.7)'
        }
    },
    dark: {
        name: 'Dark',
        emoji: '🌙',
        colors: {
            bg: '#0f172a',
            bgSecondary: '#1e293b',
            text: '#f1f5f9',
            textSecondary: '#94a3b8',
            primary: '#818cf8',
            accent: '#f472b6',
            border: '#334155',
            glass: 'rgba(15, 23, 42, 0.7)'
        }
    },
    pastel: {
        name: 'Pastel',
        emoji: '🌸',
        colors: {
            bg: '#fdf2f8',
            bgSecondary: '#fae8ff',
            text: '#831843',
            textSecondary: '#a855f7',
            primary: '#c084fc',
            accent: '#f9a8d4',
            border: '#f0abfc',
            glass: 'rgba(253, 242, 248, 0.7)'
        }
    },
    vibrant: {
        name: 'Vibrant',
        emoji: '🎨',
        colors: {
            bg: '#fff7ed',
            bgSecondary: '#ffedd5',
            text: '#7c2d12',
            textSecondary: '#ea580c',
            primary: '#f97316',
            accent: '#facc15',
            border: '#fed7aa',
            glass: 'rgba(255, 247, 237, 0.7)'
        }
    },
    calm: {
        name: 'Calm',
        emoji: '🌊',
        colors: {
            bg: '#ecfeff',
            bgSecondary: '#cffafe',
            text: '#164e63',
            textSecondary: '#0891b2',
            primary: '#06b6d4',
            accent: '#3b82f6',
            border: '#a5f3fc',
            glass: 'rgba(236, 254, 255, 0.7)'
        }
    }
};

export const ThemeProvider = ({ children }) => {
    const { user } = useGlowly();
    const [currentTheme, setCurrentTheme] = useState('light');
    const [loading, setLoading] = useState(true);

    // Load theme from Firestore on mount
    useEffect(() => {
        const loadTheme = async () => {
            if (!user) {
                setLoading(false);
                return;
            }

            try {
                const userDoc = await getDoc(doc(db, 'users', user.uid));
                if (userDoc.exists() && userDoc.data().theme) {
                    setCurrentTheme(userDoc.data().theme);
                }
            } catch (error) {
                console.error('Error loading theme:', error);
            } finally {
                setLoading(false);
            }
        };

        loadTheme();
    }, [user]);

    // Apply theme CSS variables
    useEffect(() => {
        const theme = THEMES[currentTheme];
        if (!theme) return;

        const root = document.documentElement;
        Object.entries(theme.colors).forEach(([key, value]) => {
            root.style.setProperty(`--color-${key}`, value);
        });

        // Add theme class to body
        document.body.className = `theme-${currentTheme}`;
    }, [currentTheme]);

    // Save theme to Firestore
    const changeTheme = async (themeName) => {
        setCurrentTheme(themeName);

        if (user) {
            try {
                await setDoc(doc(db, 'users', user.uid), {
                    theme: themeName,
                    updatedAt: new Date()
                }, { merge: true });
            } catch (error) {
                console.error('Error saving theme:', error);
            }
        }
    };

    const value = {
        currentTheme,
        theme: THEMES[currentTheme],
        changeTheme,
        themes: THEMES,
        loading
    };

    return (
        <ThemeContext.Provider value={value}>
            {children}
        </ThemeContext.Provider>
    );
};
