import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Phone,
  Mail,
  MessageCircle,
  Clock,
  MapPin,
  Send,
  CheckCircle2,
  ExternalLink,
  Search,
  AlertCircle,
  CreditCard,
  LogOut,
  UserCheck,
} from 'lucide-react';
import SEO from '../components/SEO';
import { useSalonData } from '../context/salonDataContext';
import { useAuth } from '../context/authContext';
import {
  addDaysYmd,
  createBookingSchema,
  getNextAvailableDateYmd,
  getTimeSlotsForDate,
  getTodayYmd,
} from '../lib/bookingSchema';
import {
  buildBookingWhatsAppMessage,
  buildWhatsAppUrl,
  formatKes,
  formatServicePrice,
} from '../config/salonConfig';
import {
  createBooking,
  getAvailableSlots,
  listMyBookings,
  lookupBooking,
} from '../services/bookingsRepository';
import { requestDepositCheckout } from '../services/paymentClient';

const STATUS_BADGE_MAP = {
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  confirmed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  completed: 'bg-sky-50 text-sky-800 border-sky-200',
  cancelled: 'bg-rose-50 text-rose-800 border-rose-200',
};

const PAYMENT_LABELS = {
  unpaid: 'Pay at the salon',
  pending_payment: 'Deposit not received yet',
  deposit_paid: 'Deposit paid',
  paid_at_salon: 'Paid',
  payment_review: 'Payment being checked by our team',
  refunded: 'Refunded',
};

