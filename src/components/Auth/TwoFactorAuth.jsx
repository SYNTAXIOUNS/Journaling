import React, { useState, useEffect } from 'react';
import { authenticator } from 'otplib';
import QRCode from 'qrcode';
import { Shield, Copy, CheckCircle, AlertCircle } from 'lucide-react';

/**
 * Two-Factor Authentication Component
 * Provides TOTP-based 2FA setup and verification
 */

const TwoFactorAuth = ({ user, onVerified, onCancel }) => {
    const [mode, setMode] = useState('setup'); // 'setup' or 'verify'
    const [secret, setSecret] = useState('');
    const [qrCodeUrl, setQrCodeUrl] = useState('');
    const [token, setToken] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [backupCodes, setBackupCodes] = useState([]);

    useEffect(() => {
        if (mode === 'setup') {
            generateSecret();
        }
    }, [mode]);

    const generateSecret = async () => {
        // Generate a new secret
        const newSecret = authenticator.generateSecret();
        setSecret(newSecret);

        // Generate QR code
        const otpauth = authenticator.keyuri(
            user.email,
            'Glowly Admin',
            newSecret
        );

        try {
            const qrUrl = await QRCode.toDataURL(otpauth);
            setQrCodeUrl(qrUrl);
        } catch (err) {
            console.error('Error generating QR code:', err);
            setError('Failed to generate QR code');
        }

        // Generate backup codes
        const codes = Array.from({ length: 10 }, () =>
            Math.random().toString(36).substring(2, 10).toUpperCase()
        );
        setBackupCodes(codes);
    };

    const handleVerify = () => {
        try {
            const isValid = authenticator.verify({
                token,
                secret,
            });

            if (isValid) {
                setSuccess(true);
                setError('');
                // Save secret to user profile (you'll need to implement this)
                setTimeout(() => {
                    onVerified({ secret, backupCodes });
                }, 1500);
            } else {
                setError('Invalid code. Please try again.');
            }
        } catch (err) {
            setError('Verification failed. Please try again.');
        }
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
    };

    if (mode === 'setup') {
        return (
            <div className="bg-white rounded-2xl p-6 max-w-md w-full">
                <div className="flex items-center gap-3 mb-6">
                    <Shield className="w-8 h-8 text-indigo-600" />
                    <h2 className="text-2xl font-bold text-slate-900">Setup 2FA</h2>
                </div>

                <div className="space-y-6">
                    <div>
                        <p className="text-sm text-slate-600 mb-4">
                            Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.)
                        </p>
                        {qrCodeUrl && (
                            <div className="flex justify-center mb-4">
                                <img src={qrCodeUrl} alt="QR Code" className="w-48 h-48" />
                            </div>
                        )}
                    </div>

                    <div>
                        <p className="text-sm font-semibold text-slate-700 mb-2">Or enter this code manually:</p>
                        <div className="flex items-center gap-2">
                            <code className="flex-1 px-3 py-2 bg-slate-100 rounded-lg font-mono text-sm">
                                {secret}
                            </code>
                            <button
                                onClick={() => copyToClipboard(secret)}
                                className="p-2 bg-indigo-100 hover:bg-indigo-200 rounded-lg transition-colors"
                            >
                                <Copy className="w-4 h-4 text-indigo-600" />
                            </button>
                        </div>
                    </div>

                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                        <p className="text-sm font-semibold text-yellow-900 mb-2">Backup Codes</p>
                        <p className="text-xs text-yellow-700 mb-3">
                            Save these codes in a safe place. You can use them to access your account if you lose your device.
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                            {backupCodes.map((code, idx) => (
                                <code key={idx} className="text-xs bg-white px-2 py-1 rounded font-mono">
                                    {code}
                                </code>
                            ))}
                        </div>
                    </div>

                    <button
                        onClick={() => setMode('verify')}
                        className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-colors"
                    >
                        Continue to Verification
                    </button>

                    <button
                        onClick={onCancel}
                        className="w-full py-2 text-slate-600 hover:text-slate-900 font-medium"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-2xl p-6 max-w-md w-full">
            <div className="flex items-center gap-3 mb-6">
                <Shield className="w-8 h-8 text-indigo-600" />
                <h2 className="text-2xl font-bold text-slate-900">Verify 2FA</h2>
            </div>

            <div className="space-y-4">
                <div>
                    <p className="text-sm text-slate-600 mb-4">
                        Enter the 6-digit code from your authenticator app
                    </p>
                    <input
                        type="text"
                        value={token}
                        onChange={(e) => setToken(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="000000"
                        className="w-full px-4 py-3 border border-slate-300 rounded-lg text-center text-2xl font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        maxLength={6}
                    />
                </div>

                {error && (
                    <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <AlertCircle className="w-5 h-5 text-red-600" />
                        <p className="text-sm text-red-700">{error}</p>
                    </div>
                )}

                {success && (
                    <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                        <CheckCircle className="w-5 h-5 text-green-600" />
                        <p className="text-sm text-green-700">2FA enabled successfully!</p>
                    </div>
                )}

                <button
                    onClick={handleVerify}
                    disabled={token.length !== 6 || success}
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Verify & Enable 2FA
                </button>

                <button
                    onClick={() => setMode('setup')}
                    className="w-full py-2 text-slate-600 hover:text-slate-900 font-medium"
                >
                    Back to Setup
                </button>
            </div>
        </div>
    );
};

export default TwoFactorAuth;
