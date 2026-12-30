import { useRef, useEffect, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Briefcase,
  Heart,
  Users,
  Rocket,
  Mail,
  Phone,
  ChevronRight,
  HandHeart,
  GraduationCap,
  Building2,
  Stethoscope,
  TrendingUp,
  Sparkles,
  Send,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import SEO from '../components/SEO';
import { useSalonData } from '../context/salonDataContext';
import { PARTNERSHIP_TYPES, partnerInquirySchema } from '../lib/partnerInquirySchema';
import { runtimeEnv } from '../config/env';
import { buildWhatsAppUrl } from '../config/salonConfig';
import { createPartnerInquiry } from '../services/partnersRepository';

const AnimatedCounter = ({ target, suffix = '', label }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  useEffect(() => {
    if (!isInView) return undefined;
    let start = 0;
    const duration = 1200;
    const step = Math.max(1, target / (duration / 20));
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 20);
    return () => clearInterval(timer);
  }, [isInView, target]);

  return (
    <div ref={ref} className="text-center">
      <div className="text-4xl md:text-5xl font-heading font-bold text-gold-light mb-2 tabular-nums">
        {count}
        {suffix}
      </div>
      <p className="text-xs font-body text-white/75 uppercase tracking-[0.16em] font-semibold">
        {label}
      </p>
    </div>
  );
};

const PILLARS = [
  {
    title: 'Economic Empowerment',
    icon: Briefcase,
    desc: 'Vocational training and dignified employment for young women rebuilding their livelihoods.',
  },
  {
    title: 'Confidence & Belonging',
    icon: Heart,
    desc: 'A joyful, supportive workplace where young women grow their skills and confidence.',
  },
  {
    title: 'Community Impact',
    icon: Users,
    desc: 'Filling a real Nairobi market need for child-friendly grooming while powering a self-sustaining social enterprise.',
  },
];

const PARTNERSHIP_CARDS = [
  {
    type: 'donation',
    title: 'Financial Donations',
    icon: HandHeart,
    desc: 'Fund training cohorts, child-safe salon equipment, and future studio expansion.',
  },
  {
    type: 'corporate_csr',
    title: 'Corporate Sponsorships & CSR',
    icon: Building2,
    desc: 'Sponsor vocational scholarships and joyful community grooming days.',
  },
  {
    type: 'skills_mentorship',
    title: 'Skills & Mentorship',
    icon: GraduationCap,
    desc: 'Share business, styling, wellness, or safeguarding expertise with our staff.',
  },
  {
    type: 'referral',
    title: 'Referral Partnerships',
    icon: Stethoscope,
    desc: 'Partner as an NGO, school, or hospital referring trainees or families.',
  },
];

