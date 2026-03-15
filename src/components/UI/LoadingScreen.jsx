import React from 'react';

const LoadingScreen = () => {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-purple-50">
            <div className="text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-indigo-200 border-t-indigo-600 mb-4"></div>
                <p className="text-slate-600 font-medium">Loading Glowly...</p>
            </div>
        </div>
    );
};

export default LoadingScreen;
