import React from 'react';

const Archive = () => {
    // Mock Data
    const entries = [
        { id: 1, date: 'October 24, 2026', preview: 'Today felt lighter than usual. I walked by the river...' },
        { id: 2, date: 'October 23, 2026', preview: 'Heavy thoughts about the project. Need to break it down...' },
        { id: 3, date: 'October 21, 2026', preview: 'Just a quiet Sunday. Read for hours...' },
    ];

    return (
        <div className="book-container animate-fade-in">
            <header className="mb-12 text-center">
                <h1 className="text-3xl font-serif font-medium text-ink-900 mb-2">Past Pages</h1>
                <p className="text-ink-500 font-serif italic">Your journey, written down.</p>
            </header>

            <div className="space-y-8">
                {entries.map(entry => (
                    <div key={entry.id} className="group cursor-pointer">
                        <div className="flex items-baseline justify-between mb-2">
                            <h3 className="font-serif text-lg text-ink-900 group-hover:text-brand-600 transition-colors">
                                {entry.date}
                            </h3>
                            <span className="text-xs font-sans text-ink-300 opacity-0 group-hover:opacity-100 transition-opacity">
                                Read
                            </span>
                        </div>
                        <p className="font-serif text-ink-500 line-clamp-2 leading-relaxed">
                            {entry.preview}
                        </p>
                        <div className="h-px bg-brand-100 mt-6" />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Archive;
