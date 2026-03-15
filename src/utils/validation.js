import { z } from 'zod';

/**
 * Validation Schemas using Zod
 * These schemas validate data structure and types
 */

// Journal Entry Schema
export const journalSchema = z.object({
    trigger: z.string().max(500, 'Trigger terlalu panjang (max 500 karakter)'),
    emotion: z.string().max(500, 'Emotion terlalu panjang (max 500 karakter)'),
    reframe: z.string().max(1000, 'Reframe terlalu panjang (max 1000 karakter)'),
    content: z.string().max(5000, 'Content terlalu panjang (max 5000 karakter)'),
    mode: z.enum(['cbt', 'free'], { errorMap: () => ({ message: 'Mode harus cbt atau free' }) }),
});

// Mood Entry Schema
export const moodSchema = z.object({
    mood: z.enum(['😊', '😐', '😔', '😡', '😰', '🤗'], {
        errorMap: () => ({ message: 'Mood tidak valid' })
    }),
    note: z.string().max(500, 'Note terlalu panjang (max 500 karakter)'),
});

// Skill Schema
export const skillSchema = z.object({
    name: z.string().min(1, 'Nama skill tidak boleh kosong').max(50, 'Nama skill terlalu panjang (max 50 karakter)'),
    level: z.number().int().min(1).max(100),
    xp: z.number().int().min(0),
    maxXp: z.number().int().min(1),
});

// Area Schema
export const areaSchema = z.object({
    label: z.string().min(1, 'Label tidak boleh kosong').max(50, 'Label terlalu panjang (max 50 karakter)'),
    value: z.number().int().min(0).max(100, 'Value harus antara 0-100'),
});

// Career Task Schema
export const careerTaskSchema = z.object({
    text: z.string().min(1, 'Task tidak boleh kosong').max(200, 'Task terlalu panjang (max 200 karakter)'),
    status: z.enum(['todo', 'doing', 'done'], {
        errorMap: () => ({ message: 'Status harus todo, doing, atau done' })
    }),
});

/**
 * Validate data against schema
 * @param {z.ZodSchema} schema - Zod schema
 * @param {any} data - Data to validate
 * @returns {{ success: boolean, data?: any, errors?: string[] }}
 */
export const validate = (schema, data) => {
    try {
        const validated = schema.parse(data);
        return { success: true, data: validated };
    } catch (error) {
        if (error instanceof z.ZodError) {
            const errors = error.errors.map(err => err.message);
            return { success: false, errors };
        }
        return { success: false, errors: ['Validation error'] };
    }
};
