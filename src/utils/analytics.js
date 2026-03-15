/**
 * Analytics Utilities
 * Calculate insights from user data
 */

// Mood emoji to score mapping
const MOOD_SCORES = {
    '😊': 5,  // Happy
    '🤗': 4,  // Loved
    '😐': 3,  // Neutral
    '😰': 2,  // Anxious
    '😔': 2,  // Sad
    '😡': 1   // Angry
};

/**
 * Calculate mood trend over time
 * @param {Array} moods - Array of mood entries
 * @returns {Array} - Array of {date, score, mood} for charting
 */
export const calculateMoodTrend = (moods) => {
    if (!moods || moods.length === 0) return [];

    // Group by date and calculate average
    const moodsByDate = {};

    moods.forEach(entry => {
        const date = new Date(entry.date).toLocaleDateString('id-ID', {
            month: 'short',
            day: 'numeric'
        });

        if (!moodsByDate[date]) {
            moodsByDate[date] = { scores: [], moods: [] };
        }

        moodsByDate[date].scores.push(MOOD_SCORES[entry.mood] || 3);
        moodsByDate[date].moods.push(entry.mood);
    });

    // Convert to array and calculate averages
    return Object.entries(moodsByDate)
        .map(([date, data]) => ({
            date,
            score: Math.round(data.scores.reduce((a, b) => a + b, 0) / data.scores.length * 10) / 10,
            mood: data.moods[0] // Show first mood of the day
        }))
        .slice(-14); // Last 14 days
};

/**
 * Calculate journal streak (consecutive days)
 * @param {Array} journals - Array of journal entries
 * @returns {number} - Current streak in days
 */
export const getJournalStreak = (journals) => {
    if (!journals || journals.length === 0) return 0;

    const sortedDates = journals
        .map(j => new Date(j.date).toDateString())
        .filter((date, index, self) => self.indexOf(date) === index) // Unique dates
        .sort((a, b) => new Date(b) - new Date(a)); // Newest first

    let streak = 0;
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();

    // Check if there's an entry today or yesterday
    if (sortedDates[0] !== today && sortedDates[0] !== yesterday) {
        return 0;
    }

    // Count consecutive days
    let currentDate = new Date(sortedDates[0]);
    for (const dateStr of sortedDates) {
        const entryDate = new Date(dateStr);
        const diffDays = Math.floor((currentDate - entryDate) / 86400000);

        if (diffDays <= 1) {
            streak++;
            currentDate = entryDate;
        } else {
            break;
        }
    }

    return streak;
};

/**
 * Get journal frequency by week
 * @param {Array} journals - Array of journal entries
 * @returns {Array} - Array of {week, count} for charting
 */
export const getJournalFrequency = (journals) => {
    if (!journals || journals.length === 0) return [];

    const weekCounts = {};
    const now = Date.now();
    const fourWeeksAgo = now - (28 * 24 * 60 * 60 * 1000);

    journals
        .filter(j => new Date(j.date).getTime() > fourWeeksAgo)
        .forEach(j => {
            const date = new Date(j.date);
            const weekStart = new Date(date);
            weekStart.setDate(date.getDate() - date.getDay()); // Start of week
            const weekKey = weekStart.toLocaleDateString('id-ID', { month: 'short', day: 'numeric' });

            weekCounts[weekKey] = (weekCounts[weekKey] || 0) + 1;
        });

    return Object.entries(weekCounts)
        .map(([week, count]) => ({ week, count }))
        .slice(-4); // Last 4 weeks
};

/**
 * Get most active life areas
 * @param {Array} areas - Array of life areas
 * @returns {Array} - Sorted areas by value
 */
export const getMostActiveAreas = (areas) => {
    if (!areas || areas.length === 0) return [];

    return [...areas]
        .sort((a, b) => b.value - a.value)
        .slice(0, 4); // Top 4 areas
};

/**
 * Calculate total skill progress
 * @param {Array} skills - Array of skills
 * @returns {Object} - { totalLevel, totalXP, avgLevel }
 */
export const getSkillProgress = (skills) => {
    if (!skills || skills.length === 0) {
        return { totalLevel: 0, totalXP: 0, avgLevel: 0 };
    }

    const totalLevel = skills.reduce((sum, skill) => sum + skill.level, 0);
    const totalXP = skills.reduce((sum, skill) => sum + skill.xp, 0);
    const avgLevel = Math.round(totalLevel / skills.length * 10) / 10;

    return { totalLevel, totalXP, avgLevel };
};

/**
 * Get mood distribution (percentage of each mood)
 * @param {Array} moods - Array of mood entries
 * @returns {Array} - Array of {mood, count, percentage}
 */
export const getMoodDistribution = (moods) => {
    if (!moods || moods.length === 0) return [];

    const distribution = {};
    moods.forEach(entry => {
        distribution[entry.mood] = (distribution[entry.mood] || 0) + 1;
    });

    const total = moods.length;
    return Object.entries(distribution)
        .map(([mood, count]) => ({
            mood,
            count,
            percentage: Math.round((count / total) * 100)
        }))
        .sort((a, b) => b.count - a.count);
};
