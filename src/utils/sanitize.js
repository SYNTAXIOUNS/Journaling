import DOMPurify from 'dompurify';

/**
 * Sanitize user input to prevent XSS attacks
 * @param {string} input - Raw user input
 * @returns {string} - Sanitized safe string
 */
export const sanitizeInput = (input) => {
    if (!input || typeof input !== 'string') return '';

    // Configure DOMPurify
    const config = {
        ALLOWED_TAGS: [], // No HTML tags allowed
        ALLOWED_ATTR: [], // No attributes allowed
        KEEP_CONTENT: true, // Keep text content
    };

    return DOMPurify.sanitize(input.trim(), config);
};

/**
 * Sanitize and validate text with length limit
 * @param {string} input - Raw user input
 * @param {number} maxLength - Maximum allowed length
 * @returns {string} - Sanitized and truncated string
 */
export const sanitizeText = (input, maxLength = 5000) => {
    const sanitized = sanitizeInput(input);
    return sanitized.slice(0, maxLength);
};

/**
 * Sanitize journal entry (with CBT fields)
 * @param {object} entry - Journal entry object
 * @returns {object} - Sanitized entry
 */
export const sanitizeJournalEntry = (entry) => {
    return {
        // Free-write fields
        text: sanitizeText(entry.text || '', 5000),
        template: entry.template || 'kepikiran',
        tags: Array.isArray(entry.tags) ? entry.tags.map(t => sanitizeText(t, 50)) : [],
        stickers: Array.isArray(entry.stickers) ? entry.stickers : [],
        imagePreview: entry.imagePreview || null,
        imageUrl: typeof entry.imageUrl === 'string' ? entry.imageUrl : null,
        // CBT fields (legacy support)
        trigger: sanitizeText(entry.trigger || '', 500),
        emotion: sanitizeText(entry.emotion || '', 500),
        reframe: sanitizeText(entry.reframe || '', 1000),
        mode: entry.mode === 'cbt' ? 'cbt' : 'free',
        content: sanitizeText(entry.content || entry.text || '', 5000),
    };
};

/**
 * Sanitize mood entry
 * @param {object} moodEntry - Mood entry object
 * @returns {object} - Sanitized mood entry
 */
export const sanitizeMoodEntry = (mood, note) => {
    // Validate mood is one of allowed values
    const allowedMoods = ['😊', '😐', '😔', '😡', '😰', '🤗'];
    const validMood = allowedMoods.includes(mood) ? mood : '😐';

    return {
        mood: validMood,
        note: sanitizeText(note || '', 500),
    };
};

/**
 * Sanitize skill name
 * @param {string} name - Skill name
 * @returns {string} - Sanitized skill name
 */
export const sanitizeSkillName = (name) => {
    return sanitizeText(name, 50);
};

/**
 * Sanitize career task text
 * @param {string} text - Task text
 * @returns {string} - Sanitized task text
 */
export const sanitizeTaskText = (text) => {
    return sanitizeText(text, 200);
};

/**
 * Validate and sanitize area label
 * @param {string} label - Area label
 * @returns {string} - Sanitized label
 */
export const sanitizeAreaLabel = (label) => {
    return sanitizeText(label, 50);
};
