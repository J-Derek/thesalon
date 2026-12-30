import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { MotionConfig } from 'framer-motion';
import AuthProvider from '../context/AuthContext';
import SalonDataProvider from '../context/SalonDataContext';
import Book from '../pages/Book';
import { resetLocalDb } from '../services/localStore';

function renderBook(initialEntry = '/book') {
  return render(
    <HelmetProvider>
      <MotionConfig reducedMotion="user">
        <AuthProvider>
          <SalonDataProvider>
            <MemoryRouter initialEntries={[initialEntry]}>
              <Routes>
                <Route path="/book" element={<Book />} />
              </Routes>
            </MemoryRouter>
          </SalonDataProvider>
        </AuthProvider>
      </MotionConfig>
    </HelmetProvider>,
  );
}

describe('Book page integration', () => {
  beforeEach(() => {
    resetLocalDb();
  });

  it('pre-fills service and KES estimate from ?service= query param', async () => {
    renderBook('/book?service=braids-and-plaits');
    const select = await screen.findByLabelText(/Service Required/i);
    await waitFor(() => {
      expect(select).toHaveValue('braids-and-plaits');
    });
    expect(screen.getByText(/^From KSh 1,500$/i)).toBeInTheDocument();
  });

  it('shows validation errors on empty submit and succeeds for valid guest booking', async () => {
    const user = userEvent.setup();
    renderBook('/book?service=mini-manicure');

    await user.click(screen.getByRole('button', { name: /Request Appointment/i }));
    expect(await screen.findByText(/parent or guardian's full name/i)).toBeInTheDocument();
    expect(screen.getByText(/valid Kenyan phone number/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Parent \/ Guardian Name/i), 'Faith Mwangi');
    await user.type(screen.getByLabelText(/Kenyan Phone \/ WhatsApp/i), '0712345678');
    await user.type(screen.getByLabelText(/Child's Name/i), 'Talia');
    await user.type(screen.getByLabelText(/Age \(2–12\)/i), '6');

    await user.click(screen.getByRole('button', { name: /Request Appointment/i }));

    expect(await screen.findByText(/We can't wait to welcome Talia/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Message us on WhatsApp/i })).toHaveAttribute(
      'href',
      expect.stringContaining('https://wa.me/254726875953'),
    );
  });

  it('looks up an existing seeded demo booking by ref and last 4 phone digits', async () => {
    const user = userEvent.setup();
    renderBook('/book');

    await user.type(screen.getByLabelText(/Booking Ref/i), 'MM-4821');
    await user.type(screen.getByLabelText(/Last 4 Phone Digits/i), '5678');
    await user.click(screen.getByRole('button', { name: /Look Up Appointment/i }));

    expect(await screen.findByText(/Amara/i)).toBeInTheDocument();
    expect(screen.getByText(/confirmed/i)).toBeInTheDocument();
  });

  it('shows "Price on request" for services without a confirmed price', async () => {
    renderBook('/book?service=haircuts-and-trims');
    expect(await screen.findByText(/^Price on request$/i)).toBeInTheDocument();
  });

  it('hides the deposit choice until deposits are switched on', () => {
    renderBook('/book');
    expect(screen.queryByText(/Deposit/)).not.toBeInTheDocument();
  });
});
