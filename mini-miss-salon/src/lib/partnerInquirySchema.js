import { z } from 'zod';

export const PARTNERSHIP_TYPES = [
  { value: 'donation', label: 'Financial Donations' },
  { value: 'corporate_csr', label: 'Corporate Sponsorships & CSR' },
  { value: 'skills_mentorship', label: 'Skills & Mentorship' },
  { value: 'referral', label: 'Referral Partnerships' },
  { value: 'other', label: 'Other Collaboration' },
];

export const partnerInquirySchema = z.object({
  organization: z
    .string()
    .trim()
    .min(2, 'Please enter your organization or name.')
    .max(140, 'Organization name must be 140 characters or fewer.'),
  contactName: z
    .string()
    .trim()
    .min(2, 'Please enter the primary contact name.')
    .max(100, 'Contact name must be 100 characters or fewer.'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address.')
    .max(160, 'Email must be 160 characters or fewer.'),
  phone: z
    .string()
    .trim()
    .max(24, 'Phone number must be 24 characters or fewer.')
    .optional()
    .default(''),
  partnershipType: z.enum(['donation', 'corporate_csr', 'skills_mentorship', 'referral', 'other']),
  message: z
    .string()
    .trim()
    .min(10, 'Tell us a little about how you would like to partner (min 10 characters).')
    .max(2000, 'Message must be 2000 characters or fewer.'),
});
