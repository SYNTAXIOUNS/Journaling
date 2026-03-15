import React from 'react';
import { useGlowly } from '../context/GlowlyContext';
import {
    calculateMoodTrend,
    getJournalStreak,
    getJournalFrequency,
    getMostActiveAreas,
    getSkillProgress,
    getMoodDistribution
} from '../utils/analytics';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Flame, BookOpen, Target, Award } from 'lucide-react';

const Analytics = () => {
    const { journals, moods, skills, areas } = useGlowly();

    // Calculate analytics
    const moodTrend = calculateMoodTrend(moods);
    const journalStreak = getJournalStreak(journals);
    const journalFrequency = getJournalFrequency(journals);
    const topAreas = getMostActiveAreas(areas);
    const skillProgress = getSkillProgress(skills);
    const moodDist = getMoodDistribution(moods);

    const COLORS = ['#4f46e5', '#7c3aed', '#ec4899', '#f59e0b', '#10b981'];

    return (
        <section className="page glass soft rounded-3xl border border-slate-200 p-6 lg:p-8">
            <h1 className="text-3xl font-black text-slate-900 mb-2">Analytics</h1>
            <p className="text-slate-600 mb-8">Insights dari perjalanan kamu.</p>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {/* Streak */}
                <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-xl border border-orange-200">
                    <Flame className="w-6 h-6 text-orange-600 mb-2" />
                    <p className="text-2xl font-black text-orange-900">{journalStreak}</p>
                    <p className="text-sm text-orange-700">Hari Streak</p>
                </div>

                {/* Total Journals */}
                <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 p-4 rounded-xl border border-indigo-200">
                    <BookOpen className="w-6 h-6 text-indigo-600 mb-2" />
                    <p className="text-2xl font-black text-indigo-900">{journals.length}</p>
                    <p className="text-sm text-indigo-700">Total Curhat</p>
                </div>

                {/* Total Moods */}
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-xl border border-purple-200">
                    <TrendingUp className="w-6 h-6 text-purple-600 mb-2" />
                    <p className="text-2xl font-black text-purple-900">{moods.length}</p>
                    <p className="text-sm text-purple-700">Mood Tracked</p>
                </div>

                {/* Avg Skill Level */}
                <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-xl border border-green-200">
                    <Award className="w-6 h-6 text-green-600 mb-2" />
                    <p className="text-2xl font-black text-green-900">{skillProgress.avgLevel}</p>
                    <p className="text-sm text-green-700">Avg Skill Level</p>
                </div>
            </div>

            {/* Charts */}
            <div className="space-y-6">
                {/* Mood Trend */}
                {moodTrend.length > 0 && (
                    <div className="bg-white/50 p-6 rounded-xl border border-slate-200">
                        <h2 className="text-xl font-bold text-slate-900 mb-4">Mood Trend (14 Hari)</h2>
                        <ResponsiveContainer width="100%" height={250}>
                            <LineChart data={moodTrend}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis dataKey="date" stroke="#64748b" style={{ fontSize: 12 }} />
                                <YAxis domain={[0, 5]} stroke="#64748b" style={{ fontSize: 12 }} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                                    labelStyle={{ color: '#0f172a', fontWeight: 'bold' }}
                                />
                                <Line type="monotone" dataKey="score" stroke="#4f46e5" strokeWidth={3} dot={{ fill: '#4f46e5', r: 4 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                )}

                {/* Journal Frequency */}
                {journalFrequency.length > 0 && (
                    <div className="bg-white/50 p-6 rounded-xl border border-slate-200">
                        <h2 className="text-xl font-bold text-slate-900 mb-4">Journal Frequency (4 Minggu)</h2>
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={journalFrequency}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                                <XAxis dataKey="week" stroke="#64748b" style={{ fontSize: 12 }} />
                                <YAxis stroke="#64748b" style={{ fontSize: 12 }} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }}
                                    labelStyle={{ color: '#0f172a', fontWeight: 'bold' }}
                                />
                                <Bar dataKey="count" fill="#7c3aed" radius={[8, 8, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}

                <div className="grid lg:grid-cols-2 gap-6">
                    {/* Mood Distribution */}
                    {moodDist.length > 0 && (
                        <div className="bg-white/50 p-6 rounded-xl border border-slate-200">
                            <h2 className="text-xl font-bold text-slate-900 mb-4">Mood Distribution</h2>
                            <div className="space-y-3">
                                {moodDist.map((item, index) => (
                                    <div key={index} className="flex items-center gap-3">
                                        <span className="text-2xl">{item.mood}</span>
                                        <div className="flex-1 bg-slate-100 rounded-full h-3 overflow-hidden">
                                            <div
                                                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all"
                                                style={{ width: `${item.percentage}%` }}
                                            />
                                        </div>
                                        <span className="text-sm font-semibold text-slate-700 w-12 text-right">{item.percentage}%</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Top Life Areas */}
                    {topAreas.length > 0 && (
                        <div className="bg-white/50 p-6 rounded-xl border border-slate-200">
                            <h2 className="text-xl font-bold text-slate-900 mb-4">Top Life Areas</h2>
                            <div className="space-y-3">
                                {topAreas.map((area, index) => (
                                    <div key={index} className="flex items-center gap-3">
                                        <Target className="w-5 h-5 text-indigo-600" />
                                        <div className="flex-1">
                                            <p className="font-semibold text-slate-900">{area.label}</p>
                                            <div className="bg-slate-100 rounded-full h-2 overflow-hidden mt-1">
                                                <div
                                                    className="h-full bg-indigo-600 rounded-full"
                                                    style={{ width: `${area.value}%` }}
                                                />
                                            </div>
                                        </div>
                                        <span className="text-sm font-semibold text-slate-700">{area.value}%</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Empty State */}
            {journals.length === 0 && moods.length === 0 && (
                <div className="text-center py-12">
                    <TrendingUp className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                    <p className="text-slate-600 font-medium">Belum ada data untuk ditampilkan.</p>
                    <p className="text-sm text-slate-500 mt-2">Mulai journaling dan tracking mood untuk melihat insights!</p>
                </div>
            )}
        </section>
    );
};

export default Analytics;
