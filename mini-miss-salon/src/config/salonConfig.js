import braidsImg from '../assets/services/braids.webp';
import blowoutsImg from '../assets/services/blowouts.webp';
import manicureImg from '../assets/services/manicure.webp';
import pedicureImg from '../assets/services/pedicure.webp';
import defaults from './salonDefaults.json';

export const SERVICE_IMAGE_MAP = {
  braids: braidsImg,
  blowouts: blowoutsImg,
  manicure: manicureImg,
  pedicure: pedicureImg,
};

export const DEFAULT_SALON_CONFIG = defaults.salonConfig;
export const DEFAULT_SERVICES = defaults.services;

export function formatKes(amount) {
  const value = Number(amount);
  if (!Number.isFinite(value)) return 'KSh 0';
  return `KSh ${Math.round(value).toLocaleString('en-KE')}`;
}

/** Prices are "from" prices. A service without one is quoted on request. */
export function formatServicePrice(service) {
  return service?.priceKes > 0 ? `From ${formatKes(service.priceKes)}` : 'Price on request';
}

export function resolveServiceImage(service) {
  if (service?.imageUrl) return service.imageUrl;
  return SERVICE_IMAGE_MAP[service?.imageKey] || braidsImg;
}

export function buildWhatsAppUrl(
  message = "Hi Minnie Miss! I'd like to book an appointment for my daughter.",
  phone = DEFAULT_SALON_CONFIG.whatsappNumber,
) {
  const digits = String(phone || DEFAULT_SALON_CONFIG.whatsappNumber).replace(/[^\d]/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildBookingWhatsAppMessage(booking) {
  return [
    booking.bookingRef
      ? `Hi Minnie Miss! I just requested an appointment (${booking.bookingRef}).`
      : "Hi Minnie Miss! I'd like to request an appointment.",
    `Child: ${booking.childName} (age ${booking.childAge})`,
    `Service: ${booking.serviceName} (${formatServicePrice(booking)})`,
    `Date & Time: ${booking.preferredDate} at ${booking.preferredTime}`,
    `Parent: ${booking.parentName} (${booking.phone})`,
    booking.notes ? `Notes: ${booking.notes}` : null,
  ]
    .filter(Boolean)
    .join('\n');
}