const Book = () => {
  const [searchParams] = useSearchParams();
  const { config, services } = useSalonData();
  const {
    user,
    envMode,
    signInWithEmail,
    signUpWithEmail,
    signInWithGoogle,
    signInDemoParent,
    logout,
  } = useAuth();

  // Without a connected backend nothing can be saved, so the form hands over to WhatsApp.
  const viaWhatsApp = envMode === 'whatsapp-only';
  const depositsOn = !viaWhatsApp && config.booking.depositsEnabled;

  const [submitError, setSubmitError] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const [depositNotice, setDepositNotice] = useState('');
  const [checkingDeposit, setCheckingDeposit] = useState(false);
  const [availability, setAvailability] = useState({ key: '', slots: null });

  // Guest booking lookup state
  const [lookupRef, setLookupRef] = useState(() => searchParams.get('ref') || '');
  const [lookupLast4, setLookupLast4] = useState('');
  const [lookupResult, setLookupResult] = useState(null);
  const [lookupError, setLookupError] = useState('');
  const [lookingUp, setLookingUp] = useState(false);

  // Optional parent portal state
  const [myBookings, setMyBookings] = useState([]);
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authMode, setAuthMode] = useState('signin');
  const [authError, setAuthError] = useState('');

  const defaultServiceParam = searchParams.get('service') || '';
  const initialDate = useMemo(() => getNextAvailableDateYmd(), []);

  const schema = useMemo(
    () => createBookingSchema({ booking: config.booking, services }),
    [config.booking, services],
  );

  const {
    register,
    handleSubmit,
    setValue,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      parentName: '',
      phone: '',
      parentEmail: '',
      childName: '',
      childAge: '',
      serviceId: '',
      preferredDate: initialDate,
      preferredTime: '10:00',
      paymentMethod: 'pay_at_salon',
      notes: '',
    },
  });

  const selectedServiceId = useWatch({ control, name: 'serviceId' });
  const selectedDate = useWatch({ control, name: 'preferredDate' });
  const selectedTime = useWatch({ control, name: 'preferredTime' });
  const paymentMethod = useWatch({ control, name: 'paymentMethod' });

  const selectedService = useMemo(
    () => services.find((item) => item.id === selectedServiceId) || null,
    [services, selectedServiceId],
  );

  // Ask the server which times are still free; until it answers, show opening hours.
  const availabilityKey = selectedServiceId && selectedDate ? `${selectedDate}|${selectedServiceId}` : '';
  useEffect(() => {
    if (!availabilityKey) return undefined;
    let active = true;
    const [date, serviceId] = availabilityKey.split('|');
    getAvailableSlots(date, serviceId)
      .then((slots) => active && setAvailability({ key: availabilityKey, slots }))
      .catch(() => active && setAvailability({ key: availabilityKey, slots: null }));
    return () => {
      active = false;
    };
  }, [availabilityKey]);

  const availableSlots = useMemo(() => {
    const open = getTimeSlotsForDate(selectedDate, {
      booking: config.booking,
      durationMins: selectedService?.durationMins,
    });
    const free = availability.key === availabilityKey ? availability.slots : null;
    return free ? open.filter((slot) => free.includes(slot)) : open;
  }, [selectedDate, config.booking, selectedService, availability, availabilityKey]);

  // Pre-fill service when arriving via /book?service=<slug>
  useEffect(() => {
    if (!defaultServiceParam || services.length === 0) return;
    const match = services.find(
      (s) =>
        s.slug === defaultServiceParam ||
        s.id === defaultServiceParam ||
        s.name.toLowerCase() === defaultServiceParam.toLowerCase(),
    );
    if (match) {
      setValue('serviceId', match.id, { shouldValidate: false });
    }
  }, [defaultServiceParam, services, setValue]);

  // Keep selected time valid when user toggles weekday <-> Saturday
  useEffect(() => {
    if (!availableSlots.includes(selectedTime)) {
      setValue('preferredTime', availableSlots[0] ?? '', { shouldValidate: false });
    }
  }, [availableSlots, selectedTime, setValue]);

  // Load owner-scoped bookings if a parent voluntarily signed in
  useEffect(() => {
    let active = true;
    if (!user?.uid) return undefined;
    listMyBookings(user.uid)
      .then((rows) => {
        if (active) setMyBookings(rows);
      })
      .catch(() => {
        if (active) setMyBookings([]);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const visibleMyBookings = user?.uid ? myBookings : [];

  const onSubmit = async (values) => {
    setSubmitError('');
    setDepositNotice('');
    if (viaWhatsApp) {
      setConfirmation({
        ...values,
        serviceName: selectedService?.name,
        priceKes: selectedService?.priceKes ?? null,
      });
      return;
    }
    try {
      const created = await createBooking(values, {
        service: selectedService,
        parentUid: user?.uid || null,
      });
      setConfirmation(created);
      if (user?.uid) {
        setMyBookings((prev) => [created, ...prev]);
      }
      reset({
        parentName: values.parentName,
        phone: values.phone,
        parentEmail: values.parentEmail,
        childName: '',
        childAge: '',
        serviceId: '',
        preferredDate: initialDate,
        preferredTime: '10:00',
        paymentMethod: 'pay_at_salon',
        notes: '',
      });
    } catch (err) {
      setAvailability({ key: '', slots: null });
      getAvailableSlots(values.preferredDate, values.serviceId)
        .then((slots) => setAvailability({ key: `${values.preferredDate}|${values.serviceId}`, slots }))
        .catch(() => {});
      setSubmitError(
        err?.message || 'Could not submit your booking request. Please try again or reach us on WhatsApp.',
      );
    }
  };

  const handlePayDeposit = async () => {
    if (!confirmation) return;
    setCheckingDeposit(true);
    setDepositNotice('');
    try {
      const res = await requestDepositCheckout(confirmation.id);
      if (res.configured && res.checkoutUrl) {
        window.location.assign(res.checkoutUrl);
      } else {
        setDepositNotice(
          res.reason || 'Online deposits are not configured yet — you can pay at the salon.',
        );
      }
    } finally {
      setCheckingDeposit(false);
    }
  };

  const handleLookup = async (e) => {
    e.preventDefault();
    setLookupError('');
    setLookupResult(null);
    setLookingUp(true);
    try {
      const res = await lookupBooking(lookupRef, lookupLast4);
      setLookupResult(res);
    } catch (err) {
      setLookupError(err?.message || 'No booking matched those details.');
    } finally {
      setLookingUp(false);
    }
  };

  const handleParentAuth = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      if (envMode === 'local-fallback') {
        signInDemoParent(authEmail || 'parent.demo@example.com');
        return;
      }
      if (authMode === 'signup') {
        await signUpWithEmail(authEmail, authPassword);
      } else {
        await signInWithEmail(authEmail, authPassword);
      }
      setAuthPassword('');
    } catch (err) {
      setAuthError(err?.message || 'Could not sign in. Please check your details.');
    }
  };

  const directWhatsAppUrl = buildWhatsAppUrl(
    `Hi ${config.shortName}! I'd like help booking an appointment.`,
    config.whatsappNumber,
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="pt-28 pb-20 md:pt-36 md:pb-24 bg-bg min-h-screen"
    >
      <SEO
        title="Book an Appointment"
        description="Reserve a gentle hair or mini spa appointment for your daughter at Minnie Miss Spa & Salon in Kilimani, Nairobi. No account needed."
        path="/book"
      />

      <div className="max-w-6xl mx-auto px-5 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold mb-3">
            By Appointment Only
          </p>
          <h1 className="text-4xl sm:text-5xl font-heading font-bold text-text mb-4">
            Book an Appointment
          </h1>
          <p className="text-base sm:text-lg text-muted leading-relaxed">
            No account needed. Choose a time and our Kilimani team will confirm it with you.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Contact, Hours, Map */}
          <div className="lg:col-span-5 space-y-6 order-2 lg:order-1">
            <div className="card-editorial p-7 space-y-5">
              <h2 className="text-2xl font-heading font-bold text-text">Get in Touch</h2>

              <a
                href={`tel:${config.phoneHref}`}
                className="flex items-center gap-4 group"
              >
                <span className="w-11 h-11 rounded-full bg-bg-tint text-primary flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-white transition-colors">
                  <Phone className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <span className="block text-xs uppercase tracking-wider text-muted font-semibold">
                    Phone
                  </span>
                  <span className="text-text font-semibold tabular-nums">{config.phoneDisplay}</span>
                </div>
              </a>

              <a
                href={`mailto:${config.email}`}
                className="flex items-center gap-4 group"
              >
                <span className="w-11 h-11 rounded-full bg-bg-tint text-primary flex items-center justify-center shrink-0 group-hover:bg-primary group-hover:text-white transition-colors">
                  <Mail className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <span className="block text-xs uppercase tracking-wider text-muted font-semibold">
                    Email
                  </span>
                  <span className="text-text font-semibold break-all">{config.email}</span>
                </div>
              </a>

              <a
                href={directWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 group"
              >
                <span className="w-11 h-11 rounded-full bg-emerald-50 text-whatsapp flex items-center justify-center shrink-0 group-hover:bg-whatsapp group-hover:text-white transition-colors">
                  <MessageCircle className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <span className="block text-xs uppercase tracking-wider text-muted font-semibold">
                    WhatsApp
                  </span>
                  <span className="text-text font-semibold tabular-nums">{config.phoneDisplay}</span>
                </div>
              </a>
            </div>

            <div className="card-editorial p-7">
              <div className="flex items-center gap-2.5 mb-4">
                <Clock className="w-5 h-5 text-gold" aria-hidden="true" />
                <h2 className="text-xl font-heading font-bold text-text">Opening Hours</h2>
              </div>
              <dl className="divide-y divide-border/70 text-sm">
                {config.hours.map((row) => (
                  <div key={row.day} className="flex justify-between py-2.5 gap-3">
                    <dt className="font-semibold text-text">{row.day}</dt>
                    <dd className="text-muted tabular-nums">{row.hours}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="card-editorial p-7 bg-bg-tint/60">
              <div className="flex items-start gap-3 mb-4">
                <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h2 className="text-xl font-heading font-bold text-text">{config.neighborhood}</h2>
                  <p className="text-sm text-muted mt-1">{config.landmark}</p>
                </div>
              </div>
              <a
                href={config.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline w-full text-sm"
              >
                Open in Google Maps
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right Column: Booking Form or Confirmation */}
          <div className="lg:col-span-7 order-1 lg:order-2">
            {confirmation ? (
              <div
                className="card-editorial p-8 sm:p-10 text-center space-y-6"
                role="status"
                aria-live="polite"
              >
                <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
                  {viaWhatsApp ? (
                    <MessageCircle className="w-9 h-9" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
                  )}
                </div>
                <div>
                  <h2 className="text-3xl font-heading font-bold text-text">
                    {viaWhatsApp
                      ? 'One last step: send it on WhatsApp'
                      : `We can't wait to welcome ${confirmation.childName}!`}
                  </h2>
                  <p className="text-muted mt-2 text-sm sm:text-base">
                    {viaWhatsApp
                      ? 'Your request is not with us yet. Tap the button to send it, and we will reply to confirm the time.'
                      : 'Your request is in. We will confirm it shortly. Keep your reference to check its status.'}
                  </p>
                </div>

                <div className="bg-bg rounded-2xl border border-border p-5 text-left space-y-2.5 text-sm max-w-md mx-auto">
                  {confirmation.bookingRef && (
                    <div className="flex justify-between gap-2">
                      <span className="text-muted">Booking Reference</span>
                      <strong className="text-primary font-mono tracking-wide tabular-nums">
                        {confirmation.bookingRef}
                      </strong>
                    </div>
                  )}
                  <div className="flex justify-between gap-2">
                    <span className="text-muted">Service</span>
                    <strong className="text-text">{confirmation.serviceName}</strong>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted">Date &amp; Time</span>
                    <strong className="text-text tabular-nums">
                      {confirmation.preferredDate} at {confirmation.preferredTime}
                    </strong>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted">Price</span>
                    <strong className="text-text tabular-nums">
                      {formatServicePrice(confirmation)}
                    </strong>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted">Payment Option</span>
                    <strong className="text-text">
                      {confirmation.paymentMethod === 'deposit_online'
                        ? `Optional ${formatKes(confirmation.depositKes)} deposit`
                        : 'Pay at salon'}
                    </strong>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <a
                    href={buildWhatsAppUrl(
                      buildBookingWhatsAppMessage(confirmation),
                      config.whatsappNumber,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-3 rounded-full bg-whatsapp text-white font-semibold text-sm hover:opacity-95 transition-opacity"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    {viaWhatsApp ? 'Send on WhatsApp' : 'Message us on WhatsApp'}
                  </a>

                  {confirmation.paymentMethod === 'deposit_online' && (
                    <button
                      type="button"
                      onClick={handlePayDeposit}
                      disabled={checkingDeposit}
                      className="btn-outline text-sm"
                    >
                      <CreditCard className="w-4 h-4" aria-hidden="true" />
                      {checkingDeposit
                        ? 'Checking...'
                        : `Pay ${formatKes(confirmation.depositKes)} Deposit`}
                    </button>
                  )}
                </div>

                {depositNotice && (
                  <p className="text-xs text-muted bg-bg-tint px-4 py-2.5 rounded-xl border border-border">
                    {depositNotice}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => setConfirmation(null)}
                  className="btn-ghost text-sm"
                >
                  {viaWhatsApp ? 'Change my details' : 'Book another appointment'}
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="card-editorial p-7 sm:p-9 space-y-6"
              >
                <div className="flex items-center justify-between gap-4 border-b border-border/70 pb-4">
                  <h2 className="text-2xl font-heading font-bold text-text">Appointment Details</h2>
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="parentName"
                      className="block text-xs font-semibold uppercase tracking-wider text-text mb-2"
                    >
                      Parent / Guardian Name *
                    </label>
                    <input
                      id="parentName"
                      type="text"
                      autoComplete="name"
                      className="field-input"
                      placeholder="e.g. Wanjiku Kamau"
                      {...register('parentName')}
                    />
                    {errors.parentName && (
                      <p role="alert" className="text-xs text-rose-700 mt-1.5 font-medium">
                        {errors.parentName.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="phone"
                      className="block text-xs font-semibold uppercase tracking-wider text-text mb-2"
                    >
                      Kenyan Phone / WhatsApp *
                    </label>
                    <input
                      id="phone"
                      type="tel"
                      autoComplete="tel"
                      className="field-input"
                      placeholder="+254 712 345 678"
                      {...register('phone')}
                    />
                    {errors.phone && (
                      <p role="alert" className="text-xs text-rose-700 mt-1.5 font-medium">
                        {errors.phone.message}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="parentEmail"
                    className="block text-xs font-semibold uppercase tracking-wider text-text mb-2"
                  >
                    Email Address <span className="text-muted font-normal normal-case">(optional, for booking updates)</span>
                  </label>
                  <input
                    id="parentEmail"
                    type="email"
                    autoComplete="email"
                    className="field-input"
                    placeholder="you@example.com"
                    {...register('parentEmail')}
                  />
                  {errors.parentEmail && (
                    <p role="alert" className="text-xs text-rose-700 mt-1.5 font-medium">
                      {errors.parentEmail.message}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="childName"
                      className="block text-xs font-semibold uppercase tracking-wider text-text mb-2"
                    >
                      Child&apos;s Name *
                    </label>
                    <input
                      id="childName"
                      type="text"
                      className="field-input"
                      placeholder="Her first name"
                      {...register('childName')}
                    />
                    {errors.childName && (
                      <p role="alert" className="text-xs text-rose-700 mt-1.5 font-medium">
                        {errors.childName.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="childAge"
                      className="block text-xs font-semibold uppercase tracking-wider text-text mb-2"
                    >
                      Age (2–12) *
                    </label>
                    <input
                      id="childAge"
                      type="number"
                      min="2"
                      max="12"
                      inputMode="numeric"
                      className="field-input"
                      placeholder="e.g. 6"
                      {...register('childAge')}
                    />
                    {errors.childAge && (
                      <p role="alert" className="text-xs text-rose-700 mt-1.5 font-medium">
                        {errors.childAge.message}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="serviceId"
                    className="block text-xs font-semibold uppercase tracking-wider text-text mb-2"
                  >
                    Service Required *
                  </label>
                  <select id="serviceId" className="field-input" {...register('serviceId')}>
                    <option value="">Select a service...</option>
                    {services.map((svc) => (
                      <option key={svc.id} value={svc.id}>
                        {svc.name}, {formatServicePrice(svc)} ({svc.durationMins} mins)
                      </option>
                    ))}
                  </select>
                  {errors.serviceId && (
                    <p role="alert" className="text-xs text-rose-700 mt-1.5 font-medium">
                      {errors.serviceId.message}
                    </p>
                  )}
                </div>

                {selectedService && (
                  <div className="p-4 rounded-2xl bg-bg-tint border border-border flex flex-wrap items-center justify-between gap-3 text-sm">
                    <div>
                      <strong className="text-text block">{selectedService.name}</strong>
                      <span className="text-muted text-xs">
                        {selectedService.durationMins} mins · {selectedService.ageRange}
                      </span>
                    </div>
                    <span className="font-heading font-bold text-lg text-primary tabular-nums">
                      {formatServicePrice(selectedService)}
                    </span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="preferredDate"
                      className="block text-xs font-semibold uppercase tracking-wider text-text mb-2"
                    >
                      Preferred Date *
                    </label>
                    <input
                      id="preferredDate"
                      type="date"
                      min={getTodayYmd()}
                      max={addDaysYmd(getTodayYmd(), config.booking.maxDaysAhead)}
                      className="field-input"
                      {...register('preferredDate')}
                    />
                    <p className="text-[11px] text-muted mt-1.5">
                      Open Monday–Saturday (closed Sundays).
                    </p>
                    {errors.preferredDate && (
                      <p role="alert" className="text-xs text-rose-700 mt-1 font-medium">
                        {errors.preferredDate.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="preferredTime"
                      className="block text-xs font-semibold uppercase tracking-wider text-text mb-2"
                    >
                      Preferred Time *
                    </label>
                    <select
                      id="preferredTime"
                      className="field-input tabular-nums"
                      disabled={availableSlots.length === 0}
                      {...register('preferredTime')}
                    >
                      {availableSlots.length === 0 ? (
                        <option value="">No times left on this day</option>
                      ) : (
                        availableSlots.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))
                      )}
                    </select>
                    {errors.preferredTime && (
                      <p role="alert" className="text-xs text-rose-700 mt-1.5 font-medium">
                        {errors.preferredTime.message}
                      </p>
                    )}
                  </div>
                </div>

                {depositsOn && (
                <fieldset className="space-y-2.5">
                  <legend className="block text-xs font-semibold uppercase tracking-wider text-text mb-1">
                    Payment Preference
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label
                      className={`p-3.5 rounded-2xl border cursor-pointer transition-colors flex items-start gap-3 ${
                        paymentMethod === 'pay_at_salon'
                          ? 'border-primary bg-bg-tint'
                          : 'border-border bg-bg hover:bg-surface'
                      }`}
                    >
                      <input
                        type="radio"
                        value="pay_at_salon"
                        className="mt-1 accent-primary"
                        {...register('paymentMethod')}
                      />
                      <span className="text-sm">
                        <strong className="block text-text">Pay at Salon</strong>
                        <span className="text-xs text-muted">Recommended — zero upfront fee</span>
                      </span>
                    </label>

                    <label
                      className={`p-3.5 rounded-2xl border cursor-pointer transition-colors flex items-start gap-3 ${
                        paymentMethod === 'deposit_online'
                          ? 'border-primary bg-bg-tint'
                          : 'border-border bg-bg hover:bg-surface'
                      }`}
                    >
                      <input
                        type="radio"
                        value="deposit_online"
                        className="mt-1 accent-primary"
                        {...register('paymentMethod')}
                      />
                      <span className="text-sm">
                        <strong className="block text-text">
                          Optional {formatKes(config.booking.depositKes)} Deposit
                        </strong>
                        <span className="text-xs text-muted">
                          M-Pesa or card
                        </span>
                      </span>
                    </label>
                  </div>
                </fieldset>
                )}

                <div>
                  <label
                    htmlFor="notes"
                    className="block text-xs font-semibold uppercase tracking-wider text-text mb-2"
                  >
                    Comfort &amp; Styling Notes <span className="text-muted font-normal normal-case">(optional)</span>
                  </label>
                  <textarea
                    id="notes"
                    rows="3"
                    className="field-input resize-none"
                    placeholder="First salon visit, sensitive scalp, favourite bead colours, etc."
                    {...register('notes')}
                  />
                  {errors.notes && (
                    <p role="alert" className="text-xs text-rose-700 mt-1 font-medium">
                      {errors.notes.message}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn-primary w-full py-4 text-base"
                >
                  {isSubmitting
                    ? 'Sending request...'
                    : viaWhatsApp
                      ? 'Continue to WhatsApp'
                      : 'Request Appointment'}
                  <Send className="w-4 h-4" aria-hidden="true" />
                </button>

                <p className="text-center text-xs text-muted">
                  We use these details only to arrange her appointment.
                </p>
              </form>
            )}
          </div>
        </div>

        {/* Guest Lookup & Optional Parent Portal */}
        {!viaWhatsApp && (
        <section className="mt-20 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="card-editorial p-7 sm:p-8">
            <div className="flex items-center gap-2.5 mb-2">
              <Search className="w-5 h-5 text-primary" aria-hidden="true" />
              <h2 className="text-2xl font-heading font-bold text-text">Check My Booking</h2>
            </div>
            <p className="text-sm text-muted mb-5">
              {searchParams.get('ref')
                ? 'Back from paying a deposit? Enter the last 4 digits of your phone to see its status. It can take a minute to update.'
                : 'Enter your booking reference and the last 4 digits of your phone number.'}
            </p>
            <form onSubmit={handleLookup} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="lookupRef" className="block text-xs font-semibold uppercase tracking-wider text-text mb-1.5">
                    Booking Ref
                  </label>
                  <input
                    id="lookupRef"
                    type="text"
                    className="field-input font-mono uppercase"
                    placeholder="MM-7KQ2XA"
                    value={lookupRef}
                    onChange={(e) => setLookupRef(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="lookupLast4" className="block text-xs font-semibold uppercase tracking-wider text-text mb-1.5">
                    Last 4 Phone Digits
                  </label>
                  <input
                    id="lookupLast4"
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    className="field-input tabular-nums"
                    placeholder="5678"
                    value={lookupLast4}
                    onChange={(e) => setLookupLast4(e.target.value)}
                  />
                </div>
              </div>
              <button type="submit" disabled={lookingUp} className="btn-outline w-full text-sm">
                {lookingUp ? 'Searching...' : 'Look Up Appointment'}
              </button>
            </form>

            {lookupError && (
              <p role="alert" className="text-sm text-rose-700 mt-4 font-medium">
                {lookupError}
              </p>
            )}

            {lookupResult && (
              <div className="mt-5 p-4 rounded-2xl bg-bg border border-border text-sm space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <strong className="font-mono text-primary">{lookupResult.bookingRef}</strong>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${
                      STATUS_BADGE_MAP[lookupResult.status] || 'bg-bg-tint text-text border-border'
                    }`}
                  >
                    {lookupResult.status}
                  </span>
                </div>
                <p className="text-text font-semibold">{lookupResult.serviceName}</p>
                <p className="text-muted text-xs tabular-nums">
                  {lookupResult.childFirstName} · {lookupResult.preferredDate} at{' '}
                  {lookupResult.preferredTime} · {formatServicePrice(lookupResult)}
                </p>
                <p className="text-muted text-xs">{PAYMENT_LABELS[lookupResult.paymentStatus]}</p>
              </div>
            )}
          </div>

          <div className="card-editorial p-7 sm:p-8">
            <div className="flex items-center justify-between gap-3 mb-2">
              <div className="flex items-center gap-2.5">
                <UserCheck className="w-5 h-5 text-primary" aria-hidden="true" />
                <h2 className="text-2xl font-heading font-bold text-text">Parent Portal</h2>
              </div>
              <span className="text-[11px] uppercase tracking-wider font-semibold text-muted">
                Optional
              </span>
            </div>

            {user ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-bg-tint text-sm">
                  <span className="text-text truncate">
                    Signed in as <strong>{user.email}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={logout}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline shrink-0 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                    Sign out
                  </button>
                </div>

                {visibleMyBookings.length === 0 ? (
                  <p className="text-sm text-muted py-4">
                    No appointments linked to this account yet. Any booking submitted while signed
                    in will appear here automatically.
                  </p>
                ) : (
                  <ul className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                    {visibleMyBookings.map((b) => (
                      <li
                        key={b.id}
                        className="p-3.5 rounded-2xl bg-bg border border-border flex items-center justify-between gap-3 text-sm"
                      >
                        <div>
                          <strong className="text-text block">
                            {b.serviceName} ({b.childName})
                          </strong>
                          <span className="text-xs text-muted tabular-nums">
                            {b.bookingRef} · {b.preferredDate} at {b.preferredTime}
                          </span>
                        </div>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${
                            STATUS_BADGE_MAP[b.status] || 'bg-bg-tint text-text border-border'
                          }`}
                        >
                          {b.status}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : (
              <form onSubmit={handleParentAuth} className="space-y-4">
                <p className="text-sm text-muted">
                  Sign in optionally to keep a personal history of your daughter&apos;s salon
                  visits.
                </p>
                <div>
                  <label htmlFor="parentAuthEmail" className="block text-xs font-semibold uppercase tracking-wider text-text mb-1.5">
                    Email
                  </label>
                  <input
                    id="parentAuthEmail"
                    type="email"
                    className="field-input"
                    placeholder="you@example.com"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                  />
                </div>
                {envMode !== 'local-fallback' && (
                  <div>
                    <label htmlFor="parentAuthPassword" className="block text-xs font-semibold uppercase tracking-wider text-text mb-1.5">
                      Password
                    </label>
                    <input
                      id="parentAuthPassword"
                      type="password"
                      className="field-input"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                    />
                  </div>
                )}

                {authError && (
                  <p role="alert" className="text-xs text-rose-700 font-medium">
                    {authError}
                  </p>
                )}

                <div className="flex flex-wrap gap-2.5">
                  <button type="submit" className="btn-primary text-sm flex-1">
                    {envMode === 'local-fallback'
                      ? 'Preview Parent Portal'
                      : authMode === 'signup'
                        ? 'Create Account'
                        : 'Sign In'}
                  </button>
                  {envMode !== 'local-fallback' && (
                    <button
                      type="button"
                      onClick={() => signInWithGoogle().catch((err) => setAuthError(err.message))}
                      className="btn-outline text-sm"
                    >
                      Google
                    </button>
                  )}
                </div>

                {envMode !== 'local-fallback' && (
                  <button
                    type="button"
                    onClick={() => setAuthMode((m) => (m === 'signin' ? 'signup' : 'signin'))}
                    className="text-xs text-primary font-semibold hover:underline cursor-pointer"
                  >
                    {authMode === 'signin'
                      ? 'Need an account? Sign up'
                      : 'Already have an account? Sign in'}
                  </button>
                )}
              </form>
            )}
          </div>
        </section>
        )}
      </div>
    </motion.div>
  );
};

export default Book;
