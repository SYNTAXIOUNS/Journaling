import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import Landing from '../pages/Landing';

// Simple wrapper for Router context
const MockApp = () => (
    <BrowserRouter>
        <Landing />
    </BrowserRouter>
);

describe('Landing Page', () => {
    it('renders the main headline correctly', () => {
        render(<MockApp />);
        // Check for specific text from Landing.jsx
        // Case insensitive match
        const headline = screen.getByText(/Teman Tumbuh/i);
        expect(headline).toBeInTheDocument();
    });

    it('renders the CTA button', () => {
        render(<MockApp />);
        const button = screen.getByRole('link', { name: /Coba Gratis Sekarang/i });
        expect(button).toBeInTheDocument();
    });
});
