import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import NotFound from '../pages/NotFound';

describe('NotFound route', () => {
  it('renders branded 404 page with Home and Book links for unknown URLs', () => {
    render(
      <HelmetProvider>
        <MemoryRouter initialEntries={['/nonexistent']}>
          <Routes>
            <Route path="*" element={<NotFound />} />
          </Routes>
        </MemoryRouter>
      </HelmetProvider>,
    );

    expect(screen.getByRole('heading', { name: /This royal room doesn't exist yet/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Back to Home/i })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: /Book Appointment/i })).toHaveAttribute('href', '/book');
  });
});
