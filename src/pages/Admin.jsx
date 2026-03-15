import React, { useState, useEffect } from 'react';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { Users, Activity, FileText, Heart, TrendingUp, Shield, UserX, UserCheck } from 'lucide-react';
import { useGlowly } from '../context/GlowlyContext';
import { logUserManagementAction, logAdminAuditEvent, AdminAuditEventType } from '../services/adminAudit';

const Admin = () => {
    const { user } = useGlowly();
    const [users, setUsers] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedUser, setSelectedUser] = useState(null);
    const [userStats, setUserStats] = useState(null);
    const functions = getFunctions();

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setLoading(true);
        try {
            const [usersResult, statsResult] = await Promise.all([
                httpsCallable(functions, 'getAllUsers')(),
                httpsCallable(functions, 'getAppStats')()
            ]);

            setUsers(usersResult.data.users);
            setStats(statsResult.data);

            // Log viewing all users and stats
            await logAdminAuditEvent({
                adminId: user?.uid,
                adminEmail: user?.email,
                action: AdminAuditEventType.VIEW_ALL_USERS,
            });
            await logAdminAuditEvent({
                adminId: user?.uid,
                adminEmail: user?.email,
                action: AdminAuditEventType.VIEW_APP_STATS,
            });
        } catch (error) {
            console.error('Error loading admin data:', error);
            alert('Error loading data: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleViewUser = async (userId) => {
        try {
            const result = await httpsCallable(functions, 'getUserStats')({ userId });
            setUserStats(result.data);
            setSelectedUser(users.find(u => u.uid === userId));

            // Log viewing user details
            await logUserManagementAction(
                user?.uid,
                user?.email,
                AdminAuditEventType.VIEW_USER_STATS,
                userId
            );
        } catch (error) {
            console.error('Error loading user stats:', error);
            alert('Error loading user stats: ' + error.message);
        }
    };

    const handleDisableUser = async (userId) => {
        if (!confirm('Are you sure you want to disable this user?')) return;

        try {
            await httpsCallable(functions, 'disableUser')({ userId });

            // Log disabling user
            await logUserManagementAction(
                user?.uid,
                user?.email,
                AdminAuditEventType.DISABLE_USER,
                userId,
                { reason: 'Admin action' }
            );

            alert('User disabled successfully');
            loadData();
        } catch (error) {
            console.error('Error disabling user:', error);
            alert('Error disabling user: ' + error.message);
        }
    };

    const handleEnableUser = async (userId) => {
        try {
            await httpsCallable(functions, 'enableUser')({ userId });

            // Log enabling user
            await logUserManagementAction(
                user?.uid,
                user?.email,
                AdminAuditEventType.ENABLE_USER,
                userId,
                { reason: 'Admin action' }
            );

            alert('User enabled successfully');
            loadData();
        } catch (error) {
            console.error('Error enabling user:', error);
            alert('Error enabling user: ' + error.message);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-indigo-200 border-t-indigo-600 mb-4"></div>
                    <p className="text-slate-600">Loading admin dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <section className="page glass soft rounded-3xl border border-slate-200 p-6 lg:p-8">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 mb-2">Admin Dashboard</h1>
                    <p className="text-slate-600">Manage users and monitor app activity</p>
                </div>
                <Shield className="w-12 h-12 text-indigo-600" />
            </div>

            {/* Stats Cards */}
            {stats && (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 p-4 rounded-xl border border-indigo-200">
                        <Users className="w-6 h-6 text-indigo-600 mb-2" />
                        <p className="text-2xl font-black text-indigo-900">{stats.totalUsers}</p>
                        <p className="text-sm text-indigo-700">Total Users</p>
                    </div>

                    <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-xl border border-green-200">
                        <Activity className="w-6 h-6 text-green-600 mb-2" />
                        <p className="text-2xl font-black text-green-900">{stats.activeUsers}</p>
                        <p className="text-sm text-green-700">Active (7d)</p>
                    </div>

                    <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-xl border border-purple-200">
                        <FileText className="w-6 h-6 text-purple-600 mb-2" />
                        <p className="text-2xl font-black text-purple-900">{stats.totalJournals}</p>
                        <p className="text-sm text-purple-700">Total Journals</p>
                    </div>

                    <div className="bg-gradient-to-br from-pink-50 to-pink-100 p-4 rounded-xl border border-pink-200">
                        <Heart className="w-6 h-6 text-pink-600 mb-2" />
                        <p className="text-2xl font-black text-pink-900">{stats.totalMoods}</p>
                        <p className="text-sm text-pink-700">Total Moods</p>
                    </div>
                </div>
            )}

            {/* User List */}
            <div className="bg-white/50 rounded-xl border border-slate-200 overflow-hidden">
                <div className="p-4 border-b border-slate-200 bg-slate-50">
                    <h2 className="text-xl font-bold text-slate-900">All Users ({users.length})</h2>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">User</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Email</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Journals</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Moods</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Last Sign In</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Status</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            {users.map(user => (
                                <tr key={user.uid} className="hover:bg-slate-50">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            {user.photoURL ? (
                                                <img src={user.photoURL} alt={user.displayName} className="w-8 h-8 rounded-full" />
                                            ) : (
                                                <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
                                                    <span className="text-indigo-600 font-semibold text-sm">
                                                        {user.displayName?.charAt(0) || '?'}
                                                    </span>
                                                </div>
                                            )}
                                            <span className="font-medium text-slate-900">{user.displayName}</span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-sm text-slate-600">{user.email}</td>
                                    <td className="px-4 py-3 text-sm text-slate-600">{user.journalCount}</td>
                                    <td className="px-4 py-3 text-sm text-slate-600">{user.moodCount}</td>
                                    <td className="px-4 py-3 text-sm text-slate-600">
                                        {new Date(user.lastSignIn).toLocaleDateString('id-ID')}
                                    </td>
                                    <td className="px-4 py-3">
                                        {user.disabled ? (
                                            <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-semibold rounded">
                                                Disabled
                                            </span>
                                        ) : (
                                            <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded">
                                                Active
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleViewUser(user.uid)}
                                                className="px-3 py-1 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 text-xs font-semibold rounded transition-colors"
                                            >
                                                View
                                            </button>
                                            {user.disabled ? (
                                                <button
                                                    onClick={() => handleEnableUser(user.uid)}
                                                    className="px-3 py-1 bg-green-100 hover:bg-green-200 text-green-700 text-xs font-semibold rounded transition-colors flex items-center gap-1"
                                                >
                                                    <UserCheck className="w-3 h-3" />
                                                    Enable
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={() => handleDisableUser(user.uid)}
                                                    className="px-3 py-1 bg-red-100 hover:bg-red-200 text-red-700 text-xs font-semibold rounded transition-colors flex items-center gap-1"
                                                >
                                                    <UserX className="w-3 h-3" />
                                                    Disable
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* User Details Modal */}
            {selectedUser && userStats && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedUser(null)}>
                    <div className="bg-white rounded-2xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center gap-4 mb-6">
                            {selectedUser.photoURL ? (
                                <img src={selectedUser.photoURL} alt={selectedUser.displayName} className="w-16 h-16 rounded-full" />
                            ) : (
                                <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center">
                                    <span className="text-indigo-600 font-bold text-2xl">
                                        {selectedUser.displayName?.charAt(0) || '?'}
                                    </span>
                                </div>
                            )}
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900">{selectedUser.displayName}</h2>
                                <p className="text-slate-600">{selectedUser.email}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-6">
                            <div className="bg-indigo-50 p-4 rounded-xl">
                                <p className="text-sm text-indigo-700 mb-1">Journals</p>
                                <p className="text-2xl font-bold text-indigo-900">{userStats.journalCount}</p>
                            </div>
                            <div className="bg-purple-50 p-4 rounded-xl">
                                <p className="text-sm text-purple-700 mb-1">Moods</p>
                                <p className="text-2xl font-bold text-purple-900">{userStats.moodCount}</p>
                            </div>
                            <div className="bg-green-50 p-4 rounded-xl">
                                <p className="text-sm text-green-700 mb-1">Skills</p>
                                <p className="text-2xl font-bold text-green-900">{userStats.skillCount}</p>
                            </div>
                            <div className="bg-orange-50 p-4 rounded-xl">
                                <p className="text-sm text-orange-700 mb-1">Career Tasks</p>
                                <p className="text-2xl font-bold text-orange-900">{userStats.careerTaskCount}</p>
                            </div>
                        </div>

                        <div className="mb-6">
                            <h3 className="text-lg font-bold text-slate-900 mb-3">Recent Activity</h3>
                            <div className="space-y-2">
                                {userStats.recentLogs.map(log => (
                                    <div key={log.id} className="bg-slate-50 p-3 rounded-lg">
                                        <div className="flex justify-between items-start">
                                            <span className="font-semibold text-slate-900">{log.event}</span>
                                            <span className="text-xs text-slate-500">
                                                {new Date(log.timestamp).toLocaleString('id-ID')}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <button
                            onClick={() => setSelectedUser(null)}
                            className="w-full px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-900 font-semibold rounded-lg transition-colors"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
};

export default Admin;
