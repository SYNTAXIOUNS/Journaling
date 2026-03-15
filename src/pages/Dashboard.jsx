import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PenLine } from 'lucide-react';

const Dashboard = () => {
    const [user, setUser] = useState({ name: 'Friend' });

    useEffect(() => {
        const storedUser = localStorage.getItem('glowly_user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, []);

    const dateOptions = { weekday: 'long', month: 'long', day: 'numeric' };
    const today = new Date().toLocaleDateString('en-US', dateOptions);

    const quotes = [
        "This page is yours.",
        "Write without fixing anything.",
        "You don't have to finish.",
        "Just a quiet moment."
    ];
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center animate-fade-in relative overflow-hidden">
            {/* Decorative Background Elements */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-brand-100/40 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 -z-10" />
            <div className="absolute bottom-0 left-0 w-80 h-80 bg-mood-calm/20 rounded-full blur-[80px] translate-y-1/2 -translate-x-1/2 -z-10" />

            <div className="max-w-xl mx-auto space-y-12 relative z-10">
                <div className="space-y-4">
                    <p className="font-sans text-brand-600 font-medium tracking-wide uppercase text-sm">
                        {today}
                    </p>
                    <h1 className="font-serif text-5xl md:text-6xl text-ink-900 leading-tight">
                        {user.name}'s Journal
                    </h1>
                </div>

                <div className="h-px w-24 bg-brand-200 mx-auto" />

                <p className="font-serif text-xl text-ink-500 italic">
                    "{randomQuote}"
                </p>

                <div className="pt-8">
                    <Link
                        to="/app/journal"
                        className="btn-primary py-4 px-10 text-lg shadow-book hover:shadow-lg hover:-translate-y-1 transition-all"
                    >
                        Open Today's Page
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