const Partners = () => {
  const { config } = useSalonData();
  const viaWhatsApp = runtimeEnv.mode === 'whatsapp-only';
  const [submitted, setSubmitted] = useState(false);
  const [draftUrl, setDraftUrl] = useState('');
  const [submitError, setSubmitError] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(partnerInquirySchema),
    defaultValues: {
      organization: '',
      contactName: '',
      email: '',
      phone: '',
      partnershipType: 'corporate_csr',
      message: '',
    },
  });

  const handleSelectTrack = (type) => {
    setSubmitted(false);
    setValue('partnershipType', type, { shouldValidate: true });
    document.getElementById('partner-inquiry-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const onSubmit = async (values) => {
    setSubmitError('');
    if (viaWhatsApp) {
      // No backend connected: hand the message over instead of pretending it was sent.
      setDraftUrl(
        buildWhatsAppUrl(
          [
            'Hi Minnie Miss! I would like to partner with you.',
            `Organization: ${values.organization}`,
            `Contact: ${values.contactName}, ${values.email}${values.phone ? `, ${values.phone}` : ''}`,
            `Message: ${values.message}`,
          ].join('\n'),
          config.whatsappNumber,
        ),
      );
      return;
    }
    try {
      await createPartnerInquiry(values);
      setSubmitted(true);
      reset({
        organization: '',
        contactName: '',
        email: '',
        phone: '',
        partnershipType: values.partnershipType,
        message: '',
      });
    } catch (err) {
      setSubmitError(err?.message || 'Could not send inquiry. Please email or call us directly.');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="bg-surface min-h-screen pt-20"
    >
      <SEO
        title="Partners & Social Impact"
        description="Discover Minnie Miss Spa & Salon's social enterprise model empowering young women in Nairobi through vocational beauty training and child-centered care."
        path="/partners"
      />

      {/* Hero */}
      <section className="bg-ink-surface text-white py-20 md:py-28">
        <div className="max-w-5xl mx-auto px-5 sm:px-6">
          <p className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-gold-light border border-gold-light/35 px-4 py-1.5 rounded-full mb-6">
            Impact &amp; Partnerships
          </p>
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-heading font-bold mb-6 leading-[1.08]">
            More Than a Salon
          </h1>
          <p className="text-lg sm:text-xl text-white/80 leading-relaxed max-w-3xl mb-8">
            Minnie Miss Spa &amp; Salon is both a joyful children&apos;s spa in Kilimani and a
            purpose-built social enterprise creating skills and livelihoods in Kenya.
          </p>
          <div className="flex flex-wrap gap-3.5">
            <button
              type="button"
              onClick={() =>
                document.getElementById('partner-inquiry-form')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="btn-primary"
            >
              Send a Partner Inquiry
            </button>
            <button
              type="button"
              onClick={() => document.getElementById('pillars')?.scrollIntoView({ behavior: 'smooth' })}
              className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full border border-white/30 text-white text-sm font-semibold hover:bg-white/10 transition-colors cursor-pointer"
            >
              Explore Our Pillars
              <ChevronRight className="w-4 h-4 rotate-90" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Problem */}
      <section className="py-16 md:py-24 bg-bg">
        <div className="max-w-6xl mx-auto px-5 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-6 card-editorial p-8 sm:p-10 space-y-5">
            <h2 className="text-3xl font-heading font-bold text-text">The Problem We Are Solving</h2>
            <div className="w-16 h-1 bg-gold rounded-full" />
            <div className="space-y-4 pt-2">
              {[
                {
                  icon: TrendingUp,
                  text: 'Many young women face steep barriers to steady work and independence.',
                },
                {
                  icon: GraduationCap,
                  text: 'Interrupted schooling leaves many without a route into skilled work.',
                },
                {
                  icon: Sparkles,
                  text: 'Parents in Nairobi still face a gap for calm, affordable, genuinely child-friendly grooming spaces.',
                },
              ].map((row) => {
                const Icon = row.icon;
                return (
                  <div key={row.text} className="flex items-start gap-3.5 p-4 rounded-2xl bg-bg border border-border/70">
                    <Icon className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                    <p className="text-sm text-text font-medium leading-relaxed">{row.text}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5 text-base sm:text-lg text-muted leading-relaxed lg:pt-6">
            <h2 className="text-3xl font-heading font-bold text-text">Bridging Two Realities</h2>
            <p>
              By training and employing young women rebuilding their livelihoods,
              Minnie Miss turns every appointment into dignified income, practical mastery, and
              renewed belonging.
            </p>
            <p>
              At the same time, children enjoy an unhurried, joyful sanctuary designed around their
              comfort — proving that social impact and exceptional boutique hospitality reinforce
              each other every day.
            </p>
          </div>
        </div>
      </section>

      {/* Pillars */}
      <section id="pillars" className="py-16 md:py-24 bg-surface">
        <div className="max-w-6xl mx-auto px-5 sm:px-6">
          <div className="text-center max-w-xl mx-auto mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold mb-3">
              How We Work
            </p>
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-text">
              Our Three Pillars
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PILLARS.map((pillar, i) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.title} className="card-editorial p-8 flex flex-col">
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-primary-soft text-primary flex items-center justify-center">
                      <Icon className="w-6 h-6" aria-hidden="true" />
                    </div>
                    <span className="text-xs font-semibold text-gold uppercase tracking-[0.18em]">
                      Pillar 0{i + 1}
                    </span>
                  </div>
                  <h3 className="text-xl font-heading font-bold text-text mb-3">{pillar.title}</h3>
                  <p className="text-sm text-muted leading-relaxed">{pillar.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Impact stats stay hidden until real figures are added to salonConfig.impactStats */}
      {config.impactStats.length > 0 && (
      <section className="py-16 bg-ink-surface">
        <div className="max-w-4xl mx-auto px-5 sm:px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
          {config.impactStats.map((stat) => (
            <AnimatedCounter
              key={stat.label}
              target={stat.target}
              suffix={stat.suffix}
              label={stat.label}
            />
          ))}
        </div>
      </section>
      )}

      {/* Vision */}
      <section className="py-16 md:py-20 bg-bg text-center">
        <div className="max-w-3xl mx-auto px-5 sm:px-6">
          <Rocket className="w-10 h-10 text-gold mx-auto mb-5" aria-hidden="true" />
          <h2 className="text-3xl font-heading font-bold text-text mb-4">Our Vision</h2>
          <p className="text-base sm:text-lg text-muted leading-relaxed">
            Minnie Miss is the first chapter in a growing network of child-centred spaces across
            Kenya — each one creating jobs, restoring confidence, and bringing joy to local families.
          </p>
        </div>
      </section>

      {/* Interactive Partnership Cards + Inquiry Form */}
      <section id="partners-contact" className="py-16 md:py-24 bg-ink-surface text-white">
        <div className="max-w-6xl mx-auto px-5 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-gold-light mb-4">
              Partner With Us
            </h2>
            <p className="text-white/80 text-base leading-relaxed">
              Select a partnership track below to jump directly to the inquiry form with that option
              pre-selected.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-4xl mx-auto mb-16">
            {PARTNERSHIP_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <button
                  key={card.type}
                  type="button"
                  onClick={() => handleSelectTrack(card.type)}
                  className="text-left bg-white/6 hover:bg-white/12 border border-white/15 rounded-3xl p-6 transition-colors group cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3">
                      <span className="w-10 h-10 rounded-xl bg-gold-light/15 text-gold-light flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </span>
                      <h3 className="text-lg font-heading font-bold text-gold-light">{card.title}</h3>
                    </div>
                    <ChevronRight
                      className="w-5 h-5 text-white/60 group-hover:translate-x-1 transition-transform shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-sm text-white/75 leading-relaxed">{card.desc}</p>
                </button>
              );
            })}
          </div>

          {/* Partner Inquiry Form */}
          <div
            id="partner-inquiry-form"
            className="max-w-2xl mx-auto bg-surface text-text rounded-3xl p-7 sm:p-10 shadow-2xl scroll-mt-24"
          >
            <h3 className="text-2xl sm:text-3xl font-heading font-bold text-text mb-2">
              Partnership Inquiry
            </h3>
            <p className="text-sm text-muted mb-6">
              Share how your organization would like to collaborate and our leadership team will follow up.
            </p>

            {submitted ? (
              <div role="status" className="text-center py-8 space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
                </div>
                <h4 className="text-2xl font-heading font-bold text-text">Thank you for reaching out</h4>
                <p className="text-sm text-muted max-w-md mx-auto">
                  Your partnership inquiry has been saved. Our team will respond via email shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="btn-outline text-sm"
                >
                  Send another inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
                {submitError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="partnerOrg" className="block text-xs font-semibold uppercase tracking-wider text-text mb-1.5">
                      Organization / Name *
                    </label>
                    <input
                      id="partnerOrg"
                      type="text"
                      className="field-input"
                      placeholder="e.g. Nairobi Impact Foundation"
                      {...register('organization')}
                    />
                    {errors.organization && (
                      <p role="alert" className="text-xs text-rose-700 mt-1 font-medium">
                        {errors.organization.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="partnerContact" className="block text-xs font-semibold uppercase tracking-wider text-text mb-1.5">
                      Contact Person *
                    </label>
                    <input
                      id="partnerContact"
                      type="text"
                      className="field-input"
                      placeholder="Your full name"
                      {...register('contactName')}
                    />
                    {errors.contactName && (
                      <p role="alert" className="text-xs text-rose-700 mt-1 font-medium">
                        {errors.contactName.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="partnerEmail" className="block text-xs font-semibold uppercase tracking-wider text-text mb-1.5">
                      Email *
                    </label>
                    <input
                      id="partnerEmail"
                      type="email"
                      className="field-input"
                      placeholder="name@organization.org"
                      {...register('email')}
                    />
                    {errors.email && (
                      <p role="alert" className="text-xs text-rose-700 mt-1 font-medium">
                        {errors.email.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="partnerPhone" className="block text-xs font-semibold uppercase tracking-wider text-text mb-1.5">
                      Phone <span className="text-muted font-normal normal-case">(optional)</span>
                    </label>
                    <input
                      id="partnerPhone"
                      type="tel"
                      className="field-input"
                      placeholder="+254 7XX XXX XXX"
                      {...register('phone')}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="partnershipType" className="block text-xs font-semibold uppercase tracking-wider text-text mb-1.5">
                    Partnership Track *
                  </label>
                  <select id="partnershipType" className="field-input" {...register('partnershipType')}>
                    {PARTNERSHIP_TYPES.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="partnerMessage" className="block text-xs font-semibold uppercase tracking-wider text-text mb-1.5">
                    Message *
                  </label>
                  <textarea
                    id="partnerMessage"
                    rows="4"
                    className="field-input resize-none"
                    placeholder="Share your goals, timeline, or how you'd like to support Minnie Miss..."
                    {...register('message')}
                  />
                  {errors.message && (
                    <p role="alert" className="text-xs text-rose-700 mt-1 font-medium">
                      {errors.message.message}
                    </p>
                  )}
                </div>

                <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-4 text-base">
                  {isSubmitting
                    ? 'Sending inquiry...'
                    : viaWhatsApp
                      ? 'Continue to WhatsApp'
                      : 'Send Partnership Inquiry'}
                  <Send className="w-4 h-4" aria-hidden="true" />
                </button>

                {draftUrl && (
                  <div role="status" className="p-5 rounded-2xl bg-bg-tint border border-border text-center space-y-3">
                    <p className="text-sm text-text font-medium">
                      One last step: your message is not with us until you send it.
                    </p>
                    <a href={draftUrl} target="_blank" rel="noopener noreferrer" className="btn-outline text-sm">
                      Send on WhatsApp
                    </a>
                  </div>
                )}
              </form>
            )}
          </div>

          <div className="mt-14 flex flex-col sm:flex-row items-center justify-center gap-6 text-sm">
            <a
              href={`mailto:${config.email}`}
              className="inline-flex items-center gap-2.5 text-white/85 hover:text-gold-light transition-colors"
            >
              <Mail className="w-4 h-4 text-gold-light" aria-hidden="true" />
              {config.email}
            </a>
            <a
              href={`tel:${config.phoneHref}`}
              className="inline-flex items-center gap-2.5 text-white/85 hover:text-gold-light transition-colors tabular-nums"
            >
              <Phone className="w-4 h-4 text-gold-light" aria-hidden="true" />
              {config.phoneDisplay}
            </a>
          </div>
        </div>
      </section>

      <section className="py-16 bg-bg text-center px-5">
        <p className="text-xl sm:text-2xl font-heading font-bold text-primary">
          &ldquo;Where little queens are pampered — and young women find their wings.&rdquo;
        </p>
      </section>
    </motion.div>
  );
};

export default Partners;
