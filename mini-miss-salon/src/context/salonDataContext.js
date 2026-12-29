import { createContext, useContext } from 'react';

export const SalonDataContext = createContext(null);

export function useSalonData() {
  const ctx = useContext(SalonDataContext);
  if (!ctx) throw new Error('useSalonData must be used inside SalonDataProvider');
  return ctx;
}
