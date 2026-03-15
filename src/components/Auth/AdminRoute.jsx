import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGlowly } from '../../context/GlowlyContext';

const AdminRoute = ({ children }) => {
    const { user } = useGlowly();
    const [isAdmin, setIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const checkAdmin = async () => {
            if (!user) {
                navigate('/admin/login');
                return;
            }

            try {
                // Check admin claims
                const tokenResult = await user.getIdTokenResult();
                const admin = !!tokenResult.claims.admin;
                setIsAdmin(admin);

                if (!admin) {
                    // Log unauthorized access attempt
                    const { logAdminAuditEvent, AdminAuditEventType } = await import('../../services/adminAudit');
                    await logAdminAuditEvent({
                        adminId: user.uid,
                        adminEmail: user.email,
                        action: AdminAuditEventType.UNAUTHORIZED_ACCESS,
                        metadata: {
                            reason: 'User without admin claims attempted to access admin area',
                        },
                    });
                    navigate('/app/home');
                }

                // Check session timeout (30 minutes)
                const lastActivity = localStorage.getItem('admin_last_activity');
                const now = Date.now();
                const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes

                if (lastActivity && (now - parseInt(lastActivity)) > SESSION_TIMEOUT) {
                    // Session expired
                    const { logAdminAuditEvent, AdminAuditEventType } = await import('../../services/adminAudit');
                    await logAdminAuditEvent({
                        adminId: user.uid,
                        adminEmail: user.email,
                        action: AdminAuditEventType.SESSION_TIMEOUT,
                    });
                    localStorage.removeItem('admin_last_activity');
                    navigate('/admin/login');
                    return;
                }

                // Update last activity
                localStorage.setItem('admin_last_activity', now.toString());
            } catch (error) {
                console.error('Error checking admin status:', error);
                navigate('/admin/login');
            } finally {
                setLoading(false);
            }
        };

        checkAdmin();
    }, [user, navigate]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-indigo-200 border-t-indigo-600 mb-4"></div>
                    <p className="text-slate-600">Checking admin access...</p>
                </div>
            </div>
        );
    }

    if (!isAdmin) {
        return null;
    }

    return children;
};

export default AdminRoute;
