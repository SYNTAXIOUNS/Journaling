import React from 'react';
import { Target, TrendingUp, Award, Zap } from 'lucide-react';

const Skills = () => {
    return (
        <div className="space-y-8 animate-fade-in">
            <header>
                <h1 className="text-3xl font-display font-bold text-neutral-900 dark:text-white">
                    Growth & Skills
                </h1>
                <p className="text-neutral-500 mt-1">Track the small wins that add up.</p>
            </header>

            {/* Main Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-panel p-6 flex flex-col items-center text-center">
                    <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-3">
                        <Target size={24} />
                    </div>
                    <span className="text-3xl font-bold text-neutral-900 dark:text-white">85%</span>
                    <span className="text-sm text-neutral-500">Focus Score</span>
                </div>
                <div className="glass-panel p-6 flex flex-col items-center text-center">
                    <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-3">
                        <TrendingUp size={24} />
                    </div>
                    <span className="text-3xl font-bold text-neutral-900 dark:text-white">12</span>
                    <span className="text-sm text-neutral-500">Day Streak</span>
                </div>
                <div className="glass-panel p-6 flex flex-col items-center text-center">
                    <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mb-3">
                        <Award size={24} />
                    </div>
                    <span className="text-3xl font-bold text-neutral-900 dark:text-white">5</span>
                    <span className="text-sm text-neutral-500">Badges Earned</span>
                </div>
            </div>

            {/* Active Skills */}
            <h2 className="text-xl font-bold text-neutral-900 dark:text-white mt-8">Active Focus Areas</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                    { name: "Public Speaking", level: 3, progress: 70, color: "bg-blue-500" },
                    { name: "Mindfulness", level: 5, progress: 40, color: "bg-teal-500" },
                    { name: "Deep Work", level: 2, progress: 90, color: "bg-indigo-500" },
                    { name: "Sleep Hygiene", level: 4, progress: 20, color: "bg-orange-500" }
                ].map((skill) => (
                    <div key={skill.name} className="glass-card p-6">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="font-bold text-neutral-900 dark:text-white">{skill.name}</h3>
                                <p className="text-sm text-neutral-500">Level {skill.level}</p>
                            </div>
                            <div className="p-2 bg-neutral-100 dark:bg-neutral-800 rounded-lg">
                                <Zap size={16} className="text-neutral-400" />
                            </div>
                        </div>
                        <div className="w-full bg-neutral-100 dark:bg-neutral-700 h-2 rounded-full overflow-hidden">
                            <div
                                className={`h-full ${skill.color} transition-all duration-1000`}
                                style={{ width: `${skill.progress}%` }}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Skills;
