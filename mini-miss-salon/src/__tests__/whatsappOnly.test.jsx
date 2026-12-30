import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import AuthProvider from '../context/AuthContext';
import SalonDataProvider from '../context/SalonDataContext';
import Admin from '../pages/Admin';
import Book from '../pages/Book';
import Partners from '../pages/Partners';
import { signInDemoAdmin } from '../services/authService';
import { createBooking } from '../services/bookingsRepository';

vi.mock('../config/env', () => ({
  runtimeEnv: { mode: 'whatsapp-only', siteUrl: 'https://example.test', firebaseConfig: null },
}));

const renderPage = (page, path = '/') =>
  render(
    <HelmetProvider>
      <AuthProvider>
        <SalonDataProvider>
          <MemoryRouter initialEntries={[path]}>{page}</MemoryRouter>
        </SalonDataProvider>
      </AuthProvider>
    </HelmetProvider>,
  );

describe('public site before Firebase keys are connected', () => {
  beforeEach(() => window.localStorage.clear());

  it('hands a booking to WhatsApp and never claims it was received', async () => {
    const user = userEvent.setup();
    renderPage(<Book />, '/book?service=mini-manicure');
    expect(screen.queryByText(/Check My Booking/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Parent Portal/i)).not.toBeInTheDocument();

    await user.type(screen.getByLabelText(/Parent \/ Guardian Name/i), 'Faith Mwangi');
    await user.type(screen.getByLabelText(/Kenyan Phone/i), '0712345678');
    await user.type(screen.getByLabelText(/Child's Name/i), 'Talia');
    await user.type(screen.getByLabelText(/Age \(2–12\)/i), '6');
    await user.click(screen.getByRole('button', { name: /Continue to WhatsApp/i }));

    expect(await screen.findByText(/not with us yet/i)).toBeInTheDocument();
    expect(screen.queryByText(/request is in/i)).not.toBeInTheDocument();
    const href = screen.getByRole('link', { name: /Send on WhatsApp/i }).getAttribute('href');
    expect(decodeURIComponent(href)).toContain('Talia');
    expect(window.localStorage.length).toBe(0);
  });

  it('offers no way into the staff dashboard', () => {
    renderPage(<Admin />, '/admin');
    expect(screen.getByText(/not connected yet/i)).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(() => signInDemoAdmin()).toThrow();
  });

  it('refuses to save a booking anywhere', async () => {
    await expect(createBooking({ phone: '0712345678' })).rejects.toThrow(/WhatsApp/);
  });

  it('hands partner inquiries to WhatsApp and shows no unconfirmed figures', async () => {
    const user = userEvent.setup();
    renderPage(<Partners />, '/partners');
    expect(screen.queryByText(/Women Trained/i)).not.toBeInTheDocument();
    await user.type(screen.getByLabelText(/Organization/i), 'Test Org');
    await user.type(screen.getByLabelText(/Contact Person/i), 'Test Person');
    await user.type(screen.getByLabelText(/Email/i), 'a@example.com');
    await user.type(screen.getByLabelText(/Message/i), 'We would like to help.');
    await user.click(screen.getByRole('button', { name: /Continue to WhatsApp/i }));
    expect(await screen.findByRole('link', { name: /Send on WhatsApp/i })).toBeInTheDocument();
  });
});
