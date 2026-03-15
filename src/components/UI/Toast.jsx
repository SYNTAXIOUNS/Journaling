import React, { useEffect } from 'react';
import { X, CheckCircle, Info, AlertTriangle, AlertCircle } from 'lucide-react';
import { useGlowly } from '../../context/GlowlyContext';

const ToastItem = ({ id, message, type, onClose }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose(id);
        }, 4000); // Increased to 4s for better readability
        return () => clearTimeout(timer);
    }, [id, onClose]);

    const config = {
        success: {
            icon: <CheckCircle size={20} className="text-emerald-500" />,
            bg: 'bg-emerald-50',
            border: 'border-emerald-200',
            text: 'text-emerald-900',
            ring: 'ring-emerald-500/20'
        },
        info: {
            icon: <Info size={20} className="text-blue-500" />,
            bg: 'bg-blue-50',
            border: 'border-blue-200',
            text: 'text-blue-900',
            ring: 'ring-blue-500/20'
        },
        warning: {
            icon: <AlertTriangle size={20} className="text-amber-500" />,
            bg: 'bg-amber-50',
            border: 'border-amber-200',
            text: 'text-amber-900',
            ring: 'ring-amber-500/20'
        },
        error: {
            icon: <AlertCircle size={20} className="text-rose-500" />,
            bg: 'bg-rose-50',
            border: 'border-rose-200',
            text: 'text-rose-900',
            ring: 'ring-rose-500/20'
        }
    };

    const currentConfig = config[type] || config.success;

    return (
        <div
            className={`flex items-center gap-3 ${currentConfig.bg} backdrop-blur-md shadow-xl border ${currentConfig.border} pl-4 pr-2 py-3.5 rounded-2xl animate-slide-in-right mb-3 min-w-[320px] max-w-md ring-4 ${currentConfig.ring} hover:scale-105 transition-transform duration-200`}
        >
            <div className="shrink-0">
                {currentConfig.icon}
            </div>
            <p className={`text-sm font-medium ${currentConfig.text} flex-1 leading-relaxed`}>
                {message}
            </p>
            <button
                onClick={() => onClose(id)}
                className={`p-1.5 hover:bg-white/50 rounded-full ${currentConfig.text} hover:scale-110 transition-all shrink-0`}
            >
                <X size={16} />
            </button>
        </div>
    );
};

export const ToastContainer = () => {
    const { toasts, removeToast } = useGlowly();

    if (toasts.length === 0) return null;

    return (
        <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end pointer-events-none">
            <div className="pointer-events-auto">
                {toasts.map(toast => (
                    <ToastItem key={toast.id} {...toast} onClose={removeToast} />
                ))}
            </div>
        </div>
    );
};
