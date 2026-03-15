import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Upload, LogOut, User, Palette } from 'lucide-react';
import { useGlowly } from '../context/GlowlyContext';
import { useTheme, THEMES } from '../context/ThemeContext';
import { exportUserData, importUserData, exportLocalData } from '../services/dataExport';

const Settings = () => {
    const navigate = useNavigate();
    const { user, logout } = useGlowly();
    const { currentTheme, changeTheme } = useTheme();
    const [importing, setImporting] = useState(false);
    const [exporting, setExporting] = useState(false);
    const [message, setMessage] = useState('');

    const handleExport = async () => {
        setExporting(true);
        setMessage('');

        try {
            const result = user
                ? await exportUserData(user.uid)
                : exportLocalData();

            setMessage(result.message);
        } catch (error) {
            setMessage('Gagal export data.');
        } finally {
            setExporting(false);
        }
    };

    const handleImport = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!user) {
            setMessage('Login dulu untuk import data.');
            return;
        }

        setImporting(true);
        setMessage('');

        try {
            const result = await importUserData(user.uid, file);
            setMessage(result.message);
        } catch (error) {
            setMessage('Gagal import data.');
        } finally {
            setImporting(false);
            e.target.value = ''; // Reset file input
        }
    };

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    const handleThemeChange = async (themeName) => {
        await changeTheme(themeName);
        setMessage(`Theme changed to ${THEMES[themeName].name} ${THEMES[themeName].emoji}`);
        setTimeout(() => setMessage(''), 2000);
    };

    return (
        <section className="page glass soft rounded-3xl border border-slate-200 p-6 lg:p-8">
            <h1 className="text-3xl font-black text-slate-900 mb-2">Pengaturan</h1>
            <p className="text-slate-600 mb-6">Kelola akun dan data kamu.</p>

            {/* User Info */}
            {user && (
                <div className="mb-8 p-4 bg-white/50 rounded-xl border border-slate-200">
                    <div className="flex items-center gap-3">
                        {user.photoURL ? (
                            <img src={user.photoURL} alt={user.displayName} className="w-12 h-12 rounded-full" />
                        ) : (
                            <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center">
                                <User className="w-6 h-6 text-indigo-600" />
                            </div>
                        )}
                        <div>
                            <p className="font-semibold text-slate-900">{user.displayName}</p>
                            <p className="text-sm text-slate-600">{user.email}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Theme Selector */}
            <div className="mb-8">
                <div className="flex items-center gap-2 mb-4">
                    <Palette className="w-5 h-5 text-slate-700" />
                    <h2 className="text-lg font-bold text-slate-900">Appearance</h2>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                    {Object.entries(THEMES).map(([key, theme]) => (
                        <button
                            key={key}
                            onClick={() => handleThemeChange(key)}
                            className={`p-4 rounded-xl border text-center transition-all ${currentTheme === key
                                ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-500'
                                : 'border-slate-200 hover:bg-slate-50'
                                }`}
                        >
                            <div className="text-3xl mb-2">{theme.emoji}</div>
                            <div className="font-medium text-sm text-slate-900">{theme.name}</div>
                            <div className="flex gap-1 mt-2 justify-center">
                                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: theme.colors.primary }} />
                                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: theme.colors.accent }} />
                                <div className="w-3 h-3 rounded-full border border-slate-200" style={{ backgroundColor: theme.colors.bg }} />
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Data Management */}
            <div className="space-y-4 mb-8">
                <h2 className="text-xl font-bold text-slate-900">Kelola Data</h2>

                {/* Export */}
                <button
                    onClick={handleExport}
                    disabled={exporting}
                    className="w-full flex items-center gap-3 p-4 bg-white hover:bg-indigo-50 border border-slate-200 rounded-xl transition-colors disabled:opacity-50"
                >
                    <Download className="w-5 h-5 text-indigo-600" />
                    <div className="text-left flex-1">
                        <p className="font-semibold text-slate-900">Export Data</p>
                        <p className="text-sm text-slate-600">Backup semua data kamu ke file JSON</p>
                    </div>
                    {exporting && <span className="text-sm text-indigo-600">Exporting...</span>}
                </button>

                {/* Import */}
                <label className="w-full flex items-center gap-3 p-4 bg-white hover:bg-indigo-50 border border-slate-200 rounded-xl transition-colors cursor-pointer">
                    <Upload className="w-5 h-5 text-indigo-600" />
                    <div className="text-left flex-1">
                        <p className="font-semibold text-slate-900">Import Data</p>
                        <p className="text-sm text-slate-600">Restore data dari file backup</p>
                    </div>
                    {importing && <span className="text-sm text-indigo-600">Importing...</span>}
                    <input
                        type="file"
                        accept=".json"
                        onChange={handleImport}
                        disabled={importing || !user}
                        className="hidden"
                    />
                </label>

                {message && (
                    <div className={`p-3 rounded-lg ${message.includes('berhasil') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                        {message}
                    </div>
                )}
            </div>

            {/* Logout */}
            {user && (
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 p-4 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl transition-colors text-red-700"
                >
                    <LogOut className="w-5 h-5" />
                    <div className="text-left flex-1">
                        <p className="font-semibold">Logout</p>
                        <p className="text-sm">Keluar dari akun</p>
                    </div>
                </button>
            )}
        </section>
    );
};

export default Settings;
